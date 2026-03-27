/**
 * Agent Module
 * ------------
 * NestJS module for AI agent management.
 * Depends on FirebaseModule (Firestore) and VapiModule (Vapi sync).
 */

import { Module } from '@nestjs/common';
import { FirebaseModule } from '../firebase/firebase.module';
import { VapiModule } from '../orchestrator/vapi/vapi.module';
import { AgentService } from './agent.service';
import { AgentController } from './agent.controller';
import { VapiProxyController } from './vapi-proxy.controller';
import { DynamicVoiceAgentExecutor } from './dynamic-voice-agent.executor';

@Module({
  imports: [FirebaseModule, VapiModule],
  controllers: [AgentController, VapiProxyController],
  providers: [AgentService, DynamicVoiceAgentExecutor],
  exports: [AgentService, DynamicVoiceAgentExecutor],
})
export class AgentModule {}
