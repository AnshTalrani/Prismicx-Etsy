import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { ChatwootModule } from '../chatwoot/chatwoot.module';
import { TenantsModule } from '../tenants/tenants.module';
import { FirebaseModule } from '../firebase/firebase.module';

@Module({
    imports: [ChatwootModule, TenantsModule, FirebaseModule],
    controllers: [DashboardController],
})
export class DashboardModule { }
