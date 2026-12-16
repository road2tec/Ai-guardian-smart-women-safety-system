import type { NextFunction, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/auth';
import { assessRiskForUser, chatWithSafetyAssistant } from '../services/aiProxy.service';
import { sendSuccess } from '../utils/apiResponse';
import { AppError } from '../utils/appError';
import type { AssessRiskInput, AssistantChatInput } from '../validators/ai.validator';

export async function assessRiskHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const assessment = await assessRiskForUser(req.userId, req.body as AssessRiskInput);
    return sendSuccess(res, { assessment }, 200);
  } catch (err) {
    return next(err);
  }
}

export async function assistantChatHandler(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.userId) return next(new AppError(401, 'Authentication required.', 'UNAUTHORIZED'));
    const reply = await chatWithSafetyAssistant(req.body as AssistantChatInput);
    return sendSuccess(res, reply, 200);
  } catch (err) {
    return next(err);
  }
}
