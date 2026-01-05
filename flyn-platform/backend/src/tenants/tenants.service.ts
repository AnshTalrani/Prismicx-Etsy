import { Injectable, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { promises as fsp } from 'fs';
import { randomUUID } from 'crypto';
import { ChatwootService } from '../chatwoot/chatwoot.service';

export interface Tenant {
  id: string;
  name: string;
  domain?: string;
  createdAt: number;
  updatedAt: number;
  chatwoot?: {
    baseUrl: string; // e.g., http://chatwoot:3000/api/v1
    accountId: string;
    apiToken: string; // token for a user/agent that has access to the account
  } | null;
}

@Injectable()
export class TenantsService {
  private collectionName = 'tenants';
  private fsPath = process.env.TENANTS_JSON_PATH || '/usr/src/app/tenants.dev.json';

  constructor(
    private readonly firebase: FirebaseService,
    private readonly chatwootService: ChatwootService,
  ) {}

  private col() {
    const db = this.firebase.firestore();
    if (!db) return undefined;
    return db.collection(this.collectionName);
  }

  // -------- Filesystem fallback helpers --------
  private async readAllFromFs(): Promise<Tenant[]> {
    try {
      const buf = await fsp.readFile(this.fsPath, 'utf-8');
      const data = JSON.parse(buf);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  private async writeAllToFs(items: Tenant[]): Promise<void> {
    await fsp.writeFile(this.fsPath, JSON.stringify(items, null, 2), 'utf-8');
  }

  async createTenant(input: { name: string; domain?: string; chatwoot?: Tenant['chatwoot'] }): Promise<Tenant> {
    const now = Date.now();
    const col = this.col();
    if (col) {
      const ref = await col.add({
        name: input.name,
        domain: input.domain || null,
        createdAt: now,
        updatedAt: now,
        chatwoot: input.chatwoot || null,
      });
      const doc = await ref.get();
      return { id: doc.id, ...(doc.data() as any) } as Tenant;
    }
    // FS fallback
    const items = await this.readAllFromFs();
    const item: Tenant = {
      id: randomUUID(),
      name: input.name,
      domain: input.domain,
      createdAt: now,
      updatedAt: now,
      chatwoot: input.chatwoot || null,
    };
    items.unshift(item);
    await this.writeAllToFs(items);

    // Auto-create Chatwoot account
    const chatwootAccount = await this.chatwootService.createAccount(item.name);
    item.chatwoot = {
      baseUrl: 'http://chatwoot:3000/api/v1',
      accountId: chatwootAccount.accountId,
      apiToken: chatwootAccount.apiToken,
    };
    await this.updateTenant(item.id, { chatwoot: item.chatwoot });

    return item;
  }

  async getTenant(id: string): Promise<Tenant> {
    const col = this.col();
    if (col) {
      const doc = await col.doc(id).get();
      if (!doc.exists) throw new NotFoundException('Tenant not found');
      return { id: doc.id, ...(doc.data() as any) } as Tenant;
    }
    const items = await this.readAllFromFs();
    const found = items.find((t) => t.id === id);
    if (!found) throw new NotFoundException('Tenant not found');
    return found;
  }

  async updateTenant(id: string, patch: Partial<Omit<Tenant, 'id' | 'createdAt'>>) {
    const now = Date.now();
    const col = this.col();
    if (col) {
      await col.doc(id).set({ ...patch, updatedAt: now }, { merge: true });
      return this.getTenant(id);
    }
    const items = await this.readAllFromFs();
    const idx = items.findIndex((t) => t.id === id);
    if (idx === -1) throw new NotFoundException('Tenant not found');
    items[idx] = { ...items[idx], ...patch, updatedAt: now } as Tenant;
    await this.writeAllToFs(items);
    return items[idx];
  }

  async listTenants(): Promise<Tenant[]> {
    const col = this.col();
    if (col) {
      const snap = await col.orderBy('createdAt', 'desc').get();
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as Tenant));
    }
    const items = await this.readAllFromFs();
    return items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }
}
