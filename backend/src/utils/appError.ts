import type { FieldError } from './apiResponse';

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly fieldErrors: FieldError[];

  constructor(
    statusCode: number,
    message: string,
    code = 'APP_ERROR',
    fieldErrors: FieldError[] = [],
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}
