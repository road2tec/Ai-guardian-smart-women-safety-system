import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { AppError } from '../utils/appError';

export function validateBody<T extends ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const fieldErrors = result.error.issues.map(issue => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      }));
      return next(new AppError(422, 'Please check the highlighted fields.', 'VALIDATION_ERROR', fieldErrors));
    }
    req.body = result.data;
    return next();
  };
}
