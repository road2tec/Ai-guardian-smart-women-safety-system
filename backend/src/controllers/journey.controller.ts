import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth';
import {
  checkInJourney,
  completeJourney,
  createJourney,
  extendJourney,
  getActiveJourney,
  getJourneyHistory,
} from '../services/journey.service';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/appError';
import type { CreateJourneyInput, ExtendJourneyInput } from '../validators/journey.validator';

export async function createJourneyHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const journey = await createJourney(req.userId, req.body as CreateJourneyInput);
    return sendSuccess(res, { journey }, 201, 'Safe Journey started.');
  } catch (err) {
    return next(err);
  }
}

export async function getActiveJourneyHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const journey = await getActiveJourney(req.userId);
    return sendSuccess(res, { journey }, 200);
  } catch (err) {
    return next(err);
  }
}

export async function checkInJourneyHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const journey = await checkInJourney(req.userId, String(req.params.id));
    return sendSuccess(res, { journey }, 200, 'Checked in safely.');
  } catch (err) {
    return next(err);
  }
}

export async function extendJourneyHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const { minutes } = req.body as ExtendJourneyInput;
    const journey = await extendJourney(req.userId, String(req.params.id), minutes);
    return sendSuccess(res, { journey }, 200, `Journey extended by ${minutes} minutes.`);
  } catch (err) {
    return next(err);
  }
}

export async function completeJourneyHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const journey = await completeJourney(req.userId, String(req.params.id));
    return sendSuccess(res, { journey }, 200, 'Marked as arrived safely.');
  } catch (err) {
    return next(err);
  }
}

export async function getJourneyHistoryHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const journeys = await getJourneyHistory(req.userId);
    return sendSuccess(res, { journeys }, 200);
  } catch (err) {
    return next(err);
  }
}
