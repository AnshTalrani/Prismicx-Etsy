import { Injectable, Logger } from '@nestjs/common';
import { ChatwootService } from '../../chatwoot/chatwoot.service';
import { ChannelType, IncomingMessage, OutgoingMessage } from '../types/channel.types';

interface ChatwootCfg {
  accountId: string;
  apiToken: string;
  baseUrl?: string;
}

@Injectable()
export class ChatwootIntegrationService {
  private readonly logger = new Logger(ChatwootIntegrationService.name);

  constructor(private readonly chatwootService: ChatwootService) {}

  /**
   * Route an inbound message from any channel into Chatwoot.
   * metadata must include chatwootAccountId, chatwootInboxId, chatwootApiToken.
   */
  async handleInboundMessage(input: {
    tenantId: string;
    channelType: ChannelType;
    sender: {
      id: string;
      name?: string;
      username?: string;
      phone?: string;
      email?: string;
      avatar?: string;
    };
    content: string;
    metadata?: any;
  }): Promise<void> {
    const accountId = String(input.metadata?.chatwootAccountId || '');
    const inboxId = String(input.metadata?.chatwootInboxId || '');
    const apiToken = String(input.metadata?.chatwootApiToken || '');
    const baseUrl = input.metadata?.chatwootBaseUrl as string | undefined;

    if (!accountId || !inboxId || !apiToken) {
      this.logger.warn(
        `Chatwoot config incomplete for tenant=${input.tenantId} channel=${input.channelType}` +
          ` (accountId=${accountId || 'MISSING'}, inboxId=${inboxId || 'MISSING'}, token=${apiToken ? 'ok' : 'MISSING'})`,
      );
      return;
    }

    const cfg: ChatwootCfg = { accountId, apiToken, baseUrl };

    const message: IncomingMessage = {
      id: String(input.metadata?.messageId || input.metadata?.messageSid || Date.now()),
      channelExternalId: input.channelType,
      sender: input.sender,
      content: { type: 'text', text: input.content },
      timestamp: Date.now(),
      metadata: input.metadata,
    };

    await this.createMessage(inboxId, message, cfg);
  }

  /**
   * Post an incoming message to a Chatwoot conversation, creating contact + conversation if needed.
   */
  async createMessage(
    inboxId: string,
    message: IncomingMessage,
    cfg: ChatwootCfg,
  ): Promise<{ messageId: string }> {
    const conversationId = await this.getOrCreateConversation(inboxId, message.sender, cfg);
    const content = this.buildMessageContent(message);

    const response = await this.chatwootService.proxyPost(
      `conversations/${conversationId}/messages`,
      {
        content: content.text,
        message_type: 'incoming',
        private: false,
        content_attributes: content.attributes,
        attachments: content.attachments,
      },
      cfg,
    ) as any;

    this.logger.log(`[Chatwoot] Message ${response?.id} created in conversation ${conversationId}`);
    return { messageId: String(response?.id) };
  }

  /**
   * Find or create a Chatwoot conversation for a contact in the given inbox.
   */
  private async getOrCreateConversation(
    inboxId: string,
    sender: IncomingMessage['sender'],
    cfg: ChatwootCfg,
  ): Promise<number> {
    // 1. Search for existing contact
    const searchKey = sender.email || sender.phone || sender.id;
    let contactId: number | null = null;

    try {
      const searchResult = await this.chatwootService.proxyGet(
        `contacts/search?q=${encodeURIComponent(searchKey)}&include_contacts=true`,
        cfg,
      ) as any;
      const contacts = searchResult?.payload || searchResult?.contacts || [];
      const match = contacts.find(
        (c: any) => c.email === sender.email || c.phone_number === sender.phone || c.identifier === sender.id,
      );
      if (match) {
        contactId = match.id;
      }
    } catch (err: any) {
      this.logger.warn(`Contact search failed for ${searchKey}: ${err.message}`);
    }

    // 2. Create contact if not found
    if (!contactId) {
      try {
        const newContact = await this.chatwootService.proxyPost(
          'contacts',
          {
            name: sender.name || sender.username || sender.email || sender.phone || sender.id,
            email: sender.email,
            phone_number: sender.phone,
            identifier: sender.id,
          },
          cfg,
        ) as any;
        contactId = newContact?.id ?? newContact?.payload?.id ?? newContact?.data?.id ?? null;
      } catch (err: any) {
        this.logger.error(`Failed to create contact for ${searchKey}: ${err.message}`);
        throw err;
      }
    }

    if (!contactId) {
      throw new Error(`Could not resolve contact for ${searchKey}`);
    }

    // 3. Find open conversation in this inbox
    try {
      const convsResult = await this.chatwootService.proxyGet(
        `contacts/${contactId}/conversations`,
        cfg,
      ) as any;
      const convs = convsResult?.payload || [];
      const open = convs.find(
        (c: any) => String(c.inbox_id) === String(inboxId) && c.status === 'open',
      );
      if (open) return open.id;
    } catch (err: any) {
      this.logger.warn(`Conversation lookup failed for contact ${contactId}: ${err.message}`);
    }

    // 4. Create new conversation
    const newConv = await this.chatwootService.proxyPost(
      'conversations',
      { inbox_id: Number(inboxId), contact_id: contactId, status: 'open' },
      cfg,
    ) as any;
    const convId = newConv?.id ?? newConv?.data?.id;
    if (!convId) throw new Error('Failed to create conversation');
    return convId;
  }

  /**
   * Returns mock inbox — real inbox creation goes through ChatwootService.createApiInbox().
   * Kept for backward compat; channels.service.ts uses the real path.
   */
  async getOrCreateInbox(
    _tenantId: string,
    _channelType: ChannelType,
    _name: string,
  ): Promise<{ accountId: string; inboxId: string; apiToken: string }> {
    return { accountId: '', inboxId: '', apiToken: '' };
  }

  /**
   * Parse Chatwoot outgoing webhook payload into a normalised structure.
   */
  parseOutgoingWebhook(payload: any): OutgoingMessage | null {
    try {
      if (payload.event !== 'message_created' || payload.message_type !== 'outgoing') {
        return null;
      }
      return {
        id: String(payload.id),
        recipientId:
          payload.conversation?.contact_inbox?.contact?.email ||
          payload.conversation?.contact_inbox?.contact?.phone_number ||
          payload.conversation?.contact_inbox?.source_id ||
          '',
        content: { type: 'text', text: payload.content || '' },
      };
    } catch (err: any) {
      this.logger.error(`Failed to parse Chatwoot webhook: ${err.message}`);
      return null;
    }
  }

  /**
   * Register an outgoing webhook on a Chatwoot account.
   */
  async configureWebhook(
    accountId: string,
    webhookUrl: string,
    apiToken: string,
    baseUrl?: string,
  ): Promise<void> {
    try {
      // List existing webhooks to avoid duplicates
      const existing = await this.chatwootService.proxyGet(
        'webhooks',
        { accountId, apiToken, baseUrl },
      ) as any;
      const raw = existing?.payload ?? existing?.data ?? existing;
      const webhooks: any[] = Array.isArray(raw) ? raw : [];
      const alreadyRegistered = webhooks.some((w: any) => w.url === webhookUrl);
      if (alreadyRegistered) {
        this.logger.log(`[Chatwoot] Webhook already registered: ${webhookUrl}`);
        return;
      }

      await this.chatwootService.proxyPost(
        'webhooks',
        {
          webhook: {
            url: webhookUrl,
            subscriptions: ['message_created', 'conversation_created', 'message_updated'],
          },
        },
        { accountId, apiToken, baseUrl },
      );
      this.logger.log(`[Chatwoot] Webhook configured for account ${accountId}: ${webhookUrl}`);
    } catch (err: any) {
      this.logger.warn(`[Chatwoot] Could not configure webhook: ${err.message}`);
    }
  }

  private buildMessageContent(message: IncomingMessage): {
    text: string;
    attributes?: any;
    attachments?: any[];
  } {
    const { content } = message;
    switch (content.type) {
      case 'text':
        return { text: content.text || '' };
      case 'image':
      case 'video':
      case 'audio':
      case 'file':
        return {
          text: content.caption || '',
          attachments: content.mediaUrl
            ? [{ file_type: content.type, file_url: content.mediaUrl, file_name: content.filename }]
            : undefined,
        };
      case 'location':
        return {
          text: `Location: ${content.location?.address || `${content.location?.latitude}, ${content.location?.longitude}`}`,
          attributes: { location: content.location },
        };
      case 'template':
        return {
          text: `[Template: ${content.template?.name}]`,
          attributes: { template: content.template },
        };
      default:
        return { text: '' };
    }
  }
}
