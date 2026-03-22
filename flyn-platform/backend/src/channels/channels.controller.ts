import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Headers,
  Query,
  HttpCode,
  HttpStatus,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { ChannelsService } from './channels.service';
import { ChannelType, ChannelConfig } from './types/channel.types';

@Controller('channels')
export class ChannelsController {
  private readonly logger = new Logger(ChannelsController.name);

  constructor(private readonly channelsService: ChannelsService) {}

  /**
   * Connect a new channel for a tenant
   */
  @Post('connect')
  @HttpCode(HttpStatus.CREATED)
  async connectChannel(
    @Body() body: {
      tenantId: string;
      channelType: ChannelType;
      config: ChannelConfig;
    },
  ) {
    const tenantId = (body?.tenantId || '').trim();
    if (!tenantId) {
      throw new BadRequestException('tenantId is required');
    }
    if (!body?.channelType) {
      throw new BadRequestException('channelType is required');
    }
    if (!body?.config) {
      throw new BadRequestException('config is required');
    }

    const result = await this.channelsService.connectChannel(
      tenantId,
      body.channelType,
      body.config,
    );

    if (!result.success) {
      throw new BadRequestException(result.error);
    }

    return {
      success: true,
      channelId: result.channelId,
      inboxId: result.inboxId,
    };
  }

  /**
   * Disconnect a channel
   */
  @Delete(':channelId')
  @HttpCode(HttpStatus.OK)
  async disconnectChannel(
    @Param('channelId') channelId: string,
    @Query('tenantId') tenantId: string,
  ) {
    const result = await this.channelsService.disconnectChannel(tenantId, channelId);

    if (!result.success) {
      throw new BadRequestException(result.error);
    }

    return { success: true };
  }

  /**
   * List all channels for a tenant
   */
  @Get('list')
  async listChannels(
    @Query('tenantId') tenantId: string,
  ) {
    const channels = await this.channelsService.getTenantChannels(tenantId);
    return { channels };
  }

  /**
   * Test channel connection without saving
   */
  @Post('test')
  @HttpCode(HttpStatus.OK)
  async testConnection(
    @Body() body: {
      channelType: ChannelType;
      config: ChannelConfig;
    },
  ) {
    // This would call a test method - implement in service if needed
    return {
      success: true,
      message: 'Test connection endpoint - implement in ChannelsService',
    };
  }

  /**
   * Webhook receiver for WhatsApp
   */
  @Post('webhook/whatsapp')
  async whatsappWebhook(
    @Body() payload: any,
    @Headers('x-hub-signature-256') signature: string,
  ) {
    this.logger.debug('Received WhatsApp webhook');

    const result = await this.channelsService.handleIncomingWebhook(
      ChannelType.WHATSAPP,
      payload,
      signature,
    );

    if (!result.success) {
      this.logger.error(`WhatsApp webhook failed: ${result.error}`);
    }

    // Return 200 to acknowledge receipt
    return { status: 'ok' };
  }

  /**
   * WhatsApp webhook verification (for Meta challenge)
   */
  @Get('webhook/whatsapp')
  async verifyWhatsAppWebhook(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') verifyToken: string,
    @Query('hub.challenge') challenge: string,
  ) {
    this.logger.debug('WhatsApp webhook verification request');

    // Verify the token matches what we generated
    // In production, you'd check this against stored credentials
    if (mode === 'subscribe' && verifyToken) {
      return challenge;
    }

    throw new BadRequestException('Verification failed');
  }

  /**
   * Webhook receiver for Telegram
   */
  @Post('webhook/telegram')
  async telegramWebhook(@Body() payload: any) {
    this.logger.debug('Received Telegram webhook');

    const result = await this.channelsService.handleIncomingWebhook(
      ChannelType.TELEGRAM,
      payload,
    );

    if (!result.success) {
      this.logger.error(`Telegram webhook failed: ${result.error}`);
    }

    return { status: 'ok' };
  }

  /**
   * Webhook receiver for Slack
   */
  @Post('webhook/slack')
  async slackWebhook(
    @Body() payload: any,
    @Headers('x-slack-signature') signature: string,
    @Headers('x-slack-request-timestamp') timestamp: string,
  ) {
    this.logger.debug('Received Slack webhook');

    // Handle Slack URL verification challenge
    if (payload.type === 'url_verification') {
      return { challenge: payload.challenge };
    }

    const result = await this.channelsService.handleIncomingWebhook(
      ChannelType.SLACK,
      payload,
      signature,
    );

    if (!result.success) {
      this.logger.error(`Slack webhook failed: ${result.error}`);
    }

    return { status: 'ok' };
  }

  /**
   * Webhook receiver from Chatwoot (for outgoing messages)
   */
  @Post('webhook/chatwoot')
  async chatwootWebhook(
    @Body() payload: any,
    @Headers('x-chatwoot-signature') signature: string,
  ) {
    this.logger.debug('Received Chatwoot webhook');

    const result = await this.channelsService.handleChatwootWebhook(payload);

    if (!result.success) {
      this.logger.error(`Chatwoot webhook failed: ${result.error}`);
    }

    return { status: 'ok' };
  }
}
