import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { ChannelsService } from '../channels.service';
import { TenantsService } from '../../tenants/tenants.service';
import { ChatwootService } from '../../chatwoot/chatwoot.service';
import { ChannelCredentialsService } from './channel-credentials.service';
import { ChannelType, OutgoingMessage } from '../types/channel.types';

/**
 * Polls Chatwoot every 30 seconds for new outgoing agent messages and routes
 * them to the appropriate channel connector (SMTP, WhatsApp, Telegram, etc.).
 *
 * This acts as a reliable fallback in case Chatwoot's webhook delivery fails
 * (e.g., Sidekiq not running, network issues, etc.).
 */
@Injectable()
export class OutboundPollingService {
  private readonly logger = new Logger(OutboundPollingService.name);
  private isPolling = false;

  /** Track processed message IDs per conversation to avoid duplicates (in-memory). */
  private readonly processedMessageIds = new Set<string>();

  /** Rolling window: only look at messages created in the last N seconds. */
  private readonly LOOKBACK_SECONDS = 120;

  constructor(
    private readonly channelsService: ChannelsService,
    private readonly tenantsService: TenantsService,
    private readonly chatwootService: ChatwootService,
    private readonly credentialsService: ChannelCredentialsService,
  ) {}

  @Cron('*/30 * * * * *') // every 30 seconds
  async handleCron() {
    if (this.isPolling) return;
    this.isPolling = true;
    try {
      await this.pollOutboundMessages();
    } catch (err: any) {
      this.logger.error(`Outbound polling error: ${err.message}`);
    } finally {
      this.isPolling = false;
    }
  }

  private async pollOutboundMessages() {
    const tenants = await this.tenantsService.listTenants();
    if (!Array.isArray(tenants) || tenants.length === 0) return;

    for (const tenant of tenants) {
      const tenantData = tenant as any;
      const accountId = tenantData?.chatwoot?.accountId;
      const apiToken = tenantData?.chatwoot?.apiToken;
      const baseUrl = tenantData?.chatwoot?.baseUrl;
      if (!accountId || !apiToken) continue;

      const cfg = { accountId: String(accountId), apiToken: String(apiToken), baseUrl };

      try {
        await this.pollTenantOutbound(tenant.id, cfg);
      } catch (err: any) {
        this.logger.warn(`Outbound poll failed for tenant ${tenant.id}: ${err.message}`);
      }
    }
  }

  private async pollTenantOutbound(
    tenantId: string,
    cfg: { accountId: string; apiToken: string; baseUrl?: string },
  ) {
    // List open conversations for this account
    const result = await this.chatwootService.proxyGet(
      'conversations?status=open&page=1',
      cfg,
    ) as any;

    const conversations: any[] = result?.data?.payload || result?.payload || [];
    if (!conversations.length) return;

    const sinceTs = Math.floor(Date.now() / 1000) - this.LOOKBACK_SECONDS;

    for (const conv of conversations) {
      try {
        await this.processConversationOutbound(tenantId, conv, sinceTs, cfg);
      } catch (err: any) {
        this.logger.warn(`Failed to process conv ${conv.id}: ${err.message}`);
      }
    }
  }

  private async processConversationOutbound(
    tenantId: string,
    conv: any,
    sinceTs: number,
    cfg: { accountId: string; apiToken: string; baseUrl?: string },
  ) {
    const inboxId = String(conv.inbox_id || conv.meta?.channel || '');
    if (!inboxId) return;

    // Fetch messages for this conversation
    const msgsResult = await this.chatwootService.proxyGet(
      `conversations/${conv.id}/messages`,
      cfg,
    ) as any;

    const messages: any[] = msgsResult?.payload?.messages || msgsResult?.messages || [];

    for (const msg of messages) {
      // Only outgoing agent messages created recently
      if (msg.message_type !== 1) continue; // 1 = outgoing
      if (msg.created_at < sinceTs) continue;

      const msgKey = `${conv.id}:${msg.id}`;
      if (this.processedMessageIds.has(msgKey)) continue;

      this.processedMessageIds.add(msgKey);
      // Keep the set bounded
      if (this.processedMessageIds.size > 10000) {
        const first = this.processedMessageIds.values().next().value;
        if (first) this.processedMessageIds.delete(first);
      }

      // Find the channel in our system by Chatwoot inbox ID
      const channel = await this.findChannelByInboxId(inboxId);
      if (!channel) {
        this.logger.debug(`No channel found for inbox ${inboxId} — skipping msg ${msg.id}`);
        continue;
      }

      await this.routeOutboundMessage(channel, conv, msg);
    }
  }

  private async routeOutboundMessage(channel: any, conv: any, msg: any) {
    try {
      const credentials = await this.credentialsService.getCredentials(channel.tenantId, channel.type);

      const contact = conv.meta?.sender || conv.contact_inbox?.contact || {};
      const sourceId = conv.contact_inbox?.source_id || '';

      let recipientId: string;
      switch (channel.type as ChannelType) {
        case ChannelType.EMAIL:
          recipientId = contact.email || sourceId;
          break;
        case ChannelType.WHATSAPP:
        case ChannelType.SMS:
          recipientId = contact.phone_number || sourceId;
          break;
        default:
          recipientId = sourceId || String(contact.id || '');
      }

      if (!recipientId) {
        this.logger.warn(`[OutboundPoll] No recipientId for ${channel.type} msg ${msg.id}`);
        return;
      }

      const originalSubject = conv.additional_attributes?.mail_subject || '';
      const outgoing: OutgoingMessage & { subject?: string } = {
        id: String(msg.id),
        recipientId,
        content: { type: 'text', text: msg.content || '' },
        subject: originalSubject ? `Re: ${originalSubject}` : 'Reply',
      };

      const connector = this.getConnector(channel.type);
      await connector.sendMessage(channel, credentials, outgoing);

      this.logger.log(
        `[OutboundPoll] Sent ${channel.type} → ${recipientId} (msg ${msg.id}, conv ${conv.id})`,
      );
    } catch (err: any) {
      this.logger.error(`[OutboundPoll] Failed to send msg ${msg.id}: ${err.message}`);
    }
  }

  private getConnector(channelType: ChannelType) {
    return this.channelsService.getConnector(channelType);
  }

  private async findChannelByInboxId(inboxId: string): Promise<any | null> {
    return this.channelsService.findChannelByInboxId(inboxId);
  }
}
