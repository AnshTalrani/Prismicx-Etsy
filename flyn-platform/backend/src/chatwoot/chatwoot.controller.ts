import { Controller, Get, Post, Body, Param, Headers } from '@nestjs/common';
import { ChatwootService } from './chatwoot.service';
import { TenantsService } from '../tenants/tenants.service';

@Controller('chatwoot')
export class ChatwootController {
  constructor(
    private readonly chatwootService: ChatwootService,
    private readonly tenantsService: TenantsService,
  ) {}

  private isChatwootNotConfigured(err: any): boolean {
    const msg = err?.message || err?.response?.message;
    return msg === 'Chatwoot API token not configured for this request';
  }

  private async cfgFromTenantHeader(tenantId?: string) {
    if (!tenantId) return undefined;
    const tenant = await this.tenantsService.getTenant(tenantId).catch(() => undefined);
    if (!tenant?.chatwoot) return undefined;
    const { baseUrl, accountId, apiToken } = tenant.chatwoot;
    return { baseUrl, accountId, apiToken };
  }

  @Get('inboxes')
  async getInboxes(@Headers('x-tenant-id') tenantId?: string) {
    const cfg = await this.cfgFromTenantHeader(tenantId);
    try {
      return await this.chatwootService.proxyGet('inboxes', cfg);
    } catch (err) {
      if (this.isChatwootNotConfigured(err)) return [];
      throw err;
    }
  }

  @Post('inboxes')
  async createInbox(@Body() data: any, @Headers('x-tenant-id') tenantId?: string) {
    const cfg = await this.cfgFromTenantHeader(tenantId);
    return this.chatwootService.proxyPost('inboxes', data, cfg);
  }

  @Get('conversations')
  async getConversations(@Headers('x-tenant-id') tenantId?: string) {
    const cfg = await this.cfgFromTenantHeader(tenantId);
    try {
      return await this.chatwootService.proxyGet('conversations', cfg);
    } catch (err) {
      if (this.isChatwootNotConfigured(err)) return [];
      throw err;
    }
  }

  @Post('conversations/:id/messages')
  async createMessage(@Param('id') id: string, @Body() data: any, @Headers('x-tenant-id') tenantId?: string) {
    const cfg = await this.cfgFromTenantHeader(tenantId);
    return this.chatwootService.proxyPost(`conversations/${id}/messages`, data, cfg);
  }

  @Get('canned_responses')
  async getCannedResponses(@Headers('x-tenant-id') tenantId?: string) {
    const cfg = await this.cfgFromTenantHeader(tenantId);
    try {
      return await this.chatwootService.proxyGet('canned_responses', cfg);
    } catch (err) {
      if (this.isChatwootNotConfigured(err)) return [];
      throw err;
    }
  }
}
