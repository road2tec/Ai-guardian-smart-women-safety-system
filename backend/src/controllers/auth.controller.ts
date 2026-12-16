import type { NextFunction, Request, Response } from 'express';
import {
  loginUser,
  logoutSession,
  registerUser,
  requestPasswordResetOtp,
  resetPasswordWithOtp,
  rotateRefreshToken,
  verifyPasswordResetOtp,
  type RequestMetadata,
} from '../services/auth.service';
import { sendSuccess } from '../utils/apiResponse';
import type {
  ForgotPasswordInput,
  LoginInput,
  LogoutInput,
  RefreshInput,
  RegisterInput,
  ResetPasswordInput,
  VerifyOtpInput,
} from '../validators/auth.validator';

function extractMeta(req: Request): RequestMetadata {
  return {
    userAgent: req.get('user-agent') ?? undefined,
    ipAddress: req.ip,
  };
}

export async function registerHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await registerUser(req.body as RegisterInput, extractMeta(req));
    return sendSuccess(res, result, 201, 'Account created successfully.');
  } catch (err) {
    return next(err);
  }
}

export async function loginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await loginUser(req.body as LoginInput, extractMeta(req));
    return sendSuccess(res, result, 200, 'Signed in successfully.');
  } catch (err) {
    return next(err);
  }
}

export async function refreshHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = req.body as RefreshInput;
    const tokens = await rotateRefreshToken(refreshToken, extractMeta(req));
    return sendSuccess(res, tokens, 200);
  } catch (err) {
    return next(err);
  }
}

export async function logoutHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = req.body as LogoutInput;
    await logoutSession(refreshToken);
    return sendSuccess(res, { loggedOut: true }, 200, 'Logged out.');
  } catch (err) {
    return next(err);
  }
}

export async function forgotPasswordHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { email } = req.body as ForgotPasswordInput;
    const result = await requestPasswordResetOtp(email);
    return sendSuccess(res, result, 200, result.message);
  } catch (err) {
    return next(err);
  }
}

export async function verifyOtpHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, otp } = req.body as VerifyOtpInput;
    await verifyPasswordResetOtp(email, otp);
    return sendSuccess(res, { valid: true }, 200, 'Code verified.');
  } catch (err) {
    return next(err);
  }
}

export async function resetPasswordHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, otp, newPassword } = req.body as ResetPasswordInput;
    await resetPasswordWithOtp(email, otp, newPassword);
    return sendSuccess(res, { reset: true }, 200, 'Password updated. Please sign in.');
  } catch (err) {
    return next(err);
  }
}
