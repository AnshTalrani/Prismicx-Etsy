import type {
  Channel,
  Conversation,
  Message,
  QuickReply,
  ChatwootConversationResponse,
} from '@/types/inbox';
import { API_BASE_URL } from '@/lib/api';

class ApiClient {
  private baseUrl = `${API_BASE_URL}/chatwoot`;
  private cachedTenantId: string | null | undefined;

  private async resolveTenantId(): Promise<string | null> {
    if (typeof window === 'undefined') return null;
    if (this.cachedTenantId !== undefined) return this.cachedTenantId;
    try {
      const lsId = localStorage.getItem('tenantId');
      if (lsId) {
        // If it looks like a Firestore ID (length ~20), use it
        if (lsId.length >= 15 && !lsId.includes(' ')) {
          this.cachedTenantId = lsId;
          return lsId;
        }
      }

      // If no valid ID in localStorage, fetch from backend
      const resp = await fetch(`${API_BASE_URL}/tenants`);
      if (resp.ok) {
        const list = await resp.json();
        if (Array.isArray(list) && list.length > 0) {
          // Find 'testing whatsapp inbox' specifically if it exists, otherwise pick first
          const target = list.find((t: any) => 
            t.name?.toLowerCase().includes('testing whatsapp inbox') || 
            t.id === '0qf9jPKHsbovXIMDL0Q3'
          ) || list[0];

          if (target && target.id) {
            localStorage.setItem('tenantId', target.id);
            this.cachedTenantId = target.id;
            return target.id;
          }
        }
      }
    } catch (err) {
      console.error('Failed to resolve tenantId:', err);
    }
    this.cachedTenantId = null;
    return null;
  }

  async get<T>(path: string): Promise<T> {
    const tenantId = await this.resolveTenantId();
    const response = await fetch(`${this.baseUrl}/${path}`, {
      headers: {
        ...(tenantId ? { 'x-tenant-id': tenantId } : {}),
      },
    });
    if (!response.ok) {
      let details = response.statusText;
      try {
        const text = await response.text();
        if (text) {
          try {
            const json = JSON.parse(text) as any;
            details = json?.message || json?.error || text;
          } catch {
            details = text;
          }
        }
      } catch {}
      throw new Error(`API call failed: ${details}`);
    }
    return response.json();
  }

  async post<T>(path: string, data: any): Promise<T> {
    const tenantId = await this.resolveTenantId();
    const response = await fetch(`${this.baseUrl}/${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(tenantId ? { 'x-tenant-id': tenantId } : {}),
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      let details = response.statusText;
      try {
        const text = await response.text();
        if (text) {
          try {
            const json = JSON.parse(text) as any;
            details = json?.message || json?.error || text;
          } catch {
            details = text;
          }
        }
      } catch {}
      throw new Error(`API call failed: ${details}`);
    }
    return response.json();
  }
}

class ChatwootDataMapper {
  static mapConversation(cwConversation: ChatwootConversationResponse): Conversation {
    const mappedMessages = (cwConversation.messages || []).map(this.mapMessage);

    return {
      id: cwConversation.id.toString(),
      inboxId: cwConversation.inbox_id.toString(),
      contact: {
        id: cwConversation.contact.id.toString(),
        name: cwConversation.meta.sender.name,
        email: cwConversation.meta.sender.email,
        phone: cwConversation.meta.sender.phone_number,
        avatar: cwConversation.meta.sender.thumbnail,
      },
      messages: mappedMessages,
      status: cwConversation.status as any,
      channel: cwConversation.meta.channel as any,
      lastMessage: mappedMessages.length ? mappedMessages[mappedMessages.length - 1] : undefined,
      unreadCount: cwConversation.unread_count,
      createdAt: new Date(cwConversation.created_at * 1000),
      updatedAt: new Date(cwConversation.updated_at * 1000),
    };
  }

  static mapMessage(cwMessage: any): Message {
    const attachments = Array.isArray(cwMessage?.attachments)
      ? cwMessage.attachments.map((a: any) => ({
          id: a.id?.toString?.() || String(a.id || ''),
          fileType: a.file_type || a.fileType || 'unknown',
          url: a.data_url || a.url || a.file_url || '',
          fileName: a.file_name || a.filename,
        }))
      : undefined;

    const attrs = cwMessage?.content_attributes || cwMessage?.contentAttributes || {};

    const statusRaw =
      cwMessage?.status ||
      attrs?.status ||
      attrs?.message_status ||
      attrs?.delivery_status ||
      attrs?.deliveryStatus;

    const normalizedStatus =
      statusRaw === 'sent' || statusRaw === 'delivered' || statusRaw === 'read' || statusRaw === 'failed'
        ? statusRaw
        : undefined;

    const emailSubject =
      attrs?.email_subject ||
      attrs?.emailSubject ||
      attrs?.email?.subject ||
      attrs?.email?.Subject;

    const emailText =
      attrs?.email_text ||
      attrs?.emailText ||
      attrs?.email?.text ||
      attrs?.email?.body_text;

    const emailHtml =
      attrs?.email_html ||
      attrs?.emailHtml ||
      attrs?.email?.html ||
      attrs?.email?.body_html;

    const transcript = attrs?.transcript || attrs?.call_transcript || attrs?.callTranscript;

    const audioUrlFromAttachments = attachments?.find((a: any) =>
      String(a.fileType || '').toLowerCase().includes('audio'),
    )?.url;

    return {
      id: cwMessage.id.toString(),
      content: cwMessage.content,
      messageType: cwMessage.message_type === 0 ? 'incoming' : 'outgoing',
      createdAt: new Date(cwMessage.created_at * 1000),
      sender: {
        id: cwMessage.sender.id.toString(),
        name: cwMessage.sender.name,
        avatar: cwMessage.sender.thumbnail,
      },
      attachments,
      status: normalizedStatus,
      emailSubject: typeof emailSubject === 'string' ? emailSubject : undefined,
      emailText: typeof emailText === 'string' ? emailText : undefined,
      emailHtml: typeof emailHtml === 'string' ? emailHtml : undefined,
      audioUrl: typeof audioUrlFromAttachments === 'string' && audioUrlFromAttachments ? audioUrlFromAttachments : undefined,
      transcript: typeof transcript === 'string' ? transcript : undefined,
    };
  }
}

class ChatwootService {
  private apiClient = new ApiClient();

  private unwrapArray(input: any): any[] {
    if (Array.isArray(input)) return input;
    if (Array.isArray(input?.payload)) return input.payload;
    if (Array.isArray(input?.data)) return input.data;
    if (Array.isArray(input?.conversations)) return input.conversations;
    if (Array.isArray(input?.inboxes)) return input.inboxes;
    if (Array.isArray(input?.canned_responses)) return input.canned_responses;
    return [];
  }

  async getChannels(): Promise<Channel[]> {
    const raw = await this.apiClient.get<any>('inboxes');
    const inboxes = this.unwrapArray(raw);
    return inboxes.map((inbox) => ({
      id: inbox.id.toString(),
      name: inbox.name,
      type: inbox.channel_type.toLowerCase().replace('channel::', '') as any,
      status: 'active',
    }));
  }

  async getConversations(): Promise<Conversation[]> {
    const raw = await this.apiClient.get<any>('conversations');
    const conversations = this.unwrapArray(raw);
    return (conversations as ChatwootConversationResponse[]).map(ChatwootDataMapper.mapConversation);
  }

  async sendMessage(conversationId: string, content: string): Promise<Message> {
    const response = await this.apiClient.post<any>(`conversations/${conversationId}/messages`, { content });
    return ChatwootDataMapper.mapMessage(response);
  }

  async getQuickReplies(): Promise<QuickReply[]> {
    const raw = await this.apiClient.get<any>('canned_responses');
    const cannedResponses = this.unwrapArray(raw);
    return cannedResponses.map((res) => ({
      id: res.id.toString(),
      text: res.short_code,
    }));
  }

  async createInbox(input: { name: string; channelType: string }): Promise<any> {
    return this.apiClient.post<any>('inboxes', {
      name: input.name,
      channel: {
        type: input.channelType,
      },
    });
  }
}

export const chatwootService = new ChatwootService();
