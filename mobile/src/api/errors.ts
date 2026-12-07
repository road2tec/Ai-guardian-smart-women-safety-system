import axios from 'axios';
import type { ApiFailure } from '../types';

export type ApiErrorKind = 'network' | 'timeout' | 'unauthorized' | 'validation' | 'server' | 'unknown';

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  readonly fieldErrors: Record<string, string>;

  constructor(
    kind: ApiErrorKind,
    message: string,
    status?: number,
    fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/** Turns any thrown value into an ApiError with a message people can read. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ApiError('timeout', 'The server took too long to respond. Please try again.');
    }
    if (!error.response) {
      return new ApiError(
        'network',
        'Cannot reach the AI Guardian server. Check your internet connection and try again.',
      );
    }
    const { status } = error.response;
    const body = error.response.data as Partial<ApiFailure> | undefined;
    const message = typeof body?.message === 'string' ? body.message : undefined;
    const fieldErrors: Record<string, string> = {};
    for (const e of body?.errors ?? []) {
      if (e?.field && e?.message) {
        fieldErrors[e.field] = e.message;
      }
    }
    if (status === 401) {
      return new ApiError('unauthorized', message ?? 'Your session has expired. Please sign in again.', status);
    }
    if (status === 400 || status === 409 || status === 422) {
      return new ApiError('validation', message ?? 'Please check the highlighted fields.', status, fieldErrors);
    }
    if (status >= 500) {
      return new ApiError('server', 'The server ran into a problem. Please try again shortly.', status);
    }
    return new ApiError('unknown', message ?? 'Something went wrong. Please try again.', status);
  }
  return new ApiError('unknown', 'Something went wrong. Please try again.');
}
