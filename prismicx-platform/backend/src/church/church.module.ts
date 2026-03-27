import { Module } from '@nestjs/common';
import { ChurchService } from './church.service';
import { ChurchExecutor } from './church.executor';
import { ChurchController } from './church.controller';

@Module({
    controllers: [ChurchController],
    providers: [ChurchService, ChurchExecutor],
    exports: [ChurchService, ChurchExecutor],
})
export class ChurchModule { }
