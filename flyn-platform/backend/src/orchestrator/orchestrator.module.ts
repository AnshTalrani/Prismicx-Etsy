import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { FirebaseModule } from '../firebase/firebase.module';
import { OrchestratorService } from './orchestrator.service';
import { OrchestratorController } from './orchestrator.controller';
import { WorkflowController } from './workflow.controller';
import { WebhookController } from './webhook.controller';
import { WorkflowRuntimeService } from './workflow-runtime';
import { WorkflowStorageService } from './workflow-storage';
import { WorkflowValidationService } from './workflow-validation.service';
import { TimerService } from './timer';
import { GraphTraversalService } from './graph-traversal';
import { FirebaseAuthGuard, TenantGuard } from './guards';
import { RetryPolicyService } from './retry';
import { WorkflowLoggerService } from './logging';
import { AIProviderService } from './ai-provider';
import {
    ExecutorRegistryService,
    ActionExecutor,
    ConditionExecutor,
    WaitExecutor,
    ApprovalExecutor,
    TriggerExecutor,
    SplitExecutor,
    JoinExecutor,
    LoopExecutor,
    EndExecutor,
    AIRouterExecutor,
    MongoDBExecutor,
    PostgreSQLExecutor,
    MySQLExecutor,
    MergeExecutor,
} from './node-executor';
import { CrmModule } from '../crm/crm.module';
import { CRMExecutor } from '../crm/crm.executor';
import { DataSourcesModule } from '../data-sources';
import { VapiModule } from './vapi/vapi.module';
import { VapiExecutor } from './vapi/vapi.executor';
import { MorganLeadsExecutor } from './vapi/morgan-leads.executor';
import { FlynFeedbackExecutor } from './vapi/flyn-feedback.executor';
import { HRAgentExecutor } from './vapi/hr-agent.executor';
import { FreelancerVoiceAgentExecutor } from './vapi/freelancer-voice-agent.executor';
import { ChurchVoiceAgentExecutor } from './vapi/church-voice-agent.executor';
import { WebRTCModule } from './webrtc/webrtc.module';
import { WebRTCExecutor } from './webrtc/webrtc.executor';
import { HRModule } from '../hr/hr.module';
import { HRExecutor } from '../hr/hr.executor';
import { ChurchModule } from '../church/church.module';
import { ChurchExecutor } from '../church/church.executor';
import { FreelancerModule } from '../freelancer/freelancer.module';
import { FreelancerExecutor } from '../freelancer/freelancer.executor';
import { CoachesModule } from '../coaches/coaches.module';
import { CoachesExecutor } from '../coaches/coaches.executor';
import { ChatwootModule } from '../chatwoot/chatwoot.module';
import { TenantsModule } from '../tenants/tenants.module';
import { InboxTriggerExecutor } from './node-executor/executors/inbox-trigger.executor';
import { SendReplyExecutor } from './node-executor/executors/send-reply.executor';
import { DecisionExecutor } from './node-executor/executors/decision.executor';
import { AiActionExecutor } from './node-executor/executors/ai-action.executor';
import { AgentModule, DynamicVoiceAgentExecutor } from '../agents';

/**
 * Orchestrator Module
 * 
 * The core workflow automation module for FLYN.
 * Provides the "brain" of the platform - executing workflows
 * built by the visual builder (FSD2).
 */
@Module({
    imports: [
        FirebaseModule,
        CrmModule,
        DataSourcesModule,
        VapiModule,
        WebRTCModule,
        HRModule,
        ChurchModule,
        FreelancerModule,
        CoachesModule,
        ChatwootModule,
        TenantsModule,
        AgentModule,
        HttpModule.register({
            timeout: 30000,
            maxRedirects: 5,
        }),
    ],
    controllers: [OrchestratorController, WorkflowController, WebhookController],
    providers: [
        // Core services
        OrchestratorService,
        WorkflowRuntimeService,
        WorkflowStorageService,
        WorkflowValidationService,
        TimerService,
        GraphTraversalService,
        ExecutorRegistryService,

        // AI Provider
        AIProviderService,

        // Production services
        FirebaseAuthGuard,
        TenantGuard,
        RetryPolicyService,
        WorkflowLoggerService,

        // Node executors
        ActionExecutor,
        ConditionExecutor,
        WaitExecutor,
        ApprovalExecutor,
        TriggerExecutor,
        SplitExecutor,
        JoinExecutor,
        LoopExecutor,
        EndExecutor,
        AIRouterExecutor,
        MongoDBExecutor,
        PostgreSQLExecutor,
        MySQLExecutor,
        MergeExecutor,
        CRMExecutor,
        VapiExecutor,
        MorganLeadsExecutor,
        FlynFeedbackExecutor,
        HRAgentExecutor,
        FreelancerVoiceAgentExecutor,
        ChurchVoiceAgentExecutor,
        WebRTCExecutor,
        HRExecutor,
        ChurchExecutor,
        FreelancerExecutor,
        CoachesExecutor,
        InboxTriggerExecutor,
        SendReplyExecutor,
        DecisionExecutor,
        AiActionExecutor,
        DynamicVoiceAgentExecutor,
    ],
    exports: [
        OrchestratorService,
        ExecutorRegistryService,
        TimerService,
        WorkflowValidationService,
        RetryPolicyService,
        WorkflowLoggerService,
        AIProviderService,
    ],
})
export class OrchestratorModule { }

