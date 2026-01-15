import { Injectable, Logger } from '@nestjs/common';
import * as admin from 'firebase-admin';
import * as serviceAccount from '../../flyn-94396-7ce795973be9.json';

@Injectable()
export class FirebaseService {
  private readonly logger = new Logger(FirebaseService.name);
  private app?: admin.app.App;

  constructor() {
    try {
      this.app = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
      });
      this.logger.log('Firebase initialized successfully from service account file.');
    } catch (err) {
      this.logger.error('Failed to initialize Firebase from service account file', err as Error);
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
