import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ChatwootModule } from './chatwoot/chatwoot.module';
import { FirebaseModule } from './firebase/firebase.module';
import { IntegrationsModule } from './integrations/integrations.module';
import { TenantsModule } from './tenants/tenants.module';
import { OrchestratorModule } from './orchestrator';

@Module({
  imports: [FirebaseModule, TenantsModule, ChatwootModule, IntegrationsModule, OrchestratorModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
