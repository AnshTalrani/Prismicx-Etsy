import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ChatwootModule } from './chatwoot/chatwoot.module';
import { FirebaseModule } from './firebase/firebase.module';
import { TenantsModule } from './tenants/tenants.module';
import { OrchestratorModule } from './orchestrator';
import { CrmModule } from './crm';
import { TranslationModule } from './translation/translation.module';
import { DataSourcesModule } from './data-sources';
import { BillingModule } from './billing/billing.module';

@Module({
  imports: [
    FirebaseModule,
    TenantsModule,
    TranslationModule,
    ChatwootModule,
    OrchestratorModule,
    CrmModule,
    DataSourcesModule,
    BillingModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
