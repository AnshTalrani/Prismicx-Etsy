import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { BaseConnector } from './base.connector';
import {
  ChannelConfig,
  ChannelCredentials,
  ChannelConnection,
  IncomingMessage,
  OutgoingMessage,
  ConnectionTestResult,
  ChannelSetupResult,
} from '../types/channel.types';

@Injectable()
export class EmailConnector implements BaseConnector {
  private readonly logger = new Logger(EmailConnector.name);

  async testConnection(config: ChannelConfig): Promise<ConnectionTestResult> {
    const { smtpHost, smtpPort, smtpUsername, smtpPassword } = config.credentials;
    if (!smtpHost || !smtpUsername || !smtpPassword) {
      return { success: false, error: 'Missing SMTP credentials (host, username, password)' };
    }
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort || 587,
        secure: smtpPort === 465,
        auth: { user: smtpUsername, pass: smtpPassword },
        connectionTimeout: 10000,
        socketTimeout: 10000,
      });
      await transporter.verify();
      return { success: true, details: { smtpHost, smtpUsername } };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }

  async setupChannel(_config: ChannelConfig, _webhookUrl: string): Promise<ChannelSetupResult> {
    // Email incoming is handled via IMAP polling — no external webhook to register
    return { success: true, channelId: `email_${Date.now()}` };
  }

  async cleanupChannel(_channel: ChannelConnection, _credentials: ChannelCredentials): Promise<void> {
    // Nothing to clean up
  }

  async parseIncomingMessage(payload: any): Promise<IncomingMessage> {
    // Email incoming is handled by EmailPollingService; this is a fallback
    return {
      id: String(payload.messageId || Date.now()),
      channelExternalId: payload.from || '',
      sender: { id: payload.from || '', email: payload.from },
      content: { type: 'text', text: payload.text || payload.subject || '' },
      timestamp: Date.now(),
    };
  }

  async verifyWebhook(_payload: any, _signature: string): Promise<boolean> {
    return true;
  }

  async sendMessage(
    channel: ChannelConnection,
    credentials: ChannelCredentials,
    message: OutgoingMessage & { subject?: string },
  ): Promise<void> {
    const { smtpHost, smtpPort, smtpUsername, smtpPassword } = credentials;
    if (!smtpHost || !smtpUsername || !smtpPassword) {
      throw new Error(`Missing SMTP credentials for email channel ${channel.id}`);
    }
    if (!message.recipientId) {
      throw new Error('No recipient email address provided for outbound email');
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort || 587,
      secure: smtpPort === 465,
      auth: { user: smtpUsername, pass: smtpPassword },
    });

    await transporter.sendMail({
      from: smtpUsername,
      to: message.recipientId,
      subject: message.subject || 'Re: Support',
      text: message.content.text || '',
    });

    this.logger.log(`[Email] Sent to ${message.recipientId} via ${smtpHost}`);
  }
}
