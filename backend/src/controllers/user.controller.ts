import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth';
import { getUserProfile } from '../services/auth.service';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/appError';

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
