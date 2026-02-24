import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ChannelsService } from './channels.service';
import { ChannelsController } from './channels.controller';
import { ChannelCredentialsService } from './services/channel-credentials.service';
import { ChatwootIntegrationService } from './services/chatwoot-integration.service';
import { WhatsAppConnector } from './connectors/whatsapp.connector';
import { TelegramConnector } from './connectors/telegram.connector';
import { SlackConnector } from './connectors/slack.connector';
import { GenericConnector } from './connectors/generic.connector';
import { FirebaseModule } from '../firebase/firebase.module';
import { ChatwootModule } from '../chatwoot/chatwoot.module';

@Module({
  imports: [
    HttpModule,
    FirebaseModule,
    ChatwootModule,
  ],
  controllers: [ChannelsController],
  providers: [
    ChannelsService,
    ChannelCredentialsService,
    ChatwootIntegrationService,
    WhatsAppConnector,
    TelegramConnector,
    SlackConnector,
    GenericConnector,
  ],
  exports: [ChannelsService],
})
export class ChannelsModule {}
