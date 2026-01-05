import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { TenantsService, Tenant } from './tenants.service';

@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenants: TenantsService) {}

  @Get()
  list(): Promise<Tenant[]> {
    return this.tenants.listTenants();
  }

  @Post()
  create(@Body() body: { name: string; domain?: string }): Promise<Tenant> {
    return this.tenants.createTenant({ name: body.name, domain: body.domain });
  }

  @Get(':id')
  get(@Param('id') id: string): Promise<Tenant> {
    return this.tenants.getTenant(id);
  }

  @Patch(':id')
  patch(
    @Param('id') id: string,
    @Body() body: Partial<Omit<Tenant, 'id' | 'createdAt'>>,
  ): Promise<Tenant> {
    return this.tenants.updateTenant(id, body);
  }

  @Post(':id/chatwoot-config')
  setChatwootConfig(
    @Param('id') id: string,
    @Body() body: { baseUrl: string; accountId: string; apiToken: string },
  ): Promise<Tenant> {
    return this.tenants.updateTenant(id, { chatwoot: { baseUrl: body.baseUrl, accountId: body.accountId, apiToken: body.apiToken } as any });
  }
}
