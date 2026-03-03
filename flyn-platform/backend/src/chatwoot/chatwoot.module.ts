import { Module, forwardRef } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ChatwootController } from './chatwoot.controller';
import { ChatwootService } from './chatwoot.service';
import { TenantsModule } from '../tenants/tenants.module';
import * as https from 'https';

@Module({
  imports: [
    HttpModule.register({
      httpsAgent: new https.Agent({
        rejectUnauthorized: false,
      }),
    }),
    forwardRef(() => TenantsModule)
  ],
  controllers: [ChatwootController],
  providers: [ChatwootService],
  exports: [ChatwootService]
})
export class ChatwootModule {}
