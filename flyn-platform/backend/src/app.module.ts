import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ChatwootModule } from './chatwoot/chatwoot.module';
import { FirebaseModule } from './firebase/firebase.module';
import { IntegrationsModule } from './integrations/integrations.module';
import { TenantsModule } from './tenants/tenants.module';
import { OrchestratorModule } from './orchestrator';
import { ChannelsModule } from './channels/channels.module';
import { CrmModule } from './crm';
import { TranslationModule } from './translation/translation.module';
import { DataSourcesModule } from './data-sources';

@Module({
  imports: [
    FirebaseModule,
    TenantsModule,
    TranslationModule,
    ChatwootModule,
    IntegrationsModule,
    OrchestratorModule,
    ChannelsModule,
    CrmModule,
    DataSourcesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
