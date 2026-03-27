import { Controller, Post, Body, Query, Logger, BadRequestException } from '@nestjs/common';
import { ChatwootIntegrationService } from '../services/chatwoot-integration.service';
import { ChannelsService } from '../channels.service';
import { ChannelType } from '../types/channel.types';

@Controller('webhooks')
export class InboundWebhooksController {
  private readonly logger = new Logger(InboundWebhooksController.name);

  constructor(
    private readonly chatwootIntegration: ChatwootIntegrationService,
    private readonly channelsService: ChannelsService,
  ) {}

  private async getChatwootCfg(tenantId: string, channelType: ChannelType) {
    const channels = await this.channelsService.getTenantChannels(tenantId);
    const ch = channels.find((c) => c.type === channelType && c.status === 'active');
    return {
      chatwootAccountId: ch?.chatwootAccountId as string | undefined,
      chatwootInboxId: ch?.chatwootInboxId as string | undefined,
    };
  }

  /**
   * Twilio SMS Webhook
   * https://www.twilio.com/docs/messaging/guides/webhook-request
   */
  @Post('twilio/sms')
  async handleTwilioSms(
    @Body() body: any,
    @Query('tenantId') tenantId: string,
  ) {
    this.logger.log(`Received Twilio SMS webhook for tenant ${tenantId}`);
    
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }

    const { From, Body: content, MessageSid } = body;
    const chatwootCfg = await this.getChatwootCfg(tenantId, ChannelType.SMS);

    await this.chatwootIntegration.handleInboundMessage({
      tenantId,
      channelType: ChannelType.SMS,
      sender: {
        id: From,
        name: From,
        phone: From,
      },
      content: content || '',
      metadata: {
        provider: 'twilio',
        messageSid: MessageSid,
        ...chatwootCfg,
      },
    });

    return { success: true };
  }

  /**
   * WhatsApp (Meta) Webhook
   * https://developers.facebook.com/docs/whatsapp/cloud-api/guides/set-up-webhooks
   */
  @Post('whatsapp/meta')
  async handleWhatsAppMeta(
    @Body() body: any,
    @Query('tenantId') tenantId: string,
  ) {
    this.logger.log(`Received WhatsApp Meta webhook for tenant ${tenantId}`);
    
    if (!tenantId) {
      throw new BadRequestException('tenantId query parameter is required');
    }

    // Meta sends an array of entries and changes
    const entry = body.entry?.[0];
    const change = entry?.changes?.[0];
    const value = change?.value;
    const message = value?.messages?.[0];

    if (!message) {
      return { success: true }; // Might be a status update (delivered/read)
    }

    const contact = value?.contacts?.[0];
    const from = message.from;
    const name = contact?.profile?.name || from;

    let content = '';
    if (message.type === 'text') {
      content = message.text?.body;
    } else {
      content = `[Received ${message.type}]`;
    }

    const chatwootCfg = await this.getChatwootCfg(tenantId, ChannelType.WHATSAPP);

    await this.chatwootIntegration.handleInboundMessage({
      tenantId,
      channelType: ChannelType.WHATSAPP,
      sender: {
        id: from,
        name: name,
        phone: from,
      },
      content: content,
      metadata: {
        provider: 'meta',
        messageId: message.id,
        wabaId: value?.metadata?.display_phone_number,
        ...chatwootCfg,
      },
    });

    return { success: true };
  }
}
