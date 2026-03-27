import { Module } from '@nestjs/common';
import { CoachesService } from './coaches.service';
import { CoachesExecutor } from './coaches.executor';
import { CoachesController } from './coaches.controller';

@Module({
    controllers: [CoachesController],
    providers: [CoachesService, CoachesExecutor],
    exports: [CoachesService, CoachesExecutor],
})
export class CoachesModule { }
