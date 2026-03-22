import { BadRequestException, Injectable } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import type { BrandingSettings } from './branding.types';

@Injectable()
export class BrandingService {
  private readonly COLLECTION = 'tenant_branding';

  constructor(private readonly firebase: FirebaseService) {}

  private db() {
    const db = this.firebase.firestore();
    if (!db) throw new Error('Firestore not initialised');
    return db;
  }

  async getBranding(tenantId: string): Promise<BrandingSettings | null> {
    if (!tenantId) throw new BadRequestException('tenantId is required');
    const doc = await this.db().collection(this.COLLECTION).doc(tenantId).get();
    if (!doc.exists) return null;
    return doc.data() as BrandingSettings;
  }

  async upsertBranding(tenantId: string, patch: Partial<BrandingSettings>): Promise<BrandingSettings> {
    if (!tenantId) throw new BadRequestException('tenantId is required');
    const ref = this.db().collection(this.COLLECTION).doc(tenantId);
    const existing = await ref.get();
    const current = (existing.exists ? (existing.data() as BrandingSettings) : ({} as BrandingSettings)) || ({} as BrandingSettings);
    const next = { ...current, ...patch } as BrandingSettings;
    await ref.set(next, { merge: true });
    return next;
  }
}
