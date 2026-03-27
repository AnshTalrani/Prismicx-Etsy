import { Controller, Get, Post, Patch, Delete, Body, Param, Headers } from '@nestjs/common';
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

    // Prefer environment base URL (e.g. private VPC IP) to avoid stale tenant-stored base URLs.
    const envBaseUrl = process.env.CHATWOOT_BASE_URL;
    return { baseUrl: envBaseUrl || baseUrl, accountId, apiToken };
  }

  @Get('inboxes')
  async getInboxes(@Headers('x-tenant-id') tenantId?: string) {
    const cfg = await this.cfgFromTenantHeader(tenantId);
    if (!cfg) return [];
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

  @Delete('inboxes/:id')
  async deleteInbox(@Param('id') id: string, @Headers('x-tenant-id') tenantId?: string) {
    const cfg = await this.cfgFromTenantHeader(tenantId);
    return this.chatwootService.proxyDelete(`inboxes/${id}`, cfg);
  }

  @Get('conversations')
  async getConversations(@Headers('x-tenant-id') tenantId?: string) {
    const cfg = await this.cfgFromTenantHeader(tenantId);
    if (!cfg) return [];
    try {
      return await this.chatwootService.proxyGet('conversations?status=open', cfg);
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
    if (!cfg) return [];
    try {
      return await this.chatwootService.proxyGet('canned_responses', cfg);
    } catch (err) {
      if (this.isChatwootNotConfigured(err)) return [];
      throw err;
    }
  }

  /** GET a single conversation with full message history */
  @Get('conversations/:id')
  async getConversation(@Param('id') id: string, @Headers('x-tenant-id') tenantId?: string) {
    const cfg = await this.cfgFromTenantHeader(tenantId);
    return this.chatwootService.proxyGet(`conversations/${id}`, cfg);
  }

  /** GET messages for a conversation */
  @Get('conversations/:id/messages')
  async getConversationMessages(@Param('id') id: string, @Headers('x-tenant-id') tenantId?: string) {
    const cfg = await this.cfgFromTenantHeader(tenantId);
    return this.chatwootService.proxyGet(`conversations/${id}/messages`, cfg);
  }

  /** PATCH conversation status (open | pending | resolved | snoozed) */
  @Patch('conversations/:id/status')
  async updateConversationStatus(
    @Param('id') id: string,
    @Body() body: { status: 'open' | 'pending' | 'resolved' | 'snoozed' },
    @Headers('x-tenant-id') tenantId?: string,
  ) {
    const cfg = await this.cfgFromTenantHeader(tenantId);
    return this.chatwootService.proxyPatch(`conversations/${id}`, { status: body.status }, cfg);
  }

  /** POST a new outbound conversation (compose to new contact) */
  @Post('conversations')
  async createConversation(@Body() data: any, @Headers('x-tenant-id') tenantId?: string) {
    const cfg = await this.cfgFromTenantHeader(tenantId);
    return this.chatwootService.proxyPost('conversations', data, cfg);
  }
}
