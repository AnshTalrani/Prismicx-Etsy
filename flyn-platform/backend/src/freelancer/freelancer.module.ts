import { Module } from '@nestjs/common';
import { FreelancerService } from './freelancer.service';
import { FreelancerExecutor } from './freelancer.executor';
import { FreelancerController } from './freelancer.controller';

@Module({
    controllers: [FreelancerController],
    providers: [FreelancerService, FreelancerExecutor],
    exports: [FreelancerService, FreelancerExecutor],
})
export class FreelancerModule { }
