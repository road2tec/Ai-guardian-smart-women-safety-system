import type { Response } from 'express';

export interface FieldError {
  field: string;
  message: string;
}

export interface ApiSuccessBody<T> {
  success: true;
  message?: string;
  data: T;
}

export interface ApiFailureBody {
  success: false;
  message: string;
  code?: string;
  errors?: FieldError[];
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  message?: string,
): Response<ApiSuccessBody<T>> {
  const body: ApiSuccessBody<T> = message ? { success: true, message, data } : { success: true, data };
  return res.status(statusCode).json(body);
}

export function sendError(
  res: Response,
  statusCode: number,
  message: string,
  code?: string,
  errors?: FieldError[],
): Response<ApiFailureBody> {
  const body: ApiFailureBody = {
    success: false,
    message,
    ...(code ? { code } : {}),
    ...(errors && errors.length > 0 ? { errors } : {}),
  };
  return res.status(statusCode).json(body);
}
