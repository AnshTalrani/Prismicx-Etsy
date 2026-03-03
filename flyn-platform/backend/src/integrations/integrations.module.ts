import { Module, forwardRef } from '@nestjs/common';
import { IntegrationsController } from './integrations.controller';
import { IntegrationsService } from './integrations.service';
import { TenantsModule } from '../tenants/tenants.module';
import { ChatwootModule } from '../chatwoot/chatwoot.module';

@Module({
  imports: [forwardRef(() => TenantsModule), forwardRef(() => ChatwootModule)],
  controllers: [IntegrationsController],
  providers: [IntegrationsService],
  exports: [IntegrationsService],
})
export class IntegrationsModule {}
