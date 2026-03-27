import { Module } from '@nestjs/common';
import { BillingService } from './billing.service';
import { BillingController } from './billing.controller';
import { GatewayFactory } from './gateways/gateway.factory';
import { StripeModule } from './gateways/stripe/stripe.module';
import { StripeWebhookController } from './gateways/stripe/stripe.webhook.controller';
import { FlutterwaveModule } from './gateways/flutterwave/flutterwave.module';
import { FlutterwaveWebhookController } from './gateways/flutterwave/flutterwave.webhook.controller';
import { ZiinaModule } from './gateways/ziina/ziina.module';
import { ZiinaWebhookController } from './gateways/ziina/ziina.webhook.controller';
import { RegionDetectorService } from './region/region-detector.service';
import { PlansService } from './plans/plans.service';
import { PlansController } from './plans/plans.controller';
import { KeyValidationService } from './keys/key-validation.service';
import { KeyValidationController } from './keys/key-validation.controller';
import { FirebaseModule } from '../firebase/firebase.module';

@Module({
  imports: [
    FirebaseModule,
    StripeModule,
    FlutterwaveModule,
    ZiinaModule,
  ],
  controllers: [
    BillingController,
    PlansController,
    KeyValidationController,
    StripeWebhookController,
    FlutterwaveWebhookController,
    ZiinaWebhookController,
  ],
  providers: [
    BillingService,
    GatewayFactory,
    RegionDetectorService,
    PlansService,
    KeyValidationService,
  ],
  exports: [BillingService],
})
export class BillingModule {}
