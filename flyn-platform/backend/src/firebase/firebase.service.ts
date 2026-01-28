import { Injectable, Logger } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { readFileSync } from 'fs';

@Injectable()
export class FirebaseService {
  private readonly logger = new Logger(FirebaseService.name);
  private app?: admin.app.App;

  constructor() {
    try {
      if (admin.apps.length) {
        this.app = admin.app();
        return;
      }

      const b64 = process.env.FIREBASE_SERVICE_ACCOUNT_B64;
      const path = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || process.env.GOOGLE_APPLICATION_CREDENTIALS;
      let serviceAccount: admin.ServiceAccount | undefined;

      if (b64) {
        const json = Buffer.from(b64, 'base64').toString('utf-8');
        serviceAccount = JSON.parse(json) as admin.ServiceAccount;
      } else if (path) {
        const json = readFileSync(path, 'utf-8');
        serviceAccount = JSON.parse(json) as admin.ServiceAccount;
      }

      if (!serviceAccount) {
        this.logger.warn('Firebase Admin not configured. Set FIREBASE_SERVICE_ACCOUNT_B64 or FIREBASE_SERVICE_ACCOUNT_PATH.');
        return;
      }

      this.app = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      this.logger.log('Firebase initialized successfully from environment configuration.');
    } catch (err) {
      this.logger.error('Failed to initialize Firebase', err as Error);
    }
  }

  firestore(): admin.firestore.Firestore | undefined {
    if (!this.app) return undefined;
    return admin.firestore();
  }

  auth(): admin.auth.Auth | undefined {
    if (!this.app) return undefined;
    return admin.auth();
  }

  async verifyIdToken(idToken: string): Promise<admin.auth.DecodedIdToken> {
    const auth = this.auth();
    if (!auth) throw new Error('Firebase not initialized');
    return auth.verifyIdToken(idToken);
  }

  async setCustomUserClaims(uid: string, claims: Record<string, any>): Promise<void> {
    const auth = this.auth();
    if (!auth) throw new Error('Firebase not initialized');
    await auth.setCustomUserClaims(uid, claims);
  }
}
