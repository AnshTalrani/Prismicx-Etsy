import { Module, forwardRef } from '@nestjs/common';
import { TenantsService } from './tenants.service';
import { TenantsController } from './tenants.controller';
import { FirebaseModule } from '../firebase/firebase.module';
import { ChatwootModule } from '../chatwoot/chatwoot.module';

@Module({
  imports: [FirebaseModule, forwardRef(() => ChatwootModule)],
  controllers: [TenantsController],
  providers: [TenantsService],
  exports: [TenantsService],
})
export class TenantsModule {}
