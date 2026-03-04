import { Module } from '@nestjs/common';
import { CoachesService } from './coaches.service';
import { CoachesExecutor } from './coaches.executor';

@Module({
    providers: [CoachesService, CoachesExecutor],
    exports: [CoachesService, CoachesExecutor],
})
export class CoachesModule { }
