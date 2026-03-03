import { Body, Controller, Get, Headers, Post } from '@nestjs/common';
import { IntegrationsService, IntegrationKey } from './integrations.service';

@Controller('integrations')
export class IntegrationsController {
  constructor(private readonly integrationsService: IntegrationsService) {}

  private tenantIdFromHeader(tenantId?: string): string {
    return (tenantId || '').trim();
  }

  @Get('status')
  async status(@Headers('x-tenant-id') tenantId?: string) {
    return this.integrationsService.getStatus(this.tenantIdFromHeader(tenantId));
  }

  @Post('connect')
  async connect(
    @Body() body: { key: IntegrationKey; mode: 'api_connector' | 'native_chatwoot'; name: string; callbackUrl: string },
    @Headers('x-tenant-id') tenantId?: string,
  ) {
    const tid = this.tenantIdFromHeader(tenantId);
    if (body.mode === 'native_chatwoot') {
      return this.integrationsService.connectNative({ tenantId: tid, key: body.key as any });
    }

    return this.integrationsService.connectApiConnector({
      tenantId: tid,
      key: body.key,
      name: body.name,
      callbackUrl: body.callbackUrl,
    });
  }

  @Post('disconnect')
  async disconnect(
    @Body() body: { key: IntegrationKey },
    @Headers('x-tenant-id') tenantId?: string,
  ) {
    return this.integrationsService.disconnect({ tenantId: this.tenantIdFromHeader(tenantId), key: body.key });
  }
}
