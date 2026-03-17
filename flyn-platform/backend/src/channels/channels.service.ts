import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { ChannelCredentialsService } from './services/channel-credentials.service';
import { ChatwootIntegrationService } from './services/chatwoot-integration.service';
import { WhatsAppConnector } from './connectors/whatsapp.connector';
import { TelegramConnector } from './connectors/telegram.connector';
import { SlackConnector } from './connectors/slack.connector';
import { GenericConnector } from './connectors/generic.connector';
import { ChannelType, ChannelConfig, ChannelStatus } from './types/channel.types';
import { FirebaseService } from '../firebase/firebase.service';

@Injectable()
export class ChannelsService {
  private readonly logger = new Logger(ChannelsService.name);
  private readonly collectionName = 'channels';

  constructor(
    private readonly firebase: FirebaseService,
    private readonly credentialsService: ChannelCredentialsService,
    private readonly chatwootService: ChatwootIntegrationService,
    private readonly whatsappConnector: WhatsAppConnector,
    private readonly telegramConnector: TelegramConnector,
    private readonly slackConnector: SlackConnector,
    private readonly genericConnector: GenericConnector,
  ) {}

  async connectChannel(
    tenantId: string,
    channelType: ChannelType,
    config: ChannelConfig,
  ): Promise<{ success: boolean; channelId: string; inboxId?: string; error?: string }> {
    try {
      this.logger.log(`Connecting ${channelType} channel for tenant ${tenantId}`);

      // Validate configuration
      this.validateConfig(channelType, config);

      // Store credentials securely
      await this.credentialsService.storeCredentials(tenantId, channelType, config.credentials);

      // Get appropriate connector
      const connector = this.getConnector(channelType);

      // Test connection before setting up
      const testResult = await connector.testConnection(config);
      if (!testResult.success) {
        throw new BadRequestException(`Connection test failed: ${testResult.error}`);
      }

      // Set up webhook URL (your backend endpoint)
      const webhookUrl = this.buildWebhookUrl(channelType);
      config.webhookUrl = webhookUrl;

      // Configure the channel with the external service
      const setupResult = await connector.setupChannel(config, webhookUrl);
      if (!setupResult.success) {
        throw new BadRequestException(`Channel setup failed: ${setupResult.error}`);
      }

      // Create or update Chatwoot inbox for this channel
      const chatwootConfig = await this.chatwootService.getOrCreateInbox(
        tenantId,
        channelType,
        config.name || `${channelType} Inbox`,
      );

      // Store channel configuration in Firestore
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

      this.logger.log(`Successfully connected ${channelType} channel ${channelId} for tenant ${tenantId}`);

      return {
        success: true,
        channelId,
        inboxId: chatwootConfig.inboxId,
      };
    } catch (error: any) {
      this.logger.error(`Failed to connect ${channelType} channel for tenant ${tenantId}: ${error.message}`);
      return {
        success: false,
        channelId: '',
        error: error.message,
      };
    }
  }

  async disconnectChannel(
    tenantId: string,
    channelId: string,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      this.logger.log(`Disconnecting channel ${channelId} for tenant ${tenantId}`);

      // Get channel configuration
      const channel = await this.getChannelConfig(tenantId, channelId);
      if (!channel) {
        throw new NotFoundException(`Channel ${channelId} not found`);
      }

      // Get credentials
      const credentials = await this.credentialsService.getCredentials(tenantId, channel.type);

      // Get connector and cleanup
      const connector = this.getConnector(channel.type);
      await connector.cleanupChannel(channel, credentials);

      // Remove credentials
      await this.credentialsService.deleteCredentials(tenantId, channel.type);

      // Update channel status in Firestore
      await this.updateChannelStatus(tenantId, channelId, ChannelStatus.DISCONNECTED);

      this.logger.log(`Successfully disconnected channel ${channelId}`);

      return { success: true };
    } catch (error: any) {
      this.logger.error(`Failed to disconnect channel ${channelId}: ${error.message}`);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  async getTenantChannels(tenantId: string): Promise<any[]> {
    const db = this.firebase.firestore();
    if (!db) {
      this.logger.warn('Firestore unavailable: returning empty channels list');
      return [];
    }

    try {
      const snap = await db
        .collection('tenants')
        .doc(tenantId)
        .collection(this.collectionName)
        .orderBy('createdAt', 'desc')
        .get();

      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
    } catch (err: any) {
      this.logger.warn(
        `Firestore error while listing channels for tenant ${tenantId}: ${err?.message || err}. Returning empty list.`,
      );
      return [];
    }
  }

  async handleIncomingWebhook(
    channelType: ChannelType,
    payload: any,
    signature?: string,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const connector = this.getConnector(channelType);

      // Verify webhook signature if provided
      if (signature && !await connector.verifyWebhook(payload, signature)) {
        throw new BadRequestException('Invalid webhook signature');
      }

      // Parse the incoming message
      const message = await connector.parseIncomingMessage(payload);

      // Route to appropriate tenant based on channel info
      const channel = await this.findChannelByExternalId(channelType, message.channelExternalId);
      if (!channel) {
        throw new NotFoundException(`Channel not found for external ID: ${message.channelExternalId}`);
      }

      // Post message to Chatwoot
      await this.chatwootService.createMessage(
        channel.chatwootAccountId,
        channel.chatwootInboxId,
        message,
      );

      return { success: true };
    } catch (error: any) {
      this.logger.error(`Webhook handling failed: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  async handleOutgoingMessage(
    tenantId: string,
    channelId: string,
    message: any,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const channel = await this.getChannelConfig(tenantId, channelId);
      if (!channel) {
        throw new NotFoundException(`Channel ${channelId} not found`);
      }

      const credentials = await this.credentialsService.getCredentials(tenantId, channel.type);
      const connector = this.getConnector(channel.type);

      await connector.sendMessage(channel, credentials, message);

      return { success: true };
    } catch (error: any) {
      this.logger.error(`Failed to send outgoing message: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  private getConnector(channelType: ChannelType) {
    switch (channelType) {
      case ChannelType.WHATSAPP:
        return this.whatsappConnector;
      case ChannelType.TELEGRAM:
        return this.telegramConnector;
      case ChannelType.SLACK:
        return this.slackConnector;
      default:
        // All other channel types currently use the generic connector so "Connect" works end-to-end.
        return this.genericConnector;
    }
  }

  private validateConfig(channelType: ChannelType, config: ChannelConfig): void {
    const required = this.getRequiredFields(channelType);
    const missing = required.filter(field => !config.credentials[field]);
    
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
      default:
        return [];
    }
  }

  private buildWebhookUrl(channelType: ChannelType): string {
    const baseUrl = process.env.PUBLIC_BACKEND_URL || 'https://your-backend.com';
    return `${baseUrl}/api/channels/webhook/${channelType}`;
  }

  private generateChannelId(): string {
    return `ch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async storeChannelConfig(tenantId: string, config: any): Promise<string> {
    const db = this.firebase.firestore();
    if (!db) {
      this.logger.warn('Firestore unavailable: channel config not persisted');
      return config.id;
    }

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

  async handleChatwootWebhook(payload: any): Promise<{ success: boolean; error?: string }> {
    try {
      const outgoingMessage = this.chatwootService.parseOutgoingWebhook(payload);
      if (!outgoingMessage) {
        return { success: true }; // Not an outgoing message we care about
      }

      // Extract metadata to find the original channel
      // Chatwoot usually sends inbox_id in the payload
      const inboxId = String(payload.inbox?.id || payload.message?.inbox_id);
      if (!inboxId) {
        throw new BadRequestException('Inbox ID missing from Chatwoot webhook');
      }

      // Find the channel configuration for this inbox
      const channel = await this.findChannelByInboxId(inboxId);
      if (!channel) {
        throw new NotFoundException(`Channel not found for Chatwoot inbox: ${inboxId}`);
      }

      // Get credentials for this channel
      const credentials = await this.credentialsService.getCredentials(channel.tenantId, channel.type);
      
      // Send the message using the appropriate connector
      const connector = this.getConnector(channel.type);
      await connector.sendMessage(channel, credentials, outgoingMessage);

      return { success: true };
    } catch (error: any) {
      this.logger.error(`Failed to handle Chatwoot webhook: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  private async findChannelByInboxId(inboxId: string): Promise<any | null> {
    const db = this.firebase.firestore();
    if (!db) return null;

    const tenantsSnap = await db.collection('tenants').get();
    for (const tenantDoc of tenantsSnap.docs) {
      const channelsSnap = await tenantDoc.ref
        .collection(this.collectionName)
        .where('chatwootInboxId', '==', inboxId)
        .limit(1)
        .get();
      if (!channelsSnap.empty) {
        const ch = channelsSnap.docs[0];
        return { id: ch.id, ...(ch.data() as any) };
      }
    }
    return null;
  }

  private async findChannelByExternalId(channelType: ChannelType, externalId: string): Promise<any | null> {
    const db = this.firebase.firestore();
    if (!db) return null;

    // Scan across tenants is not ideal, but keeps webhook routing working without a global index.
    // Recommended: add a dedicated index collection later if needed.
    const tenantsSnap = await db.collection('tenants').get();
    for (const tenantDoc of tenantsSnap.docs) {
      const channelsSnap = await tenantDoc.ref
        .collection(this.collectionName)
        .where('type', '==', channelType)
        .where('id', '==', externalId)
        .limit(1)
        .get();
      if (!channelsSnap.empty) {
        const ch = channelsSnap.docs[0];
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
}
