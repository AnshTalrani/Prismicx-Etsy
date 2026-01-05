import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ChatwootModule } from './chatwoot/chatwoot.module';
import { FirebaseModule } from './firebase/firebase.module';
import { TenantsModule } from './tenants/tenants.module';

@Module({
  imports: [FirebaseModule, TenantsModule, ChatwootModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
