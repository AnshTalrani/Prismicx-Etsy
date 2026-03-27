import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Req, UseGuards, UsePipes, ValidationPipe } from '@nestjs/common';
import { FirebaseAuthGuard, AuthRequest } from '../billing/guards/firebase-auth.guard';
import { TeamService } from './team.service';

@Controller('team')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  private tenantIdFromReq(req: AuthRequest): string {
    return ((req.firebaseUser?.['organization_id'] as string) ?? req.firebaseUser?.uid ?? '').toString();
  }

  @Post('join')
  @UseGuards(FirebaseAuthGuard)
  @HttpCode(200)
  join(@Req() req: AuthRequest, @Body() body: { inviteCode: string }) {
    return this.teamService.joinWithInvite(req.firebaseUser.uid, body.inviteCode);
  }

  @Get('members')
  @UseGuards(FirebaseAuthGuard)
  list(@Req() req: AuthRequest) {
    return this.teamService.listMembers(this.tenantIdFromReq(req));
  }

  @Post('invite')
  @HttpCode(201)
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
  invite(
    @Req() req: AuthRequest,
    @Body() body: { email: string; role: 'admin' | 'manager' | 'agent'; team?: string },
  ) {
    return this.teamService.inviteMember({
      tenantId: this.tenantIdFromReq(req),
      email: body.email,
      role: body.role,
      team: body.team,
    });
  }

  @Patch('members/:uid')
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
  update(
    @Req() req: AuthRequest,
    @Param('uid') uid: string,
    @Body()
    body: {
      role?: 'admin' | 'manager' | 'agent';
      team?: string | null;
      permissions?: { accessCRM?: boolean; manageUsers?: boolean; editSettings?: boolean };
    },
  ) {
    return this.teamService.updateMember({
      tenantId: this.tenantIdFromReq(req),
      uid,
      role: body.role,
      team: body.team,
      permissions: body.permissions,
    });
  }

  @Delete('members/:uid')
  remove(@Req() req: AuthRequest, @Param('uid') uid: string) {
    return this.teamService.removeMember({ tenantId: this.tenantIdFromReq(req), uid });
  }
}
