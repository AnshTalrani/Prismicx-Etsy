import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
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
import { NocoBaseModule } from './nocobase/nocobase.module';
import { HRModule } from './hr/hr.module';
import { ChurchModule } from './church/church.module';
import { CoachesModule } from './coaches/coaches.module';
import { FreelancerModule } from './freelancer/freelancer.module';
import { EsimModule } from './esim/esim.module';
import { AgentModule } from './agents';
import { DashboardModule } from './dashboard/dashboard.module';
import { TeamModule } from './team/team.module';
import { BrandingModule } from './branding/branding.module';
import { ChannelsModule } from './channels/channels.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    NocoBaseModule,
    FirebaseModule,
    TenantsModule,
    TranslationModule,
    ChatwootModule,
    OrchestratorModule,
    CrmModule,
    DataSourcesModule,
    BillingModule,
    HRModule,
    ChurchModule,
    CoachesModule,
    FreelancerModule,
    EsimModule,
    AgentModule,
    DashboardModule,
    TeamModule,
    BrandingModule,
    ChannelsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
