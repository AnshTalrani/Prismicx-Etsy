import { Module } from '@nestjs/common';
import { HRService } from './hr.service';
import { HRExecutor } from './hr.executor';
import { HRController } from './hr.controller';

@Module({
    controllers: [HRController],
    providers: [HRService, HRExecutor],
    exports: [HRService, HRExecutor],
})
export class HRModule { }
