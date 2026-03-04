import { Module } from '@nestjs/common';
import { ChurchService } from './church.service';
import { ChurchExecutor } from './church.executor';

@Module({
    providers: [ChurchService, ChurchExecutor],
    exports: [ChurchService, ChurchExecutor],
})
export class ChurchModule { }
