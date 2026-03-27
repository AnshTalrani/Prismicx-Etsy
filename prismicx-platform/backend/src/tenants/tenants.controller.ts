import { BadRequestException, Body, Controller, Get, InternalServerErrorException, Logger, Param, Patch, Post, UnauthorizedException, UseGuards, UsePipes, ValidationPipe, Req } from '@nestjs/common';
import { TenantsService, Tenant } from './tenants.service';
import { FirebaseService } from '../firebase/firebase.service';
import { ChatwootService } from '../chatwoot/chatwoot.service';
import { FirebaseAuthGuard, AuthRequest } from '../billing/guards/firebase-auth.guard';

@Controller('tenants')
export class TenantsController {
  private readonly logger = new Logger(TenantsController.name);

  constructor(
    private readonly tenants: TenantsService,
    private readonly firebase: FirebaseService,
    private readonly chatwoot: ChatwootService,
  ) {}

  private tenantIdFromReq(req: AuthRequest): string {
    return ((req.firebaseUser?.['organization_id'] as string) ?? req.firebaseUser?.uid ?? '').toString();
  }

  @Get()
  @UseGuards(FirebaseAuthGuard)
  list(@Req() req: AuthRequest): Promise<Tenant[]> {
    // Return only the requesting user's own tenant — prevents cross-tenant data leakage
    const tenantId = this.tenantIdFromReq(req);
    return tenantId ? this.tenants.getTenant(tenantId).then((t) => [t]).catch(() => []) : Promise.resolve([]);
  }

  @Get('me')
  @UseGuards(FirebaseAuthGuard)
  me(@Req() req: AuthRequest): Promise<Tenant> {
    return this.tenants.getTenant(this.tenantIdFromReq(req));
  }

  @Patch('me')
  @UseGuards(FirebaseAuthGuard)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: false, transform: true }))
  patchMe(
    @Req() req: AuthRequest,
    @Body() body: Partial<Omit<Tenant, 'id' | 'createdAt'>>,
  ): Promise<Tenant> {
    return this.tenants.updateTenant(this.tenantIdFromReq(req), body);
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

  @Post('debug-chatwoot')
  async debugChatwoot(@Body() body: { name: string }) {
    try {
      const account = await this.chatwoot.createAccount(body.name);
      return { success: true, account };
    } catch (err) {
      return { success: false, error: (err as Error).message, stack: (err as Error).stack };
    }
  }

  @Post('provision')
  async provision(
    @Body() body: { idToken: string; name: string; domain?: string; role?: 'admin' | 'manager' | 'agent' },
  ): Promise<{ tenant: Tenant; claims: Record<string, any> }> {
    if (!body?.idToken) throw new BadRequestException('idToken is required');
    if (!body?.name) throw new BadRequestException('name is required');

    // Verify Firebase ID token and get UID
    let uid: string;
    try {
      const decoded = await this.firebase.verifyIdToken(body.idToken);
      uid = decoded.uid;
    } catch (err) {
      this.logger.warn('Invalid Firebase ID token provided to /tenants/provision');
      throw new UnauthorizedException('Invalid Firebase ID token');
    }

    // Create tenant and provision Chatwoot (handled in service)
    let tenant: Tenant;
    try {
      tenant = await this.tenants.createTenant({ name: body.name, domain: body.domain });
    } catch (err) {
      this.logger.error('Failed to create tenant during provisioning', err as Error);
      throw new InternalServerErrorException('Failed to create tenant');
    }

    // Set custom claims on the user
    const claims = {
      organization_id: tenant.id,
      role: body.role || 'admin',
    };
    try {
      await this.firebase.setCustomUserClaims(uid, claims);
    } catch (err) {
      this.logger.error('Failed to set custom user claims during provisioning', err as Error);
      throw new InternalServerErrorException('Failed to set user claims');
    }

    return { tenant, claims };
  }
}
