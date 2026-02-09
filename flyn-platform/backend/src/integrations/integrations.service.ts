import { BadRequestException, Injectable, NotFoundException, NotImplementedException } from '@nestjs/common';
import { ChatwootService } from '../chatwoot/chatwoot.service';
import { TenantsService, Tenant } from '../tenants/tenants.service';

export type IntegrationKey = 'whatsapp' | 'facebook' | 'api';

@Injectable()
export class IntegrationsService {
  constructor(
    private readonly tenantsService: TenantsService,
    private readonly chatwootService: ChatwootService,
  ) {}

  async getStatus(tenantId: string): Promise<NonNullable<Tenant['integrations']>> {
    const tenant = await this.tenantsService.getTenant(tenantId);
    return (
      tenant.integrations || {
        whatsapp: null,
        facebook: null,
        api: null,
      }
    );
  }

  private ensureUrl(url: string) {
    try {
      // eslint-disable-next-line no-new
      new URL(url);
    } catch {
      throw new BadRequestException('Invalid callbackUrl');
    }
  }

  async connectApiConnector(params: {
    tenantId: string;
    key: IntegrationKey;
    name: string;
    callbackUrl: string;
  }): Promise<{ inboxId: string }>{
    const { tenantId, key, name, callbackUrl } = params;
    if (!tenantId) throw new BadRequestException('tenantId is required');
    if (!name?.trim()) throw new BadRequestException('name is required');
    if (!callbackUrl?.trim()) throw new BadRequestException('callbackUrl is required');

    this.ensureUrl(callbackUrl.trim());

    const tenant = await this.tenantsService.getTenant(tenantId);
    if (!tenant?.chatwoot) {
      throw new NotFoundException('Chatwoot not provisioned for this tenant');
    }

    const payload = {
      name: name.trim(),
      channel: {
        type: 'Channel::Api',
        webhook_url: callbackUrl.trim(),
      },
    };

    const resp = await this.chatwootService.proxyPost('inboxes', payload, {
      baseUrl: tenant.chatwoot.baseUrl,
      accountId: tenant.chatwoot.accountId,
      apiToken: tenant.chatwoot.apiToken,
    });

    const inboxId = (resp?.id ?? resp?.inbox?.id ?? '').toString();
    if (!inboxId) throw new BadRequestException('Failed to create inbox in Chatwoot');

    const now = Date.now();
    const patch: Tenant['integrations'] = tenant.integrations || {};
    patch[key] = {
      type: 'api_connector',
      status: 'connected',
      name: name.trim(),
      inboxId,
      callbackUrl: callbackUrl.trim(),
      createdAt: (patch[key] as any)?.createdAt || now,
      updatedAt: now,
    } as any;

    await this.tenantsService.updateTenant(tenantId, { integrations: patch } as any);

    return { inboxId };
  }

  async connectNative(params: { tenantId: string; key: Exclude<IntegrationKey, 'api'> }) {
    throw new NotImplementedException('Native Chatwoot channel connection is not implemented yet');
  }

  async disconnect(params: { tenantId: string; key: IntegrationKey }): Promise<{ ok: true }> {
    const tenant = await this.tenantsService.getTenant(params.tenantId);
    const existing = tenant.integrations || {};
    if (!existing[params.key]) {
      return { ok: true };
    }

    existing[params.key] = {
      ...(existing[params.key] as any),
      status: 'disconnected',
      updatedAt: Date.now(),
    };

    await this.tenantsService.updateTenant(params.tenantId, { integrations: existing } as any);
    return { ok: true };
  }
}
