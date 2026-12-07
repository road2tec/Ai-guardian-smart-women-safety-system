import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { logger } from '../config/logger';
import { sendError } from '../utils/apiResponse';
import { AppError } from '../utils/appError';

interface MongoDuplicateError {
  code?: number;
  keyPattern?: Record<string, unknown>;
}

export function notFoundHandler(req: Request, res: Response) {
  return sendError(res, 404, `Route ${req.method} ${req.originalUrl} not found.`, 'NOT_FOUND');
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.code, err.fieldErrors);
  }

  if (err instanceof SyntaxError && 'body' in err) {
    return sendError(res, 400, 'Malformed JSON request body.', 'INVALID_JSON');
  }

  const mongoErr = err as MongoDuplicateError;
  if (mongoErr && mongoErr.code === 11000 && mongoErr.keyPattern) {
    const field = Object.keys(mongoErr.keyPattern)[0] ?? 'field';
    const label = field === 'email' ? 'Email' : field === 'phone' ? 'Mobile number' : field;
    return sendError(res, 409, `${label} is already registered.`, 'DUPLICATE_KEY', [
      { field, message: `This ${label.toLowerCase()} is already in use.` },
    ]);
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const fieldErrors = Object.entries(err.errors).map(([field, detail]) => ({
      field,
      message: detail.message,
    }));
    return sendError(res, 422, 'Validation failed.', 'VALIDATION_ERROR', fieldErrors);
  }

  logger.error({ err }, 'Unhandled server error');
  return sendError(res, 500, 'Internal server error.', 'INTERNAL_ERROR');
}
