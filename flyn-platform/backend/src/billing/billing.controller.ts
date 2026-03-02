import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Logger,
  Param,
  Post,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { BillingService } from './billing.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { FirebaseAuthGuard, AuthRequest } from './guards/firebase-auth.guard';
import { CheckoutResult, PaymentRecord, SubscriptionRecord } from './billing.types';

/**
 * BillingController
 *
 * All routes except webhook endpoints require a valid Firebase ID token.
 *
 * The `tenantId` is ALWAYS sourced from the verified Firebase token claims
 * (req.firebaseUser.organization_id), never from the request body.
 * This prevents tenants from initiating or reading each other's billing data.
 *
 * Webhook routes live in their respective gateway webhook controllers.
 */
@Controller('billing')
@UseGuards(FirebaseAuthGuard)
export class BillingController {
  private readonly logger = new Logger(BillingController.name);

  constructor(private readonly billingService: BillingService) {}

  /**
   * POST /api/billing/checkout
   * Creates a hosted checkout session for a one-time payment.
   * Returns a paymentUrl to redirect the user to.
   */
  @Post('checkout')
  @HttpCode(201)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
  createCheckout(
    @Body() dto: CreatePaymentDto,
    @Req() req: AuthRequest,
  ): Promise<CheckoutResult> {
    // Extract tenantId from verified Firebase claims, not from body.
    const tenantId = (req.firebaseUser?.['organization_id'] as string) ?? req.firebaseUser?.uid;
    return this.billingService.createCheckoutSession(dto, tenantId);
  }

  /**
   * POST /api/billing/subscribe
   * Subscribes the tenant to a plan using the region-appropriate gateway.
   */
  @Post('subscribe')
  @HttpCode(201)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
  subscribe(
    @Body() dto: CreateSubscriptionDto,
    @Req() req: AuthRequest,
  ): Promise<SubscriptionRecord> {
    const tenantId = (req.firebaseUser?.['organization_id'] as string) ?? req.firebaseUser?.uid;
    const email = req.firebaseUser?.email ?? dto.email;
    return this.billingService.createSubscription(dto, tenantId, email);
  }

  /**
   * GET /api/billing/subscription/:id
   * Fetches a subscription by its internal ID.
   * Only returns the subscription if it belongs to the requesting tenant.
   */
  @Get('subscription/:id')
  getSubscription(
    @Param('id') id: string,
    @Req() req: AuthRequest,
  ): Promise<SubscriptionRecord> {
    const tenantId = (req.firebaseUser?.['organization_id'] as string) ?? req.firebaseUser?.uid;
    return this.billingService.getSubscription(id, tenantId);
  }

  /**
   * DELETE /api/billing/subscription/:id
   * Cancels an active subscription. Ownership is verified inside the service.
   */
  @Delete('subscription/:id')
  cancelSubscription(
    @Param('id') id: string,
    @Req() req: AuthRequest,
  ): Promise<SubscriptionRecord> {
    const tenantId = (req.firebaseUser?.['organization_id'] as string) ?? req.firebaseUser?.uid;
    return this.billingService.cancelSubscription(id, tenantId);
  }

  /**
   * GET /api/billing/payments
   * Lists the last 50 payment records for the requesting tenant.
   */
  @Get('payments')
  listPayments(@Req() req: AuthRequest): Promise<PaymentRecord[]> {
    const tenantId = (req.firebaseUser?.['organization_id'] as string) ?? req.firebaseUser?.uid;
    return this.billingService.listPayments(tenantId);
  }
}
