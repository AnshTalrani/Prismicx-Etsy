import { Injectable, Logger } from '@nestjs/common';
import Stripe from 'stripe';
import {
  CheckoutPayload,
  CheckoutResult,
  CustomerPayload,
  PaymentGatewayType,
  SubscriptionPayload,
  SubscriptionResult,
  SubscriptionStatus,
  WebhookEvent,
  WebhookEventType,
} from '../../billing.types';
import { IPaymentGateway } from '../gateway.interface';

/**
 * StripeService
 *
 * Adapts the Stripe Node.js SDK to the IPaymentGateway interface.
 *
 * Security:
 *  - Secret key loaded once at startup; never logged or returned to clients.
 *  - Webhook signature validation uses Stripe's HMAC-SHA256 via constructEvent.
 *  - All amounts handled as integers (smallest currency unit) to avoid float errors.
 */
@Injectable()
export class StripeService implements IPaymentGateway {
  readonly gatewayName: PaymentGatewayType = 'stripe';
  private readonly logger = new Logger(StripeService.name);
  private readonly client: Stripe;
  private readonly webhookSecret: string;

  constructor() {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!secretKey) {
      this.logger.warn(
        'Stripe is not configured. Set STRIPE_SECRET_KEY to enable Stripe payments.',
      );
      // Assign stubs — actual calls will throw via the guards below.
      this.webhookSecret = '';
      this.client = null as unknown as Stripe;
      return;
    }

    this.webhookSecret = webhookSecret ?? '';
    this.client = new Stripe(secretKey, {
      // Pin to the latest API version shipped with this SDK build.
      apiVersion: '2026-02-25.clover',
      appInfo: { name: 'PRISMICX Platform', version: '1.0.0' },
    });
  }

  private assertConfigured(): void {
    if (!this.client) {
      throw new Error('Stripe is not configured. Set STRIPE_SECRET_KEY.');
    }
  }

  private assertWebhookConfigured(): void {
    this.assertConfigured();
    if (!this.webhookSecret) {
      throw new Error('Stripe webhooks are not configured. Set STRIPE_WEBHOOK_SECRET.');
    }
  }

  // ────────────────────────────────────────────────────
  // Checkout
  // ────────────────────────────────────────────────────

  async createCheckoutSession(payload: CheckoutPayload): Promise<CheckoutResult> {
    this.assertConfigured();
    const session = await this.client.checkout.sessions.create({
      mode: 'payment',
      customer_email: payload.customerEmail,
      line_items: [
        {
          price_data: {
            currency: payload.currency.toLowerCase(),
            unit_amount: payload.amount,
            product_data: { name: payload.description },
          },
          quantity: 1,
        },
      ],
      success_url: payload.successUrl,
      cancel_url: payload.cancelUrl,
      metadata: {
        tenantId: payload.tenantId,
        ...(payload.metadata ?? {}),
      },
      // Expire session after 30 minutes to prevent stale sessions.
      expires_at: Math.floor(Date.now() / 1000) + 1800,
    });

    if (!session.url) {
      throw new Error('Stripe checkout session URL is missing');
    }

    return {
      gateway: 'stripe',
      paymentUrl: session.url,
      gatewayPaymentId: session.id,
    };
  }

  // ────────────────────────────────────────────────────
  // Subscription
  // ────────────────────────────────────────────────────

  async createSubscription(payload: SubscriptionPayload): Promise<SubscriptionResult> {
    this.assertConfigured();
    const sub = await this.client.subscriptions.create({
      customer: payload.gatewayCustomerId,
      items: [{ price: payload.gatewayPlanId }],
      payment_behavior: 'error_if_incomplete',
      // Collect payment via Stripe Billing Portal / Checkout;
      // incomplete subs fail loudly rather than silently.      
      expand: ['latest_invoice.payment_intent'],
      metadata: {
        tenantId: payload.tenantId,
        ...(payload.metadata ?? {}),
      },
    });

    return this.mapSubscription(sub);
  }

  async cancelSubscription(subscriptionId: string): Promise<void> {
    await this.client.subscriptions.cancel(subscriptionId);
  }

  async getSubscription(subscriptionId: string): Promise<SubscriptionResult> {
    const sub = await this.client.subscriptions.retrieve(subscriptionId);
    return this.mapSubscription(sub);
  }

  // ────────────────────────────────────────────────────
  // Customer
  // ────────────────────────────────────────────────────

  async createCustomer(payload: CustomerPayload): Promise<string> {
    const customer = await this.client.customers.create({
      email: payload.email,
      name: payload.name,
      metadata: { tenantId: payload.tenantId },
    });
    return customer.id;
  }

  // ────────────────────────────────────────────────────
  // Webhook
  // ────────────────────────────────────────────────────

  async handleWebhook(rawBody: Buffer, signature: string): Promise<WebhookEvent> {
    this.assertWebhookConfigured();
    // constructEvent throws a StripeSignatureVerificationError on failure.
    // We intentionally do NOT catch here — let it propagate so the controller
    // can return 401 / 400 without processing the event.
    const event = this.client.webhooks.constructEvent(
      rawBody,
      signature,
      this.webhookSecret,
    );

    return this.mapWebhookEvent(event);
  }

  // ────────────────────────────────────────────────────
  // Private mappers
  // ────────────────────────────────────────────────────

  private mapSubscription(sub: Stripe.Subscription): SubscriptionResult {
    // Normalise Stripe status to our internal SubscriptionStatus.
    const STATUS_MAP: Record<string, SubscriptionStatus> = {
      active: 'active',
      trialing: 'trialing',
      past_due: 'past_due',
      canceled: 'cancelled',
      incomplete: 'incomplete',
      incomplete_expired: 'expired',
      unpaid: 'past_due',
      paused: 'past_due',
    };

    // In Stripe API 2025+, period data lives on the first SubscriptionItem.
    // We cast the item (and sub) via unknown to access period fields that
    // may not be reflected in the SDK typings for this API version.
    const item = sub.items?.data?.[0] as unknown as {
      period?: { start?: number; end?: number };
      current_period_start?: number;
      current_period_end?: number;
    } | undefined;

    const subAny = sub as unknown as {
      current_period_start?: number;
      current_period_end?: number;
      billing_cycle_anchor?: number;
    };

    const periodStart: number =
      item?.period?.start ??
      item?.current_period_start ??
      subAny.current_period_start ??
      subAny.billing_cycle_anchor ??
      Math.floor(Date.now() / 1000);

    const periodEnd: number =
      item?.period?.end ??
      item?.current_period_end ??
      subAny.current_period_end ??
      (periodStart + 30 * 24 * 3600);

    return {
      gateway: 'stripe',
      gatewaySubscriptionId: sub.id,
      gatewayCustomerId: sub.customer as string,
      status: STATUS_MAP[sub.status] ?? 'incomplete',
      currentPeriodStart: new Date(periodStart * 1000),
      currentPeriodEnd: new Date(periodEnd * 1000),
      cancelAtPeriodEnd: sub.cancel_at_period_end,
    };
  }

  private mapWebhookEvent(event: Stripe.Event): WebhookEvent {
    const EVENT_MAP: Partial<Record<Stripe.Event.Type, WebhookEventType>> = {
      'checkout.session.completed': 'payment.succeeded',
      'invoice.payment_succeeded': 'subscription.renewed',
      'invoice.payment_failed': 'subscription.payment_failed',
      'customer.subscription.updated': 'subscription.updated',
      'customer.subscription.deleted': 'subscription.cancelled',
      'customer.subscription.created': 'subscription.activated',
      'charge.refunded': 'payment.failed',
    };

    const type = EVENT_MAP[event.type];
    if (!type) {
      this.logger.debug(`Unhandled Stripe event type: ${event.type}`);
    }

    // Cast via unknown first to safely convert the Stripe union type to a
    // plain record — this is intentional, as we extract only known fields.
    const data = event.data.object as unknown as Record<string, unknown>;

    return {
      gateway: 'stripe',
      eventId: event.id,
      type: type ?? 'payment.failed',
      gatewayPaymentId: (data['id'] as string) ?? undefined,
      gatewaySubscriptionId: (data['subscription'] as string) ?? undefined,
      gatewayCustomerId: (data['customer'] as string) ?? undefined,
      amount: typeof data['amount_total'] === 'number' ? (data['amount_total'] as number) : undefined,
      currency: typeof data['currency'] === 'string' ? (data['currency'] as string).toUpperCase() : undefined,
      rawData: data,
    };
  }
}
