import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import type { TeamMemberPermissions, TeamMemberRecord, TeamRole } from './team.types';

@Injectable()
export class TeamService {
  private readonly logger = new Logger(TeamService.name);
  private readonly COLLECTION = 'team_members';

  constructor(private readonly firebase: FirebaseService) {}

  private db() {
    const db = this.firebase.firestore();
    if (!db) throw new Error('Firestore not initialised');
    return db;
  }

  private auth() {
    const auth = this.firebase.auth();
    if (!auth) throw new Error('Firebase not initialized');
    return auth;
  }

  private normalizeRole(role: string): TeamRole {
    if (role === 'admin' || role === 'manager' || role === 'agent') return role;
    throw new BadRequestException('Invalid role');
  }

  private defaultPermissions(role: TeamRole): TeamMemberPermissions {
    if (role === 'admin') return { accessCRM: true, manageUsers: true, editSettings: true };
    if (role === 'manager') return { accessCRM: true, manageUsers: true, editSettings: true };
    return { accessCRM: true, manageUsers: false, editSettings: false };
  }

  async listMembers(tenantId: string): Promise<TeamMemberRecord[]> {
    if (!tenantId) throw new BadRequestException('tenantId is required');
    const snap = await this.db().collection(this.COLLECTION).where('tenantId', '==', tenantId).get();
    return snap.docs
      .map((d) => d.data() as TeamMemberRecord)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }

  async validateInviteCode(inviteCode: string): Promise<{ tenantId: string; email: string; role: TeamRole }> {
    // In a real implementation, you would look up the invite code in a dedicated 'invitations' collection.
    // For now, we'll implement a simple validation logic or lookup.
    const snap = await this.db().collection('invitations')
      .where('code', '==', inviteCode.trim())
      .where('used', '==', false)
      .get();

    if (snap.empty) {
      throw new BadRequestException('Invalid or expired invite code');
    }

    const data = snap.docs[0].data();
    return {
      tenantId: data.tenantId,
      email: data.email,
      role: data.role as TeamRole,
    };
  }

  async joinWithInvite(uid: string, inviteCode: string): Promise<TeamMemberRecord> {
    const { tenantId, email, role } = await this.validateInviteCode(inviteCode);
    
    // Check if user already exists in auth
    const auth = this.auth();
    const user = await auth.getUser(uid);

    if (user.email?.toLowerCase() !== email.toLowerCase()) {
      throw new BadRequestException('This invite code was issued for a different email address');
    }

    // Set custom claims
    await auth.setCustomUserClaims(uid, {
      organization_id: tenantId,
      role,
    });

    const now = Date.now();
    const record: TeamMemberRecord = {
      uid,
      tenantId,
      email: user.email.toLowerCase(),
      name: user.displayName || "",
      role,
      permissions: this.defaultPermissions(role),
      createdAt: now,
      updatedAt: now,
    };

    // Save member record
    await this.db().collection(this.COLLECTION).doc(uid).set(record);

    // Mark invite as used
    const inviteDoc = (await this.db().collection('invitations').where('code', '==', inviteCode).get()).docs[0];
    await inviteDoc.ref.update({ used: true, usedAt: now, usedBy: uid });

    return record;
  }

  async inviteMember(params: { tenantId: string; email: string; role: string; team?: string }) {
    const { tenantId, email, team } = params;
    if (!tenantId) throw new BadRequestException('tenantId is required');
    if (!email?.trim()) throw new BadRequestException('email is required');
    const role = this.normalizeRole(params.role);

    const auth = this.auth();

    const user = await this.firebase.getOrCreateUserByEmail(email.trim().toLowerCase());
    await auth.setCustomUserClaims(user.uid, {
      organization_id: tenantId,
      role,
    });

    const now = Date.now();
    const record: TeamMemberRecord = {
      uid: user.uid,
      tenantId,
      email: user.email || email.trim().toLowerCase(),
      name: user.displayName || "",
      role,
      team: team?.trim() || "",
      permissions: this.defaultPermissions(role),
      createdAt: now,
      updatedAt: now,
    };

    await this.db().collection(this.COLLECTION).doc(user.uid).set(record, { merge: true });

    const inviteLink = await auth.generatePasswordResetLink(record.email);

    return { member: record, inviteLink };
  }

  async updateMember(params: {
    tenantId: string;
    uid: string;
    role?: string;
    team?: string | null;
    permissions?: Partial<TeamMemberPermissions>;
  }): Promise<TeamMemberRecord> {
    const { tenantId, uid } = params;
    if (!tenantId) throw new BadRequestException('tenantId is required');
    if (!uid) throw new BadRequestException('uid is required');

    const ref = this.db().collection(this.COLLECTION).doc(uid);
    const doc = await ref.get();
    if (!doc.exists) throw new NotFoundException('Member not found');

    const existing = doc.data() as TeamMemberRecord;
    if (existing.tenantId !== tenantId) throw new NotFoundException('Member not found');

    const nextRole: TeamRole = params.role ? this.normalizeRole(params.role) : existing.role;
    const nextPermissions: TeamMemberPermissions = {
      ...existing.permissions,
      ...(params.permissions || {}),
    };

    const updated: TeamMemberRecord = {
      ...existing,
      role: nextRole,
      team: params.team === null ? undefined : (params.team ?? existing.team),
      permissions: nextPermissions,
      updatedAt: Date.now(),
    };

    await ref.set(updated, { merge: true });

    if (params.role) {
      try {
        await this.auth().setCustomUserClaims(uid, {
          organization_id: tenantId,
          role: nextRole,
        });
      } catch (err) {
        this.logger.warn(`Failed to update custom claims for uid=${uid}`);
      }
    }

    return updated;
  }

  async removeMember(params: { tenantId: string; uid: string }): Promise<{ ok: true }> {
    const { tenantId, uid } = params;
    if (!tenantId) throw new BadRequestException('tenantId is required');
    if (!uid) throw new BadRequestException('uid is required');

    const ref = this.db().collection(this.COLLECTION).doc(uid);
    const doc = await ref.get();
    if (doc.exists) {
      const existing = doc.data() as TeamMemberRecord;
      if (existing.tenantId !== tenantId) throw new NotFoundException('Member not found');
    }

    await ref.delete();

    try {
      await this.auth().setCustomUserClaims(uid, {});
    } catch (err) {
      void err;
    }

    return { ok: true };
  }
}
