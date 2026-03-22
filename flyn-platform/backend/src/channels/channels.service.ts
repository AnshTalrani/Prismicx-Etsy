import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { ChannelCredentialsService } from './services/channel-credentials.service';
import { ChatwootIntegrationService } from './services/chatwoot-integration.service';
import { ChatwootService } from '../chatwoot/chatwoot.service';
import { TenantsService } from '../tenants/tenants.service';
import { CrmService } from '../crm/crm.service';
import { WhatsAppConnector } from './connectors/whatsapp.connector';
import { TelegramConnector } from './connectors/telegram.connector';
import { SlackConnector } from './connectors/slack.connector';
import { EmailConnector } from './connectors/email.connector';
import { GenericConnector } from './connectors/generic.connector';
import { ChannelType, ChannelConfig, ChannelStatus, OutgoingMessage } from './types/channel.types';
import { FirebaseService } from '../firebase/firebase.service';

@Injectable()
export class ChannelsService {
  private readonly logger = new Logger(ChannelsService.name);
  private readonly collectionName = 'channels';

  constructor(
    private readonly firebase: FirebaseService,
    private readonly credentialsService: ChannelCredentialsService,
    private readonly chatwootIntegrationService: ChatwootIntegrationService,
    private readonly chatwootService: ChatwootService,
    private readonly tenantsService: TenantsService,
    private readonly crmService: CrmService,
    private readonly whatsappConnector: WhatsAppConnector,
    private readonly telegramConnector: TelegramConnector,
    private readonly slackConnector: SlackConnector,
    private readonly emailConnector: EmailConnector,
    private readonly genericConnector: GenericConnector,
  ) {}

  // ─── Connect / Disconnect ──────────────────────────────────────────────────

  async connectChannel(
    tenantId: string,
    channelType: ChannelType,
    config: ChannelConfig,
  ): Promise<{ success: boolean; channelId: string; inboxId?: string; error?: string }> {
    try {
      this.logger.log(`Connecting ${channelType} channel for tenant ${tenantId}`);

      this.validateConfig(channelType, config);

      await this.credentialsService.storeCredentials(tenantId, channelType, config.credentials);

      const connector = this.getConnector(channelType);

      const testResult = await connector.testConnection(config);
      if (!testResult.success) {
        throw new BadRequestException(`Connection test failed: ${testResult.error}`);
      }

      const webhookUrl = this.buildWebhookUrl(channelType, tenantId);
      config.webhookUrl = webhookUrl;

      const setupResult = await connector.setupChannel(config, webhookUrl);
      if (!setupResult.success) {
        throw new BadRequestException(`Channel setup failed: ${setupResult.error}`);
      }

      // Load tenant Chatwoot config
      const tenantDoc = await this.firebase.firestore().collection('tenants').doc(tenantId).get();
      const tenantData = tenantDoc.data() as any;

      let chatwootConfig: { accountId: string; inboxId: string };

      if (tenantData?.chatwoot?.accountId && tenantData?.chatwoot?.apiToken) {
        const inbox = await this.chatwootService.createApiInbox(
          tenantData.chatwoot.accountId,
          tenantData.chatwoot.apiToken,
          config.name || `${channelType} Inbox`,
          process.env.CHATWOOT_BASE_URL,
        );
        chatwootConfig = { accountId: tenantData.chatwoot.accountId, inboxId: inbox.inboxId };

        // Register Chatwoot outgoing webhook (idempotent)
        const outgoingWebhookUrl = `${process.env.PUBLIC_BACKEND_URL || ''}/api/channels/webhook/chatwoot`;
        await this.chatwootIntegrationService.configureWebhook(
          tenantData.chatwoot.accountId,
          outgoingWebhookUrl,
          tenantData.chatwoot.apiToken,
          tenantData.chatwoot.baseUrl,
        );
      } else {
        const mock = await this.chatwootIntegrationService.getOrCreateInbox(tenantId, channelType, config.name || `${channelType} Inbox`);
        chatwootConfig = { accountId: mock.accountId, inboxId: mock.inboxId };
      }

      const channelId = await this.storeChannelConfig(tenantId, {
        id: setupResult.channelId || this.generateChannelId(),
        type: channelType,
        name: config.name || `${channelType} Channel`,
        status: ChannelStatus.ACTIVE,
        tenantId,
        chatwootAccountId: chatwootConfig.accountId,
        chatwootInboxId: chatwootConfig.inboxId,
        webhookUrl,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      this.logger.log(`Connected ${channelType} channel ${channelId} for tenant ${tenantId}`);
      return { success: true, channelId, inboxId: chatwootConfig.inboxId };
    } catch (error: any) {
      this.logger.error(`Failed to connect ${channelType} for tenant ${tenantId}: ${error.message}`);
      return { success: false, channelId: '', error: error.message };
    }
  }

  async disconnectChannel(
    tenantId: string,
    channelId: string,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const channel = await this.getChannelConfig(tenantId, channelId);
      if (!channel) throw new NotFoundException(`Channel ${channelId} not found`);

      const credentials = await this.credentialsService.getCredentials(tenantId, channel.type);
      const connector = this.getConnector(channel.type);
      await connector.cleanupChannel(channel, credentials);
      await this.credentialsService.deleteCredentials(tenantId, channel.type);
      await this.updateChannelStatus(tenantId, channelId, ChannelStatus.DISCONNECTED);

      this.logger.log(`Disconnected channel ${channelId}`);
      return { success: true };
    } catch (error: any) {
      this.logger.error(`Failed to disconnect channel ${channelId}: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  async getTenantChannels(tenantId: string): Promise<any[]> {
    const db = this.firebase.firestore();
    if (!db) return [];
    try {
      const snap = await db
        .collection('tenants')
        .doc(tenantId)
        .collection(this.collectionName)
        .orderBy('createdAt', 'desc')
        .get();
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
    } catch (err: any) {
      this.logger.warn(`Error listing channels for tenant ${tenantId}: ${err.message}`);
      return [];
    }
  }

  // ─── Inbound: external channel → Chatwoot ─────────────────────────────────

  /**
   * Handle an inbound webhook from an external channel (WhatsApp, Telegram, Slack, etc.).
   * Finds the tenant + Chatwoot config, then routes to Chatwoot via ChatwootIntegrationService.
   */
  async handleIncomingWebhook(
    channelType: ChannelType,
    payload: any,
    signature?: string,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const connector = this.getConnector(channelType);

      if (signature && !await connector.verifyWebhook(payload, signature)) {
        throw new BadRequestException('Invalid webhook signature');
      }

      const message = await connector.parseIncomingMessage(payload);

      const channel = await this.findChannelByExternalId(channelType, message.channelExternalId);
      if (!channel) {
        this.logger.warn(`No channel found for ${channelType} external id ${message.channelExternalId}`);
        return { success: true }; // ack without error — may be a different tenant's event
      }

      // Load tenant Chatwoot config
      const tenantData = await this.getTenantData(channel.tenantId);
      const chatwootApiToken = tenantData?.chatwoot?.apiToken || '';
      const chatwootBaseUrl = tenantData?.chatwoot?.baseUrl;

      await this.chatwootIntegrationService.handleInboundMessage({
        tenantId: channel.tenantId,
        channelType,
        sender: message.sender,
        content: message.content.text || '',
        metadata: {
          ...message.metadata,
          chatwootAccountId: channel.chatwootAccountId,
          chatwootInboxId: channel.chatwootInboxId,
          chatwootApiToken,
          chatwootBaseUrl,
        },
      });

      // Fire-and-forget CRM contact upsert
      this.upsertCrmContact(channel.tenantId, message.sender).catch(() => {});

      return { success: true };
    } catch (error: any) {
      this.logger.error(`Incoming webhook failed (${channelType}): ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  // ─── Outbound: Chatwoot → external channel ────────────────────────────────

  /**
   * Handle Chatwoot outgoing webhook.
   * When an agent sends a reply in Chatwoot, route it back to the original channel.
   */
  async handleChatwootWebhook(payload: any): Promise<{ success: boolean; error?: string }> {
    try {
      // Only handle outgoing agent messages
      if (payload.event !== 'message_created' || payload.message_type !== 'outgoing') {
        return { success: true };
      }

      const inboxId = String(
        payload.inbox?.id || payload.conversation?.inbox_id || '',
      );
      if (!inboxId) return { success: true };

      const channel = await this.findChannelByInboxId(inboxId);
      if (!channel) {
        this.logger.debug(`No channel for Chatwoot inbox ${inboxId} — ignoring`);
        return { success: true };
      }

      const credentials = await this.credentialsService.getCredentials(channel.tenantId, channel.type);

      // Build recipient identifier based on channel type
      const contact = payload.conversation?.contact_inbox?.contact || {};
      const sourceId = payload.conversation?.contact_inbox?.source_id || '';

      let recipientId: string;
      switch (channel.type) {
        case ChannelType.EMAIL:
          recipientId = contact.email || sourceId;
          break;
        case ChannelType.WHATSAPP:
        case ChannelType.SMS:
          recipientId = contact.phone_number || sourceId;
          break;
        case ChannelType.TELEGRAM:
        case ChannelType.SLACK:
        default:
          recipientId = sourceId || String(contact.id || '');
      }

      if (!recipientId) {
        this.logger.warn(`No recipient for outbound ${channel.type} (inbox ${inboxId})`);
        return { success: true };
      }

      // Build outgoing message
      const originalSubject =
        payload.conversation?.additional_attributes?.mail_subject || '';
      const subject = originalSubject ? `Re: ${originalSubject}` : 'Reply';

      const outgoing: OutgoingMessage & { subject?: string } = {
        id: String(payload.id),
        recipientId,
        content: { type: 'text', text: payload.content || '' },
        subject,
      };

      const connector = this.getConnector(channel.type);
      await connector.sendMessage(channel, credentials, outgoing);

      this.logger.log(
        `[Outbound] ${channel.type} → ${recipientId} for tenant ${channel.tenantId}`,
      );
      return { success: true };
    } catch (error: any) {
      this.logger.error(`handleChatwootWebhook failed: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send a message to a specific channel — for use by Agents / Visual Builder.
   */
  async sendChannelMessage(
    tenantId: string,
    channelId: string,
    recipientId: string,
    content: string,
    options?: { subject?: string },
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const channel = await this.getChannelConfig(tenantId, channelId);
      if (!channel) throw new NotFoundException(`Channel ${channelId} not found`);

      const credentials = await this.credentialsService.getCredentials(tenantId, channel.type);
      const connector = this.getConnector(channel.type);

      const outgoing: OutgoingMessage & { subject?: string } = {
        id: `agent_${Date.now()}`,
        recipientId,
        content: { type: 'text', text: content },
        subject: options?.subject,
      };

      await connector.sendMessage(channel, credentials, outgoing);
      this.logger.log(`[Agent] Sent ${channel.type} to ${recipientId} for tenant ${tenantId}`);
      return { success: true };
    } catch (error: any) {
      this.logger.error(`sendChannelMessage failed: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  getConnector(channelType: ChannelType) {
    switch (channelType) {
      case ChannelType.EMAIL:
        return this.emailConnector;
      case ChannelType.WHATSAPP:
        return this.whatsappConnector;
      case ChannelType.TELEGRAM:
        return this.telegramConnector;
      case ChannelType.SLACK:
      case ChannelType.SLACK_CONNECT:
        return this.slackConnector;
      default:
        return this.genericConnector;
    }
  }

  private validateConfig(channelType: ChannelType, config: ChannelConfig): void {
    const required = this.getRequiredFields(channelType);
    const missing = required.filter((f) => !config.credentials[f]);
    if (missing.length > 0) {
      throw new BadRequestException(`Missing required fields: ${missing.join(', ')}`);
    }
  }

  private getRequiredFields(channelType: ChannelType): string[] {
    switch (channelType) {
      case ChannelType.WHATSAPP:
        return ['accessToken', 'phoneNumberId', 'wabaId'];
      case ChannelType.TELEGRAM:
        return ['telegramBotToken'];
      case ChannelType.SLACK:
        return ['slackBotToken', 'signingSecret'];
      case ChannelType.EMAIL:
        return ['smtpHost', 'smtpUsername', 'smtpPassword'];
      default:
        return [];
    }
  }

  private buildWebhookUrl(channelType: ChannelType, tenantId?: string): string {
    const base = process.env.PUBLIC_BACKEND_URL || 'https://your-backend.com';
    const tenantParam = tenantId ? `?tenantId=${tenantId}` : '';
    return `${base}/api/channels/webhook/${channelType}${tenantParam}`;
  }

  private generateChannelId(): string {
    return `generic_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
  }

  private async storeChannelConfig(tenantId: string, config: any): Promise<string> {
    const db = this.firebase.firestore();
    if (!db) return config.id;
    const id = String(config.id);
    await db
      .collection('tenants')
      .doc(tenantId)
      .collection(this.collectionName)
      .doc(id)
      .set(config, { merge: true });
    return id;
  }

  private async getChannelConfig(tenantId: string, channelId: string): Promise<any | null> {
    const db = this.firebase.firestore();
    if (!db) return null;
    const doc = await db
      .collection('tenants')
      .doc(tenantId)
      .collection(this.collectionName)
      .doc(channelId)
      .get();
    if (!doc.exists) return null;
    return { id: doc.id, ...(doc.data() as any) };
  }

  async findChannelByInboxId(inboxId: string): Promise<any | null> {
    const db = this.firebase.firestore();
    if (!db) return null;
    const tenantsSnap = await db.collection('tenants').get();
    for (const tenantDoc of tenantsSnap.docs) {
      const snap = await tenantDoc.ref
        .collection(this.collectionName)
        .where('chatwootInboxId', '==', inboxId)
        .limit(1)
        .get();
      if (!snap.empty) {
        const ch = snap.docs[0];
        return { id: ch.id, ...(ch.data() as any) };
      }
      // Also try numeric comparison
      const snapNum = await tenantDoc.ref
        .collection(this.collectionName)
        .where('chatwootInboxId', '==', Number(inboxId))
        .limit(1)
        .get();
      if (!snapNum.empty) {
        const ch = snapNum.docs[0];
        return { id: ch.id, ...(ch.data() as any) };
      }
    }
    return null;
  }

  private async findChannelByExternalId(channelType: ChannelType, externalId: string): Promise<any | null> {
    const db = this.firebase.firestore();
    if (!db) return null;
    const tenantsSnap = await db.collection('tenants').get();
    for (const tenantDoc of tenantsSnap.docs) {
      const snap = await tenantDoc.ref
        .collection(this.collectionName)
        .where('type', '==', channelType)
        .where('id', '==', externalId)
        .limit(1)
        .get();
      if (!snap.empty) {
        const ch = snap.docs[0];
        return { id: ch.id, ...(ch.data() as any) };
      }
    }
    return null;
  }

  private async updateChannelStatus(tenantId: string, channelId: string, status: ChannelStatus): Promise<void> {
    const db = this.firebase.firestore();
    if (!db) return;
    await db
      .collection('tenants')
      .doc(tenantId)
      .collection(this.collectionName)
      .doc(channelId)
      .set({ status, updatedAt: Date.now() }, { merge: true });
  }

  private async getTenantData(tenantId: string): Promise<any> {
    try {
      return await this.tenantsService.getTenant(tenantId);
    } catch {
      return null;
    }
  }

  /** Fire-and-forget: upsert sender as a CRM contact */
  private async upsertCrmContact(
    _tenantId: string,
    sender: { id: string; name?: string; email?: string; phone?: string },
  ): Promise<void> {
    try {
      if (!sender.email && !sender.phone) return;
      await this.crmService.createContact({
        name: sender.name || sender.email || sender.phone || sender.id,
        email: sender.email || '',
        phone: sender.phone,
        source: 'channel_message',
      });
    } catch {
      // CRM sync is best-effort — never block the message pipeline
    }
  }
}
