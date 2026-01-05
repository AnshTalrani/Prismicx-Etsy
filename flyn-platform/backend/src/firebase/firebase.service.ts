import { Injectable, Logger } from '@nestjs/common';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseService {
  private readonly logger = new Logger(FirebaseService.name);
  private app?: admin.app.App;

  constructor() {
    // Prefer base64-encoded service account JSON to avoid filesystem mounts
    const b64 = process.env.FIREBASE_SERVICE_ACCOUNT_B64;
    if (!b64) {
      this.logger.warn('FIREBASE_SERVICE_ACCOUNT_B64 not set; Firebase not initialized');
      return;
    }

    try {
      const json = Buffer.from(b64, 'base64').toString('utf-8');
      const credentials = JSON.parse(json);

      // Fix private key newlines if needed
      if (credentials.private_key) {
        credentials.private_key = credentials.private_key.replace(/\\n/g, '\n');
      }

      this.app = admin.initializeApp({
        credential: admin.credential.cert(credentials),
      });
      this.logger.log('Firebase initialized');
    } catch (err) {
      this.logger.error('Failed to initialize Firebase', err as Error);
    }
  }

  firestore(): admin.firestore.Firestore | undefined {
    if (!this.app) return undefined;
    return admin.firestore();
  }
}
