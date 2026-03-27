/**
 * Agent Service
 * -------------
 * CRUD operations for AI agents in Firestore with automatic Vapi assistant sync.
 * Every create/update synchronizes the agent config with a Vapi assistant.
 */

import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { FirebaseService } from '../firebase/firebase.service';
import { VapiService } from '../orchestrator/vapi/vapi.service';
import {
  Agent,
  CreateAgentDto,
  UpdateAgentDto,
  AgentStatus,
} from './agent.types';

@Injectable()
export class AgentService {
  private readonly logger = new Logger(AgentService.name);
  private readonly COLLECTION = 'agents';

  // In-memory fallback when Firestore is unavailable
  private readonly memoryStore = new Map<string, Agent>();

  constructor(
    private readonly firebase: FirebaseService,
    private readonly vapiService: VapiService,
  ) {}

  // ---------------------------------------------------------------------------
  // HELPERS
  // ---------------------------------------------------------------------------

  private collection() {
    const db = this.firebase.firestore();
    return db ? db.collection(this.COLLECTION) : undefined;
  }

  private get useFirestore(): boolean {
    return !!this.collection();
  }

  // ---------------------------------------------------------------------------
  // CREATE
  // ---------------------------------------------------------------------------

  async create(tenantId: string, dto: CreateAgentDto, createdBy = 'api'): Promise<Agent> {
    const id = uuidv4();
    const now = new Date();

    // 1. Create Vapi assistant
    let vapiAssistantId: string | undefined;
    try {
      const vapiResult = await this.vapiService.createAssistant({
        name: dto.name,
        firstMessage: dto.firstMessage,
        systemPrompt: dto.systemPrompt,
        modelProvider: dto.modelProvider || 'openai',
        modelName: dto.modelName || 'gpt-4o',
        voiceProvider: dto.voiceProvider || '11labs',
        voiceId: dto.voiceId || '21m00Tcm4TlvDq8ikWAM',
      });
      vapiAssistantId = vapiResult.assistantId as string;
      this.logger.log(`Vapi assistant created: ${vapiAssistantId}`);
    } catch (err) {
      this.logger.warn(`Vapi assistant creation failed, continuing without: ${(err as Error).message}`);
    }

    const agent: Agent = {
      id,
      tenantId,
      name: dto.name,
      description: dto.description,
      avatar: dto.avatar || dto.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
      role: dto.role || 'AI Voice Agent',
      vapiAssistantId,
      firstMessage: dto.firstMessage,
      systemPrompt: dto.systemPrompt,
      modelProvider: dto.modelProvider || 'openai',
      modelName: dto.modelName || 'gpt-4o',
      temperature: dto.temperature ?? 0.7,
      maxTokens: dto.maxTokens,
      voiceProvider: dto.voiceProvider || '11labs',
      voiceId: dto.voiceId || '21m00Tcm4TlvDq8ikWAM',
      endCallOnSilence: dto.endCallOnSilence ?? true,
      silenceTimeoutSeconds: dto.silenceTimeoutSeconds ?? 30,
      maxDurationSeconds: dto.maxDurationSeconds ?? 600,
      interruptionsEnabled: dto.interruptionsEnabled ?? true,
      knowledgeBaseIds: dto.knowledgeBaseIds || [],
      tools: dto.tools || [],
      customVapiConfig: dto.customVapiConfig || {},
      channels: dto.channels || ['Voice'],
      skills: dto.skills || [],
      status: dto.status || 'active',
      createdAt: now,
      updatedAt: now,
      createdBy,
    };

    // 2. Persist
    if (this.useFirestore) {
      try {
        await this.collection()!.doc(id).set(this.serialize(agent));
        this.logger.log(`Agent saved (Firestore): ${id}`);
        return agent;
      } catch (err) {
        this.logger.warn('Firestore save failed, using memory', err);
      }
    }

    this.memoryStore.set(id, agent);
    this.logger.log(`Agent saved (memory): ${id}`);
    return agent;
  }

  // ---------------------------------------------------------------------------
  // READ
  // ---------------------------------------------------------------------------

  async getById(agentId: string): Promise<Agent> {
    if (this.useFirestore) {
      try {
        const doc = await this.collection()!.doc(agentId).get();
        if (!doc.exists) throw new NotFoundException(`Agent ${agentId} not found`);
        return this.deserialize(doc.id, doc.data()!);
      } catch (err) {
        if (err instanceof NotFoundException) throw err;
        this.logger.warn('Firestore read failed, checking memory', err);
      }
    }
    const agent = this.memoryStore.get(agentId);
    if (!agent) throw new NotFoundException(`Agent ${agentId} not found`);
    return agent;
  }

  async listByTenant(tenantId: string, limit = 50): Promise<Agent[]> {
    if (this.useFirestore) {
      try {
        const snap = await this.collection()!
          .where('tenantId', '==', tenantId)
          .orderBy('createdAt', 'desc')
          .limit(limit)
          .get();
        return snap.docs.map(d => this.deserialize(d.id, d.data()));
      } catch (err) {
        this.logger.warn('Firestore query failed, checking memory', err);
      }
    }
    return Array.from(this.memoryStore.values())
      .filter(a => a.tenantId === tenantId)
      .slice(0, limit);
  }

  // ---------------------------------------------------------------------------
  // UPDATE
  // ---------------------------------------------------------------------------

  async update(agentId: string, dto: UpdateAgentDto): Promise<Agent> {
    const existing = await this.getById(agentId);

    const updated: Agent = {
      ...existing,
      ...dto,
      updatedAt: new Date(),
      // Preserve immutable fields
      id: existing.id,
      tenantId: existing.tenantId,
      createdAt: existing.createdAt,
      createdBy: existing.createdBy,
    };

    // Re-sync Vapi assistant if voice-related fields changed
    const voiceFieldsChanged =
      dto.name !== undefined ||
      dto.firstMessage !== undefined ||
      dto.systemPrompt !== undefined ||
      dto.modelProvider !== undefined ||
      dto.modelName !== undefined ||
      dto.voiceProvider !== undefined ||
      dto.voiceId !== undefined;

    if (voiceFieldsChanged && existing.vapiAssistantId) {
      try {
        // Vapi SDK doesn't expose update, so we create a new one to replace
        // In production, use the Vapi REST API for PATCH /assistants/:id
        const vapiResult = await this.vapiService.createAssistant({
          name: updated.name,
          firstMessage: updated.firstMessage,
          systemPrompt: updated.systemPrompt,
          modelProvider: updated.modelProvider,
          modelName: updated.modelName,
          voiceProvider: updated.voiceProvider,
          voiceId: updated.voiceId,
        });
        updated.vapiAssistantId = vapiResult.assistantId as string;
        this.logger.log(`Vapi assistant re-synced: ${updated.vapiAssistantId}`);
      } catch (err) {
        this.logger.warn(`Vapi re-sync failed, keeping old ID: ${(err as Error).message}`);
      }
    }

    if (this.useFirestore) {
      try {
        await this.collection()!.doc(agentId).set(this.serialize(updated), { merge: true });
        this.logger.log(`Agent updated (Firestore): ${agentId}`);
        return updated;
      } catch (err) {
        this.logger.warn('Firestore update failed, using memory', err);
      }
    }

    this.memoryStore.set(agentId, updated);
    return updated;
  }

  // ---------------------------------------------------------------------------
  // DELETE
  // ---------------------------------------------------------------------------

  async delete(agentId: string): Promise<boolean> {
    // We don't delete the Vapi assistant to avoid orphaning active calls
    if (this.useFirestore) {
      try {
        await this.collection()!.doc(agentId).delete();
        this.logger.log(`Agent deleted (Firestore): ${agentId}`);
        return true;
      } catch (err) {
        this.logger.warn('Firestore delete failed, trying memory', err);
      }
    }
    return this.memoryStore.delete(agentId);
  }

  // ---------------------------------------------------------------------------
  // SERIALIZATION
  // ---------------------------------------------------------------------------

  private serialize(agent: Agent): Record<string, unknown> {
    return {
      ...agent,
      createdAt: agent.createdAt instanceof Date ? agent.createdAt.toISOString() : agent.createdAt,
      updatedAt: agent.updatedAt instanceof Date ? agent.updatedAt.toISOString() : agent.updatedAt,
    };
  }

  private deserialize(id: string, data: Record<string, unknown>): Agent {
    return {
      ...(data as unknown as Agent),
      id,
      createdAt: data.createdAt ? new Date(data.createdAt as string) : new Date(),
      updatedAt: data.updatedAt ? new Date(data.updatedAt as string) : new Date(),
    };
  }
}
