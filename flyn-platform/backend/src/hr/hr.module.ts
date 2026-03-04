import { Module } from '@nestjs/common';
import { HRService } from './hr.service';
import { HRExecutor } from './hr.executor';

@Module({
    providers: [HRService, HRExecutor],
    exports: [HRService, HRExecutor],
})
export class HRModule { }
