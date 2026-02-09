import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { promises as fsp } from 'fs';
import { dirname } from 'path';
import { randomUUID } from 'crypto';
import { ChatwootService } from '../chatwoot/chatwoot.service';

export interface Tenant {
  id: string;
  name: string;
  domain?: string;
  createdAt: number;
  updatedAt: number;
  integrations?: {
    whatsapp?: {
      type: 'api_connector' | 'native_chatwoot';
      status: 'connected' | 'disconnected' | 'pending' | 'error';
      name?: string;
      inboxId?: string;
      callbackUrl?: string;
      createdAt?: number;
      updatedAt?: number;
    } | null;
    facebook?: {
      type: 'api_connector' | 'native_chatwoot';
      status: 'connected' | 'disconnected' | 'pending' | 'error';
      name?: string;
      inboxId?: string;
      callbackUrl?: string;
      createdAt?: number;
      updatedAt?: number;
    } | null;
    api?: {
      type: 'api_connector';
      status: 'connected' | 'disconnected' | 'pending' | 'error';
      name?: string;
      inboxId?: string;
      callbackUrl?: string;
      createdAt?: number;
      updatedAt?: number;
    } | null;
  } | null;
  chatwoot?: {
    baseUrl: string; // e.g., http://chatwoot:3000/api/v1
    accountId: string;
    apiToken: string; // token for a user/agent that has access to the account
    inboxId?: string;
  } | null;
}

@Injectable()
export class TenantsService {
  private readonly logger = new Logger(TenantsService.name);
  private collectionName = 'tenants';
  private fsPath = process.env.TENANTS_JSON_PATH || `${process.cwd()}/tenants.dev.json`;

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
    const payload = JSON.stringify(items, null, 2);

    // Attempt primary path
    try {
      await fsp.mkdir(dirname(this.fsPath), { recursive: true });
      await fsp.writeFile(this.fsPath, payload, 'utf-8');
      return;
    } catch (err) {
      // fall through
    }

    // Fallback to a safe local path under current working directory
    const fallbackPath = `${process.cwd()}/tenants.dev.json`;
    if (fallbackPath !== this.fsPath) {
      try {
        await fsp.mkdir(dirname(fallbackPath), { recursive: true });
        await fsp.writeFile(fallbackPath, payload, 'utf-8');
        this.fsPath = fallbackPath;
        return;
      } catch (err) {
        // fall through
      }
    }

    // Final attempt: rethrow a meaningful error
    throw new Error(`Failed to persist tenants to filesystem at ${this.fsPath}`);
  }

  async createTenant(input: { name: string; domain?: string; chatwoot?: Tenant['chatwoot'] }): Promise<Tenant> {
    const now = Date.now();
    const col = this.col();
    const chatwootBaseOrigin = process.env.CHATWOOT_BASE_URL || 'http://chatwoot:3000';
    if (col) {
      try {
        // Create empty tenant first
        const ref = await col.add({
          name: input.name,
          domain: input.domain || null,
          createdAt: now,
          updatedAt: now,
          chatwoot: null,
        });

        // Try to provision Chatwoot account + inbox
        try {
          const acct = await this.chatwootService.createAccount(input.name);
          const inbox = await this.chatwootService.createApiInbox(
            acct.accountId,
            acct.apiToken,
            `${input.name} Inbox`,
            chatwootBaseOrigin,
          );
          const chatwootCfg = {
            baseUrl: `${chatwootBaseOrigin}/api/v1`,
            accountId: acct.accountId,
            apiToken: acct.apiToken,
            inboxId: inbox.inboxId,
          } as Tenant['chatwoot'];
          await ref.set({ chatwoot: chatwootCfg, updatedAt: Date.now() }, { merge: true });
        } catch {
          // Leave chatwoot null if provisioning fails
        }

        const doc = await ref.get();
        return { id: doc.id, ...(doc.data() as any) } as Tenant;
      } catch {
        this.logger.warn('Firestore unavailable; falling back to filesystem tenant storage.');
      }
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

    // Auto-create Chatwoot account (best-effort)
    try {
      const chatwootAccount = await this.chatwootService.createAccount(item.name);
      const inbox = await this.chatwootService.createApiInbox(
        chatwootAccount.accountId,
        chatwootAccount.apiToken,
        `${item.name} Inbox`,
        chatwootBaseOrigin,
      );
      const updated = await this.updateTenant(item.id, {
        chatwoot: {
          baseUrl: `${chatwootBaseOrigin}/api/v1`,
          accountId: chatwootAccount.accountId,
          apiToken: chatwootAccount.apiToken,
          inboxId: inbox.inboxId,
        } as any,
      });
      return updated;
    } catch {
      return item;
    }
  }

  async getTenant(id: string): Promise<Tenant> {
    const col = this.col();
    if (col) {
      try {
        const doc = await col.doc(id).get();
        if (!doc.exists) throw new NotFoundException('Tenant not found');
        return { id: doc.id, ...(doc.data() as any) } as Tenant;
      } catch {
        this.logger.warn('Firestore unavailable; falling back to filesystem tenant storage.');
      }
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
      try {
        await col.doc(id).set({ ...patch, updatedAt: now }, { merge: true });
        return this.getTenant(id);
      } catch {
        this.logger.warn('Firestore unavailable; falling back to filesystem tenant storage.');
      }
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
      try {
        const snap = await col.orderBy('createdAt', 'desc').get();
        return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as Tenant));
      } catch {
        this.logger.warn('Firestore unavailable; falling back to filesystem tenant storage.');
      }
    }
    const items = await this.readAllFromFs();
    return items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }
}
