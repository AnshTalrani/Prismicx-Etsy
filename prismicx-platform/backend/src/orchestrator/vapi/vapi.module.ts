import { Module } from '@nestjs/common';
import { VapiService } from './vapi.service';
import { VapiExecutor } from './vapi.executor';
import { MorganLeadsExecutor } from './morgan-leads.executor';
import { PrismicxFeedbackExecutor } from './prismicx-feedback.executor';
import { HRAgentExecutor } from './hr-agent.executor';
import { FreelancerVoiceAgentExecutor } from './freelancer-voice-agent.executor';
import { ChurchVoiceAgentExecutor } from './church-voice-agent.executor';

/**
 * Vapi Module
 *
 * Provides the Vapi voice AI service and workflow executor.
 */
@Module({
    providers: [
        VapiService,
        VapiExecutor,
        MorganLeadsExecutor,
        PrismicxFeedbackExecutor,
        HRAgentExecutor,
        FreelancerVoiceAgentExecutor,
        ChurchVoiceAgentExecutor,
    ],
    exports: [
        VapiService,
        VapiExecutor,
        MorganLeadsExecutor,
        PrismicxFeedbackExecutor,
        HRAgentExecutor,
        FreelancerVoiceAgentExecutor,
        ChurchVoiceAgentExecutor,
    ],
})
export class VapiModule { }
