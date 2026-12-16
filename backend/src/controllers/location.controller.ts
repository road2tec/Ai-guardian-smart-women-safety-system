import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth';
import {
  getActiveLocationSession,
  startLocationSession,
  stopLocationSession,
} from '../services/location.service';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/appError';
import type { StartLocationSessionInput } from '../validators/location.validator';

export async function startLocationSessionHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const session = await startLocationSession(req.userId, req.body as StartLocationSessionInput);
    return sendSuccess(res, { session }, 201, 'Live location sharing started.');
  } catch (err) {
    return next(err);
  }
}

export async function getActiveLocationSessionHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const session = await getActiveLocationSession(req.userId);
    return sendSuccess(res, { session }, 200);
  } catch (err) {
    return next(err);
  }
}

export async function stopLocationSessionHandler(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const session = await stopLocationSession(req.userId, String(req.params.id));
    return sendSuccess(res, { session }, 200, 'Live location sharing stopped.');
  } catch (err) {
    return next(err);
  }
}
