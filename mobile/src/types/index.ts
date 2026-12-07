export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  profileImage?: string | null;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  createdAt?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthPayload extends AuthTokens {
  user: User;
}

/** Standard envelope returned by every backend endpoint. */
export interface ApiSuccess<T> {
  success: true;
  message?: string;
  data: T;
}

export interface ApiFailure {
  success: false;
  message: string;
  code?: string;
  errors?: { field: string; message: string }[];
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export type ThemeMode = 'system' | 'light' | 'dark';

/**
 * `authenticated`: a real backend session.
 * `preview`: development builds only, lets you explore the UI with no backend.
 */
export type SessionKind = 'authenticated' | 'preview';
