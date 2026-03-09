import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ChannelType, IncomingMessage, OutgoingMessage } from '../types/channel.types';

@Injectable()
export class ChatwootIntegrationService {
  private readonly logger = new Logger(ChatwootIntegrationService.name);
  private readonly chatwootBaseUrl: string;

  constructor(private readonly httpService: HttpService) {
    this.chatwootBaseUrl = process.env.CHATWOOT_BASE_URL || 'http://chatwoot:3000';
  }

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
    const accountId =
      (input.metadata?.chatwootAccountId as string | undefined) ||
      process.env.CHATWOOT_ACCOUNT_ID ||
      '';

    const inboxId =
      (input.metadata?.chatwootInboxId as string | undefined) ||
      process.env.CHATWOOT_INBOX_ID ||
      '';

    if (!accountId || !inboxId) {
      this.logger.warn(
        `Chatwoot account/inbox not configured (tenantId=${input.tenantId}, channelType=${input.channelType}). Skipping inbound message publish.`,
      );
      return;
    }

    const message: IncomingMessage = {
      id: String(input.metadata?.messageId || input.metadata?.messageSid || input.metadata?.id || Date.now()),
      channelExternalId: `${input.channelType}`,
      sender: input.sender,
      content: {
        type: 'text',
        text: input.content,
      },
      timestamp: Date.now(),
      metadata: input.metadata,
    };

    await this.createMessage(accountId, inboxId, message);
  }

  /**
   * Get existing Chatwoot inbox or create a new one for a channel
   */
  async getOrCreateInbox(
    tenantId: string,
    channelType: ChannelType,
    name: string,
  ): Promise<{ accountId: string; inboxId: string; apiToken: string }> {
    // This would typically call your existing ChatwootService
    // For now, return mock values - integrate with your existing service
    return {
      accountId: '',
      inboxId: '',
      apiToken: '',
    };
  }

  /**
   * Create a conversation in Chatwoot
   */
  async createConversation(
    accountId: string,
    inboxId: string,
    contact: {
      id: string;
      name?: string;
      phone?: string;
      email?: string;
    },
  ): Promise<{ conversationId: string }> {
    try {
      // First, create or get contact
      const contactPayload = {
        inbox_id: inboxId,
        name: contact.name || 'Unknown',
        phone_number: contact.phone,
        email: contact.email,
        identifier: contact.id,
      };

      const contactResponse = await firstValueFrom(
        this.httpService.post(
          `${this.chatwootBaseUrl}/api/v1/accounts/${accountId}/contacts`,
          { contact: contactPayload },
          { headers: this.buildHeaders(process.env.CHATWOOT_MASTER_API_TOKEN || '') },
        ),
      );

      const contactId = contactResponse.data.payload.contact.id;

      // Create conversation
      const convResponse = await firstValueFrom(
        this.httpService.post(
          `${this.chatwootBaseUrl}/api/v1/accounts/${accountId}/conversations`,
          {
            inbox_id: inboxId,
            contact_id: contactId,
            status: 'open',
          },
          { headers: this.buildHeaders(process.env.CHATWOOT_MASTER_API_TOKEN || '') },
        ),
      );

      return { conversationId: convResponse.data.id };
    } catch (error: any) {
      this.logger.error(`Failed to create conversation: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get existing conversation or create a new one
   */
  private async getOrCreateConversation(
    accountId: string,
    inboxId: string,
    contact: {
      id: string;
      name?: string;
      phone?: string;
      email?: string;
    },
  ): Promise<{ conversationId: string }> {
    try {
      // Try to find existing conversation with this contact
      const searchResponse = await firstValueFrom(
        this.httpService.get(
          `${this.chatwootBaseUrl}/api/v1/accounts/${accountId}/conversations`,
          {
            params: { inbox_id: inboxId, status: 'open' },
            headers: this.buildHeaders(process.env.CHATWOOT_MASTER_API_TOKEN || ''),
          },
        ),
      );

      // Check if conversation exists with this contact
      const existingConv = searchResponse.data.data?.find(
        (conv: any) => conv.contact_id === contact.id,
      );

      if (existingConv) {
        return { conversationId: existingConv.id };
      }

      // No existing conversation, create new one
      return await this.createConversation(accountId, inboxId, contact);
    } catch (error: any) {
      this.logger.error(`Failed to get or create conversation: ${error.message}`);
      throw error;
    }
  }

  /**
   * Post an incoming message to Chatwoot
   */
  async createMessage(
    accountId: string,
    inboxId: string,
    message: IncomingMessage,
  ): Promise<{ messageId: string }> {
    try {
      // Get or create conversation for this contact
      const conversation = await this.getOrCreateConversation(
        accountId,
        inboxId,
        message.sender,
      );

      // Build message content based on type
      const content = this.buildMessageContent(message);

      const response = await firstValueFrom(
        this.httpService.post(
          `${this.chatwootBaseUrl}/api/v1/accounts/${accountId}/conversations/${conversation.conversationId}/messages`,
          {
            content: content.text,
            message_type: 'incoming',
            private: false,
            content_attributes: content.attributes,
            attachments: content.attachments,
          },
          { headers: this.buildHeaders(process.env.CHATWOOT_MASTER_API_TOKEN || '') },
        ),
      );

      this.logger.log(`Created message ${response.data.id} in conversation ${conversation.conversationId}`);

      return { messageId: response.data.id };
    } catch (error: any) {
      this.logger.error(`Failed to create message: ${error.message}`);
      throw error;
    }
  }

  /**
   * Handle outgoing message from Chatwoot webhook
   * This is called when an agent sends a reply
   */
  parseOutgoingWebhook(payload: any): OutgoingMessage | null {
    try {
      // Parse Chatwoot webhook payload
      // Format varies based on event type (message_created, etc.)
      if (payload.event === 'message_created' && payload.message_type === 'outgoing') {
        return {
          id: String(payload.id),
          recipientId: payload.conversation?.contact_inbox?.source_id || payload.conversation?.contact_inbox?.contact?.id,
          content: {
            type: 'text',
            text: payload.content,
          },
        };
      }
      return null;
    } catch (error: any) {
      this.logger.error(`Failed to parse webhook: ${error.message}`);
      return null;
    }
  }

  /**
   * Set up webhook in Chatwoot to receive outgoing messages
   */
  async configureWebhook(
    accountId: string,
    webhookUrl: string,
    apiToken: string,
  ): Promise<void> {
    try {
      // Create or update webhook subscription
      await firstValueFrom(
        this.httpService.post(
          `${this.chatwootBaseUrl}/api/v1/accounts/${accountId}/webhooks`,
          {
            webhook: {
              url: webhookUrl,
              subscriptions: ['message_created', 'message_updated', 'conversation_created'],
            },
          },
          {
            headers: this.buildHeaders(apiToken),
          },
        ),
      );

      this.logger.log(`Configured webhook for account ${accountId}`);
    } catch (error: any) {
      this.logger.error(`Failed to configure webhook: ${error.message}`);
      throw error;
    }
  }

  private buildHeaders(apiToken: string): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'api_access_token': apiToken,
    };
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
          attachments: content.mediaUrl ? [
            {
              file_type: content.type,
              file_url: content.mediaUrl,
              file_name: content.filename,
            },
          ] : undefined,
        };

      case 'location':
        return {
          text: `Location: ${content.location?.address || `${content.location?.latitude}, ${content.location?.longitude}`}`,
          attributes: {
            location: content.location,
          },
        };

      case 'template':
        return {
          text: `[Template: ${content.template?.name}]`,
          attributes: {
            template: content.template,
          },
        };

      default:
        return { text: '' };
    }
  }
}
