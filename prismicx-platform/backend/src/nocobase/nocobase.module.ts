import { Global, Module } from '@nestjs/common';
import { NocoBaseService } from './nocobase.service';

/**
 * Global NocoBase module — imported once, injected everywhere.
 * Marked @Global() so child modules (HR, Church, Coaches, Freelancer)
 * can inject NocoBaseService without re-importing this module.
 */
@Global()
@Module({
    providers: [NocoBaseService],
    exports: [NocoBaseService],
})
export class NocoBaseModule {}
