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
        this.cachedTenantId = lsId;
        return lsId;
      }
      // auto-pick first tenant
      const resp = await fetch(`${API_BASE_URL}/tenants`);
      if (resp.ok) {
        const list = await resp.json();
        if (Array.isArray(list) && list.length > 0 && list[0].id) {
          localStorage.setItem('tenantId', list[0].id);
          this.cachedTenantId = list[0].id;
          return list[0].id;
        }
      }
    } catch {}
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
      messages: cwConversation.messages.map(this.mapMessage),
      status: cwConversation.status as any,
      channel: cwConversation.meta.channel as any,
      lastMessage: this.mapMessage(cwConversation.messages[cwConversation.messages.length - 1]),
      unreadCount: cwConversation.unread_count,
      createdAt: new Date(cwConversation.created_at * 1000),
      updatedAt: new Date(cwConversation.updated_at * 1000),
    };
  }

  static mapMessage(cwMessage: any): Message {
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
    };
  }
}

class ChatwootService {
  private apiClient = new ApiClient();

  async getChannels(): Promise<Channel[]> {
    const inboxes = await this.apiClient.get<any[]>('inboxes');
    return inboxes.map((inbox) => ({
      id: inbox.id.toString(),
      name: inbox.name,
      type: inbox.channel_type.toLowerCase().replace('channel::', '') as any,
      status: 'active',
    }));
  }

  async getConversations(): Promise<Conversation[]> {
    const conversations = await this.apiClient.get<ChatwootConversationResponse[]>('conversations');
    return conversations.map(ChatwootDataMapper.mapConversation);
  }

  async sendMessage(conversationId: string, content: string): Promise<Message> {
    const response = await this.apiClient.post<any>(`conversations/${conversationId}/messages`, { content });
    return ChatwootDataMapper.mapMessage(response);
  }

  async getQuickReplies(): Promise<QuickReply[]> {
    const cannedResponses = await this.apiClient.get<any[]>('canned_responses');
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
