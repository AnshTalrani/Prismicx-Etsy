import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ChannelsService } from '../channels.service';
import { ChannelCredentialsService } from './channel-credentials.service';
import { ChatwootIntegrationService } from './chatwoot-integration.service';
import { TenantsService } from '../../tenants/tenants.service';
import { ChannelCredentials, ChannelType } from '../types/channel.types';
import * as Imap from 'node-imap';
import { simpleParser } from 'mailparser';
import { Readable } from 'stream';

@Injectable()
export class EmailPollingService implements OnModuleInit {
  private readonly logger = new Logger(EmailPollingService.name);
  private isPolling = false;

  constructor(
    private readonly channelsService: ChannelsService,
    private readonly credentialsService: ChannelCredentialsService,
    private readonly chatwootIntegration: ChatwootIntegrationService,
    private readonly tenantsService: TenantsService,
  ) {}

  onModuleInit() {
    this.logger.log('Email Polling Service initialized');
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async handleCron() {
    if (this.isPolling) {
      this.logger.debug('Polling already in progress, skipping...');
      return;
    }

    this.isPolling = true;
    try {
      const tenants = await this.tenantsService.listTenants();
      if (!Array.isArray(tenants) || tenants.length === 0) {
        this.logger.debug('No tenants found for email polling');
        return;
      }
      this.logger.debug(`Polling email for ${tenants.length} tenants`);
      
      for (const tenant of tenants) {
        try {
          // Get all channels for this tenant
          const channels = await this.channelsService.getTenantChannels(tenant.id);
          const emailChannels = channels.filter(c => c.type === ChannelType.EMAIL && c.status === 'active');
          
          for (const channel of emailChannels) {
            this.logger.debug(`Polling email for tenant ${tenant.id}, channel ${channel.id}`);
            await this.pollTenantEmail(tenant.id, channel.id);
          }
        } catch (error) {
          this.logger.error(`Failed to poll tenant ${tenant.id}: ${error.message}`);
        }
      }
    } catch (error) {
      this.logger.error(`Error during email polling: ${error.message}`);
    } finally {
      this.isPolling = false;
    }
  }

  private async pollAllTenants() {
    // Deprecated in favor of handleCron logic
  }

  async pollTenantEmail(tenantId: string, channelId: string) {
    try {
      const credentials = await this.credentialsService.getCredentials(tenantId, ChannelType.EMAIL) as ChannelCredentials;
      if (!credentials || !credentials.imapHost) {
        this.logger.warn(`No IMAP credentials for tenant ${tenantId}`);
        return;
      }

      const imap = new Imap({
        user: credentials.imapUsername || credentials.username || credentials.auth?.user || '',
        password: credentials.imapPassword || credentials.password || credentials.auth?.pass || '',
        host: credentials.imapHost,
        port: credentials.imapPort || 993,
        tls: true,
        tlsOptions: { rejectUnauthorized: false }
      });

    return new Promise((resolve, reject) => {
      this.logger.debug(`Connecting to IMAP for tenant ${tenantId}...`);
      imap.once('ready', () => {
        this.logger.debug(`IMAP ready for tenant ${tenantId}, opening INBOX...`);
        imap.openBox('INBOX', false, (err, box) => {
          if (err) {
            this.logger.error(`Failed to open INBOX for tenant ${tenantId}: ${err.message}`);
            imap.end();
            return reject(err);
          }

          this.logger.debug(`INBOX opened for tenant ${tenantId}, searching for UNSEEN messages...`);
          // Look for UNSEEN messages
          imap.search(['UNSEEN'], (err, results) => {
            if (err) {
              this.logger.error(`Search error for tenant ${tenantId}: ${err.message}`);
              imap.end();
              return reject(err);
            }
            
            if (!results || !results.length) {
              this.logger.debug(`No UNSEEN messages found for tenant ${tenantId}`);
              imap.end();
              return resolve(true);
            }

            this.logger.debug(`Found ${results.length} UNSEEN messages for tenant ${tenantId}, fetching...`);
            const f = imap.fetch(results, {
              bodies: '',
              markSeen: true
            });

              f.on('message', (msg) => {
                msg.on('body', (stream) => {
                  // Convert ReadableStream to Readable to satisfy mailparser types
                  const readable = Readable.from(stream as any);
                  simpleParser(readable, async (err, parsed) => {
                    if (err) return;
                    
                    await this.chatwootIntegration.handleInboundMessage({
                      tenantId,
                      channelType: ChannelType.EMAIL,
                      sender: {
                        id: parsed.from?.value[0]?.address || 'unknown',
                        name: parsed.from?.value[0]?.name || parsed.from?.text || 'Unknown',
                      },
                      content: parsed.text || parsed.html || '',
                      metadata: {
                        subject: parsed.subject,
                        messageId: parsed.messageId,
                      }
                    });
                  });
                });
              });

              f.once('error', (err) => {
                this.logger.error(`Fetch error: ${err.message}`);
              });

              f.once('end', () => {
                imap.end();
              });
            });
          });
        });

        imap.once('error', (err) => {
          reject(err);
        });

        imap.once('end', () => {
          resolve(true);
        });

        imap.connect();
      });
    } catch (error) {
      this.logger.error(`Failed to poll email for tenant ${tenantId}: ${error.message}`);
    }
  }
}
