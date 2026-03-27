import { Body, Controller, Get, Post, UnauthorizedException } from '@nestjs/common';
import { AppService } from './app.service';
import { FirebaseService } from './firebase/firebase.service';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly firebase: FirebaseService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('admin/bootstrap-owner')
  async bootstrapOwner(
    @Body() body: { secret: string; email: string; password?: string },
  ): Promise<{ ok: true; uid: string; email: string; claims: Record<string, any> }> {
    const expected = process.env.OWNER_BOOTSTRAP_SECRET;
    if (!expected || body?.secret !== expected) {
      throw new UnauthorizedException('Invalid bootstrap secret');
    }

    const allowListRaw = process.env.OWNER_EMAILS || process.env.OWNER_EMAIL;
    const allowedEmails = (allowListRaw || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    const requestedEmail = (body?.email || '').trim().toLowerCase();
    if (!requestedEmail) {
      throw new UnauthorizedException('Email not allowed');
    }

    if (allowedEmails.length && !allowedEmails.includes(requestedEmail)) {
      throw new UnauthorizedException('Email not allowed');
    }

    const user = await this.firebase.getOrCreateUserByEmailWithPassword(
      requestedEmail,
      body?.password,
    );
    const existing = (user.customClaims || {}) as Record<string, any>;
    const claims = { ...existing, role: 'owner' };
    await this.firebase.setCustomUserClaims(user.uid, claims);

    return { ok: true, uid: user.uid, email: body.email, claims };
  }
}
