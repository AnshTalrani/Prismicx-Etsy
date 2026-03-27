/**
 * Inbox Trigger Executor
 *
 * Pulls a conversation (and its full message thread) from the unified inbox
 * (Chatwoot) and emits it as structured output that downstream nodes can use.
 *
 * Output shape:
 * {
 *   conversationId,     // string  — pass to send_reply / status-update
 *   inboxId,            // string
 *   channelType,        // 'email' | 'whatsapp' | 'webchat' | …
 *   contact: { id, name, email, phone },
 *   status,             // 'open' | 'pending' | 'resolved' | 'snoozed'
 *   messageBody,        // full concatenated thread for the AI node
 *   lastMessage,        // only the latest message text
 *   unreadCount,
 * }
 */

import { Injectable, Logger } from '@nestjs/common';
import { BaseExecutor } from '../base-executor';
import { CompiledNode, NodeExecutionContext, NodeResult, NodeType } from '../../types';
import { ChatwootService } from '../../../chatwoot/chatwoot.service';
import { TenantsService } from '../../../tenants/tenants.service';

export interface InboxTriggerConfig {
  /** Which Chatwoot inbox to watch (inbox id).  Leave blank = any inbox. */
  inboxId?: string;
  /** Pre-set conversation id — useful for testing or webhook-triggered runs. */
  conversationId?: string;
  /** Filter: only trigger on messages with this status */
  filterStatus?: 'open' | 'pending' | 'resolved' | 'snoozed' | 'all';
  /** Channel type filter: 'email' | 'whatsapp' | 'all' */
  channelType?: string;
}

@Injectable()
export class InboxTriggerExecutor extends BaseExecutor {
  private readonly logger = new Logger(InboxTriggerExecutor.name);

  readonly nodeType = NodeType.INBOX_TRIGGER;
  readonly displayName = 'Inbox Trigger';
  readonly description =
    'Pulls a conversation from the unified inbox and emits contact + message data for downstream AI and action nodes.';

  readonly defaultRetryPolicy = {
    maxAttempts: 2,
    backoffType: 'fixed' as const,
    initialDelayMs: 1000,
    maxDelayMs: 5000,
  };

  constructor(
    private readonly chatwootService: ChatwootService,
    private readonly tenantsService: TenantsService,
  ) {
    super();
  }

  async execute(node: CompiledNode, context: NodeExecutionContext): Promise<NodeResult> {
    const config = node.config as unknown as InboxTriggerConfig;

    // ── Mock / test mode ──────────────────────────────────────────────────────
    const mockResult = (node.config as any)._mockResult;
    if (mockResult) {
      context.services.log('info', 'InboxTrigger returning mock result', { nodeId: node.id });
      return this.completed({ ...mockResult, executedAt: new Date().toISOString() });
    }

    // ── Resolve tenant cfg ────────────────────────────────────────────────────
    const tenantId = context.tenantId as string | undefined;
    const tenantCfg = await this.resolveTenantCfg(tenantId);

    try {
      // Prefer a concrete conversationId (set by webhook or test)
      // Otherwise fall back to "most recent open conversation"
      const conversationId = config.conversationId ?? (context.token.data as any)?.conversationId;

      if (!conversationId) {
        return await this.fetchLatestConversation(config, tenantCfg, context, node.id);
      }

      return await this.fetchConversationById(String(conversationId), tenantCfg, context, node.id);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.error(`InboxTrigger failed: ${msg}`);
      return this.failed('INBOX_TRIGGER_ERROR', msg, true, { originalError: msg });
    }
  }

  // ── Private helpers ──────────────────────────────────────────────────────────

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

  private async fetchConversationById(
    conversationId: string,
    cfg: any,
    context: NodeExecutionContext,
    nodeId: string,
  ): Promise<NodeResult> {
    const [convRaw, msgsRaw] = await Promise.all([
      this.chatwootService.proxyGet(`conversations/${conversationId}`, cfg),
      this.chatwootService.proxyGet(`conversations/${conversationId}/messages`, cfg),
    ]);

    const output = this.buildOutput(convRaw, msgsRaw);
    context.services.log('info', `InboxTrigger loaded conversation ${conversationId}`, { nodeId, channel: output.channelType });
    return this.completed({ ...output, executedAt: new Date().toISOString() });
  }

  private async fetchLatestConversation(
    config: InboxTriggerConfig,
    cfg: any,
    context: NodeExecutionContext,
    nodeId: string,
  ): Promise<NodeResult> {
    const listRaw = await this.chatwootService.proxyGet('conversations', cfg);
    const list: any[] = Array.isArray(listRaw)
      ? listRaw
      : (listRaw?.data?.payload ?? listRaw?.payload ?? []);

    if (!list.length) {
      return this.failed('NO_CONVERSATIONS', 'No conversations found in inbox.', false);
    }

    // Apply filters
    let filtered = list;
    const status = config.filterStatus ?? 'open';
    if (status !== 'all') {
      filtered = filtered.filter((c: any) => c.status === status);
    }
    if (config.inboxId) {
      filtered = filtered.filter((c: any) => String(c.inbox_id) === String(config.inboxId));
    }
    if (config.channelType && config.channelType !== 'all') {
      filtered = filtered.filter((c: any) =>
        (c.meta?.channel ?? '').toLowerCase().includes(config.channelType!.toLowerCase()),
      );
    }

    if (!filtered.length) {
      return this.failed(
        'NO_MATCHING_CONVERSATIONS',
        `No conversations match filters: status=${status}, channel=${config.channelType ?? 'any'}`,
        false,
      );
    }

    // Pick most recent by updated_at
    const conv = filtered.sort((a: any, b: any) => (b.updated_at ?? 0) - (a.updated_at ?? 0))[0];

    const msgsRaw = await this.chatwootService.proxyGet(
      `conversations/${conv.id}/messages`,
      cfg,
    );
    const output = this.buildOutput(conv, msgsRaw);
    context.services.log('info', `InboxTrigger selected conversation ${conv.id}`, { nodeId, channel: output.channelType });
    return this.completed({ ...output, executedAt: new Date().toISOString() });
  }

  /** Map raw Chatwoot response → clean output that other nodes consume. */
  private buildOutput(conv: any, msgsRaw: any) {
    const messages: any[] = Array.isArray(msgsRaw)
      ? msgsRaw
      : (msgsRaw?.payload ?? msgsRaw?.messages ?? []);

    // Build full conversation thread text (for the AI node)
    const messageBody = messages
      .filter((m: any) => m.content)
      .map((m: any) => {
        const role = m.message_type === 0 ? 'Customer' : 'Agent';
        return `[${role}]: ${m.content}`;
      })
      .join('\n');

    const lastMsg = messages.filter((m: any) => m.content).at(-1);

    const sender = conv.meta?.sender ?? conv.contact ?? {};

    return {
      conversationId: String(conv.id),
      inboxId: String(conv.inbox_id ?? ''),
      channelType: (conv.meta?.channel ?? conv.channel ?? 'unknown').replace('Channel::', '').toLowerCase(),
      status: conv.status ?? 'open',
      contact: {
        id: String(sender.id ?? ''),
        name: sender.name ?? 'Unknown',
        email: sender.email ?? '',
        phone: sender.phone_number ?? '',
        avatar: sender.thumbnail ?? '',
      },
      messageBody,
      lastMessage: lastMsg?.content ?? '',
      unreadCount: conv.unread_count ?? 0,
      labels: conv.labels ?? [],
    };
  }
}
