import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ChannelsService } from './channels.service';
import { ChannelsController } from './channels.controller';
import { InboundWebhooksController } from './controllers/inbound-webhooks.controller';
import { ChannelCredentialsService } from './services/channel-credentials.service';
import { ChatwootIntegrationService } from './services/chatwoot-integration.service';
import { EmailPollingService } from './services/email-polling.service';
import { OutboundPollingService } from './services/outbound-polling.service';
import { WhatsAppConnector } from './connectors/whatsapp.connector';
import { TelegramConnector } from './connectors/telegram.connector';
import { SlackConnector } from './connectors/slack.connector';
import { EmailConnector } from './connectors/email.connector';
import { GenericConnector } from './connectors/generic.connector';
import { FirebaseModule } from '../firebase/firebase.module';
import { ChatwootModule } from '../chatwoot/chatwoot.module';
import { TenantsModule } from '../tenants/tenants.module';
import { CrmModule } from '../crm/crm.module';

@Module({
  imports: [
    HttpModule,
    FirebaseModule,
    ChatwootModule,
    TenantsModule,
    CrmModule,
  ],
  controllers: [ChannelsController, InboundWebhooksController],
  providers: [
    ChannelsService,
    ChannelCredentialsService,
    ChatwootIntegrationService,
    EmailPollingService,
    OutboundPollingService,
    WhatsAppConnector,
    TelegramConnector,
    SlackConnector,
    EmailConnector,
    GenericConnector,
  ],
  exports: [ChannelsService],
})
export class ChannelsModule {}
