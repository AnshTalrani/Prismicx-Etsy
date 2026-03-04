import { Module } from '@nestjs/common';
import { VapiService } from './vapi.service';
import { VapiExecutor } from './vapi.executor';

/**
 * Vapi Module
 *
 * Provides the Vapi voice AI service and workflow executor.
 */
@Module({
    providers: [VapiService, VapiExecutor],
    exports: [VapiService, VapiExecutor],
})
export class VapiModule { }
