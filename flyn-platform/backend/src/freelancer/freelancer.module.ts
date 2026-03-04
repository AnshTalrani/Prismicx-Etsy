import { Module } from '@nestjs/common';
import { FreelancerService } from './freelancer.service';
import { FreelancerExecutor } from './freelancer.executor';

@Module({
    providers: [FreelancerService, FreelancerExecutor],
    exports: [FreelancerService, FreelancerExecutor],
})
export class FreelancerModule { }
