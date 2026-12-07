import crypto from 'node:crypto';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { getEnv } from '../config/env';

export interface AccessTokenClaims {
  sub: string;
  email: string;
  type: 'access';
}

export interface RefreshTokenClaims {
  sub: string;
  familyId: string;
  jti: string;
  type: 'refresh';
}

export function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function signAccessToken(userId: string, email: string): string {
  const env = getEnv();
  const payload: AccessTokenClaims = { sub: userId, email, type: 'access' };
  const options: SignOptions = {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, options);
}

export function signRefreshToken(userId: string, familyId: string): {
  token: string;
  jti: string;
  expiresAt: Date;
} {
  const env = getEnv();
  const jti = crypto.randomUUID();
  const payload: RefreshTokenClaims = { sub: userId, familyId, jti, type: 'refresh' };
  const expiresAt = new Date(Date.now() + env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000);
  const token = jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: `${env.JWT_REFRESH_EXPIRES_DAYS}d`,
  });
  return { token, jti, expiresAt };
}

export function verifyAccessToken(token: string): AccessTokenClaims {
  const decoded = jwt.verify(token, getEnv().JWT_ACCESS_SECRET) as AccessTokenClaims;
  if (decoded.type !== 'access' || !decoded.sub) {
    throw new Error('Invalid access token');
  }
  return decoded;
}

export function verifyRefreshToken(token: string): RefreshTokenClaims {
  const decoded = jwt.verify(token, getEnv().JWT_REFRESH_SECRET) as RefreshTokenClaims;
  if (decoded.type !== 'refresh' || !decoded.sub || !decoded.familyId || !decoded.jti) {
    throw new Error('Invalid refresh token');
  }
  return decoded;
}
