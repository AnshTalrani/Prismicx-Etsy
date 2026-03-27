/**
 * Agent Types
 * -----------
 * Data model for user-created AI voice agents.
 * Agents are stored in Firestore and synced with Vapi assistants.
 */

// ============================================================================
// CORE AGENT INTERFACE
// ============================================================================

export interface Agent {
  id: string;
  tenantId: string;

  // Identity
  name: string;
  description?: string;
  avatar?: string; // 2-char initials or image URL
  role?: string; // e.g. "Sales Agent", "Support Agent"

  // Voice / Vapi Configuration
  vapiAssistantId?: string; // Created by Vapi API
  firstMessage: string;
  systemPrompt?: string;

  // Model
  modelProvider: string; // 'openai' | 'anthropic' | 'groq' | 'deepinfra'
  modelName: string; // 'gpt-4o' | 'claude-3-opus' etc.
  temperature?: number; // 0..2
  maxTokens?: number;

  // Voice
  voiceProvider: string; // '11labs' | 'playht' | 'deepgram' | 'rime-ai'
  voiceId: string;

  // Behaviour
  endCallOnSilence?: boolean;
  silenceTimeoutSeconds?: number;
  maxDurationSeconds?: number;
  interruptionsEnabled?: boolean;

  // Knowledge & Tools
  knowledgeBaseIds?: string[]; // future: references to uploaded docs
  tools?: AgentTool[];

  // Custom Vapi fields (pass-through)
  customVapiConfig?: Record<string, unknown>;

  // Channels this agent is available on
  channels: AgentChannel[];

  // Skills / tags
  skills?: string[];

  // Status
  status: AgentStatus;

  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export type AgentStatus = 'active' | 'idle' | 'draft' | 'archived';
export type AgentChannel = 'Voice' | 'Web Chat' | 'SMS' | 'Email' | 'WhatsApp';

export interface AgentTool {
  type: 'function' | 'transferCall' | 'endCall';
  name: string;
  description?: string;
  parameters?: Record<string, unknown>;
}

// ============================================================================
// DTOs
// ============================================================================

export interface CreateAgentDto {
  name: string;
  description?: string;
  avatar?: string;
  role?: string;
  firstMessage: string;
  systemPrompt?: string;
  modelProvider?: string;
  modelName?: string;
  temperature?: number;
  maxTokens?: number;
  voiceProvider?: string;
  voiceId?: string;
  endCallOnSilence?: boolean;
  silenceTimeoutSeconds?: number;
  maxDurationSeconds?: number;
  interruptionsEnabled?: boolean;
  knowledgeBaseIds?: string[];
  tools?: AgentTool[];
  customVapiConfig?: Record<string, unknown>;
  channels?: AgentChannel[];
  skills?: string[];
  status?: AgentStatus;
}

export interface UpdateAgentDto extends Partial<CreateAgentDto> {}

export interface AgentListQuery {
  tenantId: string;
  status?: AgentStatus;
  limit?: number;
}
