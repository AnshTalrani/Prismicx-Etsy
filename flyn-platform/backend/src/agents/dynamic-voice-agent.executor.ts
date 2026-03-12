/**
 * Dynamic Voice Agent Executor
 * ----------------------------
 * A single, reusable orchestrator executor that can run ANY user-created
 * voice agent. Instead of hard-coding one executor per agent (like
 * MorganLeadsExecutor, HRAgentExecutor, etc.), this executor looks up
 * the agent config from the database at runtime and delegates to VapiService.
 *
 * Node type: "voice_agent"
 *
 * Required node config:
 *   agentId          — ID of the saved agent (from Agents Builder)
 *   customer_number  — phone number to call (or {{template}})
 *   phone_number_id  — (optional) override Vapi phone number
 */

import { Injectable, Logger } from '@nestjs/common';
import { BaseExecutor } from '../orchestrator/node-executor/base-executor';
import { CompiledNode, NodeExecutionContext, NodeResult } from '../orchestrator/types';
import { VapiService } from '../orchestrator/vapi/vapi.service';
import { AgentService } from './agent.service';

@Injectable()
export class DynamicVoiceAgentExecutor extends BaseExecutor {
  private readonly logger = new Logger(DynamicVoiceAgentExecutor.name);

  readonly nodeType = 'voice_agent';
  readonly displayName = 'Voice Agent';
  readonly description =
    'Execute a user-created voice agent. Loads configuration from the Agents database and triggers a Vapi call.';

  constructor(
    private readonly vapiService: VapiService,
    private readonly agentService: AgentService,
  ) {
    super();
  }

  async execute(
    node: CompiledNode,
    context: NodeExecutionContext,
  ): Promise<NodeResult> {
    const { config } = node;
    const agentId = this.resolve(config.agentId || config.agent_id, context) as string;
    const customerNumber = this.resolve(config.customer_number || config.customerNumber, context) as string;
    const phoneNumberId = this.resolve(
      config.phone_number_id || config.phoneNumberId,
      context,
    ) as string | undefined;

    context.services.log('info', `Executing voice_agent node — agent: ${agentId}`, {
      nodeId: node.id,
      agentId,
      customerNumber,
    });

    if (!agentId) {
      return this.failed(
        'MISSING_AGENT_ID',
        'agentId is required in voice_agent node config',
        false,
      );
    }

    if (!customerNumber) {
      return this.failed(
        'MISSING_CUSTOMER_NUMBER',
        'customer_number is required in voice_agent node config',
        false,
      );
    }

    try {
      // 1. Load agent from database
      const agent = await this.agentService.getById(agentId);

      if (!agent.vapiAssistantId) {
        return this.failed(
          'NO_VAPI_ASSISTANT',
          `Agent "${agent.name}" does not have a synced Vapi assistant.`,
          true,
        );
      }

      // 2. Determine the Vapi phone number
      const resolvedPhoneNumberId =
        phoneNumberId || process.env.VAPI_PHONE_NUMBER_ID || '';

      if (!resolvedPhoneNumberId) {
        return this.failed(
          'MISSING_PHONE_NUMBER_ID',
          'No Vapi phoneNumberId available. Set VAPI_PHONE_NUMBER_ID env or provide phone_number_id in config.',
          false,
        );
      }

      // 3. Create the outbound call
      const callResult = await this.vapiService.createCall({
        phoneNumberId: resolvedPhoneNumberId,
        customerNumber,
        assistantId: agent.vapiAssistantId,
      });

      this.logger.log(`Voice call initiated for agent "${agent.name}" → ${customerNumber}`);

      return this.completed({
        success: true,
        agentId: agent.id,
        agentName: agent.name,
        vapiAssistantId: agent.vapiAssistantId,
        callId: callResult.callId,
        callStatus: callResult.status,
        customerNumber,
        executedAt: new Date().toISOString(),
      });
    } catch (error) {
      const err = error as Error;
      context.services.log('error', `Voice agent execution failed: ${err.message}`, {
        nodeId: node.id,
        agentId,
      });

      return this.failed(
        'VOICE_AGENT_EXECUTION_ERROR',
        err.message,
        true,
        { agentId, originalError: err.message },
      );
    }
  }

  validate(node: CompiledNode) {
    const agentId = node.config.agentId || node.config.agent_id;
    if (!agentId) {
      return {
        valid: false,
        errors: [
          {
            field: 'agentId',
            message: 'Agent ID is required. Select an agent from the Agent Builder.',
            code: 'MISSING_AGENT_ID',
          },
        ],
      };
    }
    return { valid: true };
  }

  // ---------------------------------------------------------------------------
  // Template resolution helper
  // ---------------------------------------------------------------------------

  private resolve(value: unknown, context: NodeExecutionContext): unknown {
    if (typeof value !== 'string') return value;
    return value.replace(/\{\{([^}]+)\}\}/g, (_, path: string) => {
      const segments = path.trim().split('.');
      let current: unknown = context.previousOutputs;
      for (const seg of segments) {
        if (current == null) return `{{${path}}}`;
        current = (current as Record<string, unknown>)[seg];
      }
      return current != null ? String(current) : `{{${path}}}`;
    });
  }
}
