// Chatwoot API Service
// This service will be used to connect to Chatwoot backend
// For now, it provides mock data for frontend development

import type {
  Channel,
  Conversation,
  Contact,
  Message,
  QuickReply,
  ChatwootConfig,
} from '@/types/inbox';

// Mock data for development
const mockChannels: Channel[] = [
  { id: '1', name: 'WhatsApp', type: 'whatsapp', status: 'active' },
  { id: '2', name: 'Email', type: 'email', status: 'active' },
  { id: '3', name: 'Facebook', type: 'facebook', status: 'pending' },
  { id: '4', name: 'SMS', type: 'sms', status: 'active' },
  { id: '5', name: 'Website Chat', type: 'web', status: 'closed' },
];

const mockContacts: Contact[] = [
  {
    id: '1',
    name: 'Emma Davis',
    email: 'emma@example.com',
    phone: '+1 234 587.890',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face',
    tags: ['Marketing', 'Client', 'High Priority'],
  },
  {
    id: '2',
    name: 'Ronald Patel',
    email: 'ronald@example.com',
    phone: '+1 345 678.901',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    tags: ['Sales', 'VIP'],
  },
  {
    id: '3',
    name: 'Lisa Wong',
    email: 'lisa@example.com',
    phone: '+1 456 789.012',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    tags: ['Support'],
  },
  {
    id: '4',
    name: 'John Smith',
    email: 'john@example.com',
    phone: '+1 567 890.123',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    tags: ['Enterprise'],
  },
  {
    id: '5',
    name: 'Anna Kim',
    email: 'anna@example.com',
    phone: '+1 678 901.234',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
    tags: ['Partner'],
  },
];

const mockConversations: Conversation[] = [
  {
    id: '1',
    inboxId: '1',
    contact: mockContacts[0],
    status: 'open',
    channel: 'whatsapp',
    unreadCount: 2,
    createdAt: new Date(),
    updatedAt: new Date(),
    messages: [
      {
        id: '1',
        content: "Hi Emma! I'll send you the latest campaign report shortly.",
        messageType: 'outgoing',
        createdAt: new Date(Date.now() - 300000),
        status: 'delivered',
      },
      {
        id: '2',
        content: 'Great, thank you!',
        messageType: 'incoming',
        createdAt: new Date(Date.now() - 240000),
        sender: mockContacts[0],
      },
      {
        id: '3',
        content: "I'm putting together ideas for the next campaign.",
        messageType: 'outgoing',
        createdAt: new Date(Date.now() - 180000),
        status: 'delivered',
      },
      {
        id: '4',
        content: 'Sounds good!',
        messageType: 'incoming',
        createdAt: new Date(Date.now() - 120000),
        sender: mockContacts[0],
      },
    ],
    lastMessage: {
      id: '4',
      content: 'Sounds good!',
      messageType: 'incoming',
      createdAt: new Date(Date.now() - 120000),
      sender: mockContacts[0],
    },
  },
  {
    id: '2',
    inboxId: '1',
    contact: mockContacts[1],
    status: 'pending',
    channel: 'email',
    unreadCount: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    messages: [
      {
        id: '5',
        content: "I'll review it today.",
        messageType: 'incoming',
        createdAt: new Date(Date.now() - 60000),
        sender: mockContacts[1],
      },
    ],
    lastMessage: {
      id: '5',
      content: "I'll review it today.",
      messageType: 'incoming',
      createdAt: new Date(Date.now() - 60000),
      sender: mockContacts[1],
    },
  },
  {
    id: '3',
    inboxId: '1',
    contact: mockContacts[2],
    status: 'open',
    channel: 'sms',
    unreadCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    messages: [
      {
        id: '6',
        content: 'Thanks for the update.',
        messageType: 'incoming',
        createdAt: new Date(Date.now() - 30000),
        sender: mockContacts[2],
      },
    ],
    lastMessage: {
      id: '6',
      content: 'Thanks for the update.',
      messageType: 'incoming',
      createdAt: new Date(Date.now() - 30000),
      sender: mockContacts[2],
    },
  },
  {
    id: '4',
    inboxId: '1',
    contact: mockContacts[3],
    status: 'resolved',
    channel: 'web',
    unreadCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    messages: [
      {
        id: '7',
        content: 'Excellent, thank you!',
        messageType: 'incoming',
        createdAt: new Date(Date.now() - 10000),
        sender: mockContacts[3],
      },
    ],
    lastMessage: {
      id: '7',
      content: 'Excellent, thank you!',
      messageType: 'incoming',
      createdAt: new Date(Date.now() - 10000),
      sender: mockContacts[3],
    },
  },
  {
    id: '5',
    inboxId: '1',
    contact: mockContacts[4],
    status: 'resolved',
    channel: 'facebook',
    unreadCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    messages: [
      {
        id: '8',
        content: 'See you next week!',
        messageType: 'incoming',
        createdAt: new Date(Date.now() - 5000),
        sender: mockContacts[4],
      },
    ],
    lastMessage: {
      id: '8',
      content: 'See you next week!',
      messageType: 'incoming',
      createdAt: new Date(Date.now() - 5000),
      sender: mockContacts[4],
    },
  },
];

const mockQuickReplies: QuickReply[] = [
  { id: '1', text: 'Will do!' },
  { id: '2', text: 'Looking forward to it.' },
  { id: '3', text: 'Let me know if you need help.' },
];

// Chatwoot API class (will be connected to real backend)
class ChatwootService {
  private config: ChatwootConfig | null = null;

  configure(config: ChatwootConfig) {
    this.config = config;
  }

  // For now, return mock data
  // These methods will be updated to call Chatwoot API when backend is connected
  
  async getChannels(): Promise<Channel[]> {
    // TODO: Replace with actual Chatwoot API call
    // GET /api/v1/accounts/{account_id}/inboxes
    return Promise.resolve(mockChannels);
  }

  async getConversations(inboxId?: string): Promise<Conversation[]> {
    // TODO: Replace with actual Chatwoot API call
    // GET /api/v1/accounts/{account_id}/conversations
    return Promise.resolve(mockConversations);
  }

  async getConversation(conversationId: string): Promise<Conversation | undefined> {
    // TODO: Replace with actual Chatwoot API call
    // GET /api/v1/accounts/{account_id}/conversations/{conversation_id}
    return Promise.resolve(mockConversations.find(c => c.id === conversationId));
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    // TODO: Replace with actual Chatwoot API call
    // GET /api/v1/accounts/{account_id}/conversations/{conversation_id}/messages
    const conversation = mockConversations.find(c => c.id === conversationId);
    return Promise.resolve(conversation?.messages || []);
  }

  async sendMessage(conversationId: string, content: string): Promise<Message> {
    // TODO: Replace with actual Chatwoot API call
    // POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/messages
    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      messageType: 'outgoing',
      createdAt: new Date(),
      status: 'sent',
    };
    
    const conversation = mockConversations.find(c => c.id === conversationId);
    if (conversation) {
      conversation.messages.push(newMessage);
      conversation.lastMessage = newMessage;
    }
    
    return Promise.resolve(newMessage);
  }

  async getQuickReplies(): Promise<QuickReply[]> {
    // TODO: Replace with actual Chatwoot canned responses
    // GET /api/v1/accounts/{account_id}/canned_responses
    return Promise.resolve(mockQuickReplies);
  }

  async updateConversationStatus(conversationId: string, status: string): Promise<void> {
    // TODO: Replace with actual Chatwoot API call
    // POST /api/v1/accounts/{account_id}/conversations/{conversation_id}/toggle_status
    const conversation = mockConversations.find(c => c.id === conversationId);
    if (conversation) {
      conversation.status = status as any;
    }
    return Promise.resolve();
  }
}

export const chatwootService = new ChatwootService();
