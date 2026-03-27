import { Body, Controller, Get, Put, Req, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { FirebaseAuthGuard, AuthRequest } from '../billing/guards/firebase-auth.guard';
import { BrandingService } from './branding.service';
import type { BrandingSettings } from './branding.types';

@Controller('branding')
@UseGuards(FirebaseAuthGuard)
export class BrandingController {
  constructor(private readonly brandingService: BrandingService) {}

  private tenantIdFromReq(req: AuthRequest): string {
    return ((req.firebaseUser?.['organization_id'] as string) ?? req.firebaseUser?.uid ?? '').toString();
  }

  @Get()
  async get(@Req() req: AuthRequest): Promise<BrandingSettings | null> {
    return this.brandingService.getBranding(this.tenantIdFromReq(req));
  }

  @Put()
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
  async put(@Req() req: AuthRequest, @Body() body: Partial<BrandingSettings>): Promise<BrandingSettings> {
    return this.brandingService.upsertBranding(this.tenantIdFromReq(req), body);
  }
}
