import axios, { AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';
import { config } from '../constants/config';
import { clearTokens, loadTokens, saveTokens } from '../services/secureStorage';
import type { ApiSuccess, AuthTokens } from '../types';

export const apiClient = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: config.requestTimeoutMs,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

/** Bare client for refresh calls so they never recurse through the interceptors. */
const refreshClient = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: config.requestTimeoutMs,
  headers: { 'Content-Type': 'application/json' },
});

let onSessionExpired: (() => void) | null = null;

/** The auth store registers this so a failed refresh logs the user out. */
export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler;
}

apiClient.interceptors.request.use(async (req: InternalAxiosRequestConfig) => {
  const tokens = await loadTokens();
  if (tokens?.accessToken) {
    req.headers.set('Authorization', `Bearer ${tokens.accessToken}`);
  }
  return req;
});

let refreshPromise: Promise<AuthTokens | null> | null = null;

async function rotateTokens(): Promise<AuthTokens | null> {
  const current = await loadTokens();
  if (!current?.refreshToken) {
    return null;
  }
  try {
    const res = await refreshClient.post<ApiSuccess<AuthTokens>>('/auth/refresh', {
      refreshToken: current.refreshToken,
    });
    const next = res.data.data;
    await saveTokens(next);
    return next;
  } catch {
    return null;
  }
}

type RetriableConfig = AxiosRequestConfig & { _retried?: boolean };

const NO_REFRESH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh'];

apiClient.interceptors.response.use(
  res => res,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const isAuthPath = NO_REFRESH_PATHS.some(p => original?.url?.endsWith(p));

    if (error.response?.status !== 401 || !original || original._retried || isAuthPath) {
      throw error;
    }

    original._retried = true;
    // Concurrent 401s share one refresh request (rotation invalidates the old token).
    refreshPromise ??= rotateTokens().finally(() => {
      refreshPromise = null;
    });
    const tokens = await refreshPromise;

    if (!tokens) {
      await clearTokens();
      onSessionExpired?.();
      throw error;
    }
    original.headers = { ...original.headers, Authorization: `Bearer ${tokens.accessToken}` };
    return apiClient.request(original);
  },
);
