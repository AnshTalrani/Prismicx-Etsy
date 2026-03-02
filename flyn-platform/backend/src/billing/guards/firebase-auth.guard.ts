import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { FirebaseService } from '../../firebase/firebase.service';
import type { DecodedIdToken } from 'firebase-admin/auth';

/** Extends Express Request with the decoded Firebase token. */
export interface AuthRequest extends Request {
  firebaseUser: DecodedIdToken;
}

/**
 * FirebaseAuthGuard
 *
 * Verifies the Firebase ID token sent as a Bearer token in the
 * Authorization header.  Attaches the decoded token to `req.firebaseUser`
 * so controllers can safely read `uid`, `email`, and custom claims.
 *
 * Usage: @UseGuards(FirebaseAuthGuard) on any controller / route.
 *
 * Security notes:
 *  - Tokens are verified against Firebase's public keys (RS256).
 *  - We do NOT trust any `tenantId` claim from the client; it must come from
 *    the verified token's custom claims set at provisioning time.
 *  - Clock-skew is handled by the firebase-admin SDK (5-minute leeway).
 */
@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  private readonly logger = new Logger(FirebaseAuthGuard.name);

  constructor(private readonly firebase: FirebaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthRequest>();

    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or malformed Authorization header');
    }

    const idToken = authHeader.slice(7).trim();
    if (!idToken) {
      throw new UnauthorizedException('Empty Bearer token');
    }

    try {
      const decoded = await this.firebase.verifyIdToken(idToken);
      req.firebaseUser = decoded;
      return true;
    } catch (err) {
      this.logger.warn(`Invalid Firebase ID token: ${(err as Error).message}`);
      throw new UnauthorizedException('Invalid or expired Firebase ID token');
    }
  }
}
