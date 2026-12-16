import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth';
import { getUserProfile, registerFcmToken, updateUserProfile } from '../services/auth.service';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/appError';
import type { FcmTokenInput, UpdateProfileInput } from '../validators/auth.validator';

export async function getProfileHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) {
      return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    }
    const user = await getUserProfile(req.userId);
    return sendSuccess(res, { user }, 200);
  } catch (err) {
    return next(err);
  }
}

export async function updateProfileHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) {
      return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    }
    const user = await updateUserProfile(req.userId, req.body as UpdateProfileInput);
    return sendSuccess(res, { user }, 200, 'Profile updated.');
  } catch (err) {
    return next(err);
  }
}

export async function registerFcmTokenHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) {
      return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    }
    const { token } = req.body as FcmTokenInput;
    await registerFcmToken(req.userId, token);
    return sendSuccess(res, { registered: true }, 200);
  } catch (err) {
    return next(err);
  }
}
