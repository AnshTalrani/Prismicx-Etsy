/**
 * Send Reply Executor
 *
 * Sends a message back to a conversation in the unified inbox (via Chatwoot).
 * Can also optionally update the conversation status after sending.
 *
 * Expects these context variables (set by earlier nodes in the flow):
 *   context.token.data.conversationId  — from InboxTriggerExecutor
 *   context.token.data.aiReply         — from AI node (custom task output)
 *
 * Config fields (set in the visual builder node):
 *   messageContent   — static text OR a template using {{variables}}
 *   useAiReply       — boolean: use aiReply from context instead of static text
 *   updateStatus     — optional: set conversation status after sending
 */

import { Injectable, Logger } from '@nestjs/common';
import { BaseExecutor } from '../base-executor';
import { CompiledNode, NodeExecutionContext, NodeResult, NodeType } from '../../types';
import { ChatwootService } from '../../../chatwoot/chatwoot.service';
import { TenantsService } from '../../../tenants/tenants.service';

export interface SendReplyConfig {
  /** Conversation id — can be hardcoded or leave blank to inherit from token data */
  conversationId?: string;
  /** Static message text.  Supports {{variable}} interpolation from token data. */
  messageContent?: string;
  /**
   * When true, the executor reads `aiReply` (or `draftReply`) from token data
   * instead of messageContent.  The AI node must have run before this node.
   */
  useAiReply?: boolean;
  /** Optionally change the conversation status after sending */
  updateStatusAfterSend?: 'open' | 'pending' | 'resolved' | 'snoozed' | 'none';
}

@Injectable()
export class SendReplyExecutor extends BaseExecutor {
  private readonly logger = new Logger(SendReplyExecutor.name);

  readonly nodeType = NodeType.SEND_REPLY;
  readonly displayName = 'Send Reply';
  readonly description =
    'Sends a reply message to a conversation in the unified inbox and optionally updates its status.';

  constructor(
    private readonly chatwootService: ChatwootService,
    private readonly tenantsService: TenantsService,
  ) {
    super();
  }

  async execute(node: CompiledNode, context: NodeExecutionContext): Promise<NodeResult> {
    const config = node.config as unknown as SendReplyConfig;

    // ── Mock mode ─────────────────────────────────────────────────────────────
    const mockResult = (node.config as any)._mockResult;
    if (mockResult) {
      context.services.log('info', 'SendReply returning mock result', { nodeId: node.id });
      return this.completed({ ...mockResult, executedAt: new Date().toISOString() });
    }

    // ── Resolve the conversation id ───────────────────────────────────────────
    // token.data is overwritten with each node's output, so by the time Send
    // Reply runs it holds the *last* node's data (e.g. ai_reply_1), not
    // inbox_1's conversationId.  Scan all previous node outputs as a fallback.
    const tokenData = context.token.data as Record<string, any>;
    const previousOutputs = context.previousOutputs as Record<string, any>;

    const resolveAcrossOutputs = (field: string): unknown => {
      if (tokenData[field] !== undefined && tokenData[field] !== null && tokenData[field] !== '')
        return tokenData[field];
      for (const nodeOut of Object.values(previousOutputs)) {
        if (nodeOut && typeof nodeOut === 'object') {
          const v = (nodeOut as Record<string, unknown>)[field];
          if (v !== undefined && v !== null && v !== '') return v;
        }
      }
      return undefined;
    };

    // Resolve {{...}} template tokens in a string value using previousOutputs
    const resolveTemplate = (raw: string): string => {
      return raw.replace(/\{\{([^}]+)\}\}/g, (_, path) => {
        const parts = path.trim().split('.');
        let cur: unknown = previousOutputs;
        for (const part of parts) {
          if (cur == null || typeof cur !== 'object') return _;
          cur = (cur as Record<string, unknown>)[part];
        }
        return cur !== undefined && cur !== null ? String(cur) : _;
      });
    };

    // Resolve conversationId: prefer config value but resolve any {{...}} template first,
    // then fall back to scanning previous node outputs.
    const rawConvId = String(config.conversationId ?? '');
    const conversationId = rawConvId && !rawConvId.includes('{{')
      ? rawConvId
      : String(resolveTemplate(rawConvId).replace(/\{\{[^}]+\}\}/g, '').trim()
          || resolveAcrossOutputs('conversationId')
          || '');

    if (!conversationId) {
      return this.failed(
        'MISSING_CONVERSATION_ID',
        'No conversationId found. Connect an Inbox Trigger node before Send Reply.',
        false,
      );
    }

    // ── Resolve the message text ──────────────────────────────────────────────
    let messageContent: string;

    if (config.useAiReply) {
      // Accept several field names the AI node might use.
      // AI Router (custom task) stores reply inside extractedData.response.
      // Also scan all previous node outputs in case the AI node ran earlier.
      messageContent = String(
        resolveAcrossOutputs('aiReply') ??
        resolveAcrossOutputs('draftReply') ??
        resolveAcrossOutputs('generatedText') ??
        resolveAcrossOutputs('reply') ??
        resolveAcrossOutputs('response') ??
        (tokenData.extractedData as any)?.response ??
        (tokenData.extractedData as any)?.aiReply ??
        '',
      );

      if (!messageContent) {
        return this.failed(
          'MISSING_AI_REPLY',
          'useAiReply is true but no aiReply/draftReply was found in context. Make sure an AI node runs before this node.',
          false,
        );
      }
    } else {
      messageContent = this.interpolate(config.messageContent ?? '', tokenData);
      if (!messageContent.trim()) {
        return this.failed('EMPTY_MESSAGE', 'messageContent is empty.', false);
      }
    }

    // ── Resolve tenant cfg ────────────────────────────────────────────────────
    const tenantId = context.tenantId as string | undefined;
    const tenantCfg = await this.resolveTenantCfg(tenantId);

    try {
      // 1. Send the message
      const sentMsg = await this.chatwootService.proxyPost(
        `conversations/${conversationId}/messages`,
        { content: messageContent, message_type: 'outgoing', private: false },
        tenantCfg,
      );

      context.services.log('info', `SendReply sent message to conversation ${conversationId}`, {
        nodeId: node.id,
        messageId: sentMsg?.id,
        preview: messageContent.substring(0, 80),
      });

      // 2. Optionally update conversation status
      const newStatus = config.updateStatusAfterSend;
      let statusUpdated = false;
      if (newStatus && newStatus !== 'none') {
        await this.chatwootService.proxyPatch(
          `conversations/${conversationId}`,
          { status: newStatus },
          tenantCfg,
        );
        statusUpdated = true;
      }

      return this.completed({
        conversationId,
        messageId: String(sentMsg?.id ?? ''),
        messageSent: messageContent,
        statusUpdated,
        newStatus: statusUpdated ? newStatus : undefined,
        executedAt: new Date().toISOString(),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.error(`SendReply failed: ${msg}`);
      return this.failed('SEND_REPLY_ERROR', msg, true, { originalError: msg });
    }
  }

  // ── Helpers ──────────────────────────────────────────────────────────────────

  private async resolveTenantCfg(tenantId?: string) {
    if (!tenantId) return undefined;
    const tenant = await this.tenantsService.getTenant(tenantId).catch(() => undefined);
    if (!tenant?.chatwoot) return undefined;
    return {
      baseUrl: tenant.chatwoot.baseUrl,
      accountId: tenant.chatwoot.accountId,
      apiToken: tenant.chatwoot.apiToken,
    };
  }

  /** Replace {{key}} placeholders with values from context token data. */
  private interpolate(template: string, data: Record<string, any>): string {
    return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
      const val = data[key];
      return val !== undefined && val !== null ? String(val) : `{{${key}}}`;
    });
  }
}
