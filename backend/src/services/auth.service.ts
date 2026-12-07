import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { RefreshTokenModel, UserModel, type UserDocument } from '../models';
import { AppError } from '../utils/appError';
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokens';
import type { LoginInput, RegisterInput } from '../validators/auth.validator';

const BCRYPT_COST = 12;

export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  profileImage: string | null;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  createdAt: string;
}

export interface AuthTokensResult {
  accessToken: string;
  refreshToken: string;
}

export interface AuthSessionResult extends AuthTokensResult {
  user: PublicUser;
}

export interface RequestMetadata {
  userAgent?: string;
  ipAddress?: string;
}

export function serializeUser(user: UserDocument): PublicUser {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    profileImage: user.profileImage ?? null,
    isEmailVerified: user.isEmailVerified,
    isPhoneVerified: user.isPhoneVerified,
    createdAt: user.createdAt.toISOString(),
  };
}

async function issueSessionTokens(
  user: UserDocument,
  familyId: string,
  meta: RequestMetadata,
): Promise<AuthTokensResult> {
  const userId = user._id.toString();
  const accessToken = signAccessToken(userId, user.email);
  const { token: refreshToken, expiresAt } = signRefreshToken(userId, familyId);

  await RefreshTokenModel.create({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    familyId,
    expiresAt,
    userAgent: meta.userAgent ?? null,
    ipAddress: meta.ipAddress ?? null,
  });

  return { accessToken, refreshToken };
}

export async function registerUser(
  input: RegisterInput,
  meta: RequestMetadata = {},
): Promise<AuthSessionResult> {
  const existing = await UserModel.findOne({
    $or: [{ email: input.email }, { phone: input.phone }],
  }).lean();

  if (existing) {
    const fieldErrors = [];
    if (existing.email === input.email) {
      fieldErrors.push({ field: 'email', message: 'This email is already registered.' });
    }
    if (existing.phone === input.phone) {
      fieldErrors.push({ field: 'phone', message: 'This mobile number is already registered.' });
    }
    throw new AppError(409, 'An account with these details already exists.', 'ACCOUNT_EXISTS', fieldErrors);
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);
  const user = await UserModel.create({
    fullName: input.fullName,
    email: input.email,
    phone: input.phone,
    passwordHash,
  });

  const tokens = await issueSessionTokens(user, crypto.randomUUID(), meta);
  return { user: serializeUser(user), ...tokens };
}

export async function loginUser(
  input: LoginInput,
  meta: RequestMetadata = {},
): Promise<AuthSessionResult> {
  const user = await UserModel.findOne({ email: input.email }).select('+passwordHash');
  if (!user) {
    throw new AppError(401, 'Incorrect email or password.', 'INVALID_CREDENTIALS');
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, 'Incorrect email or password.', 'INVALID_CREDENTIALS');
  }

  const tokens = await issueSessionTokens(user, crypto.randomUUID(), meta);
  return { user: serializeUser(user), ...tokens };
}

export async function rotateRefreshToken(
  rawRefreshToken: string,
  meta: RequestMetadata = {},
): Promise<AuthTokensResult> {
  let claims;
  try {
    claims = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw new AppError(401, 'Invalid or expired refresh token.', 'INVALID_REFRESH_TOKEN');
  }

  const tokenHash = hashToken(rawRefreshToken);
  const stored = await RefreshTokenModel.findOne({ tokenHash });

  if (!stored) {
    // Unknown token with valid signature: revoke family conservatively.
    await RefreshTokenModel.updateMany(
      { familyId: claims.familyId, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
    throw new AppError(401, 'Refresh token is no longer valid.', 'INVALID_REFRESH_TOKEN');
  }

  if (stored.revokedAt) {
    // Token reuse detected: revoke the entire token family immediately.
    await RefreshTokenModel.updateMany(
      { familyId: stored.familyId, revokedAt: null },
      { $set: { revokedAt: new Date() } },
    );
    throw new AppError(401, 'Session revoked for security. Please sign in again.', 'TOKEN_REUSE_DETECTED');
  }

  if (stored.expiresAt.getTime() <= Date.now()) {
    stored.revokedAt = new Date();
    await stored.save();
    throw new AppError(401, 'Refresh token has expired.', 'REFRESH_TOKEN_EXPIRED');
  }

  const user = await UserModel.findById(stored.userId);
  if (!user) {
    throw new AppError(401, 'User account not found.', 'USER_NOT_FOUND');
  }

  const nextTokens = await issueSessionTokens(user, stored.familyId, meta);
  stored.revokedAt = new Date();
  stored.replacedByHash = hashToken(nextTokens.refreshToken);
  await stored.save();

  return nextTokens;
}

export async function logoutSession(rawRefreshToken?: string): Promise<void> {
  if (!rawRefreshToken) {
    return;
  }
  const tokenHash = hashToken(rawRefreshToken);
  await RefreshTokenModel.updateOne(
    { tokenHash, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
}

export async function getUserProfile(userId: string): Promise<PublicUser> {
  const user = await UserModel.findById(userId);
  if (!user) {
    throw new AppError(404, 'User not found.', 'USER_NOT_FOUND');
  }
  return serializeUser(user);
}
