import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth';
import { getActiveSos, getSosHistory, resolveSos, triggerSos } from '../services/sos.service';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/appError';
import type { ResolveSosInput, TriggerSosInput } from '../validators/sos.validator';

export async function triggerSosHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const sos = await triggerSos(req.userId, req.body as TriggerSosInput);
    return sendSuccess(res, { sos }, 201, 'SOS triggered.');
  } catch (err) {
    return next(err);
  }
}

export async function getActiveSosHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const sos = await getActiveSos(req.userId);
    return sendSuccess(res, { sos }, 200);
  } catch (err) {
    return next(err);
  }
}

export async function resolveSosHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const sos = await resolveSos(req.userId, String(req.params.id), req.body as ResolveSosInput);
    return sendSuccess(res, { sos }, 200, 'SOS marked as resolved.');
  } catch (err) {
    return next(err);
  }
}

export async function getSosHistoryHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const events = await getSosHistory(req.userId);
    return sendSuccess(res, { events }, 200);
  } catch (err) {
    return next(err);
  }
}
