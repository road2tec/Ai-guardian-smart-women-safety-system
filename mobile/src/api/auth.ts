import { apiClient } from './client';
import { toApiError } from './errors';
import type { ApiSuccess, AuthPayload, User } from '../types';

export interface RegisterRequest {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

/** Endpoints are implemented by backend/ (Phase 2–3). */
export const authApi = {
  async register(body: RegisterRequest): Promise<AuthPayload> {
    try {
      const res = await apiClient.post<ApiSuccess<AuthPayload>>('/auth/register', body);
      return res.data.data;
    } catch (e) {
      throw toApiError(e);
    }
  },

  async login(body: LoginRequest): Promise<AuthPayload> {
    try {
      const res = await apiClient.post<ApiSuccess<AuthPayload>>('/auth/login', body);
      return res.data.data;
    } catch (e) {
      throw toApiError(e);
    }
  },

  async logout(refreshToken: string): Promise<void> {
    try {
      await apiClient.post('/auth/logout', { refreshToken });
    } catch {
      // Local logout still goes ahead. The server-side token expires anyway.
    }
  },

  async profile(): Promise<User> {
    try {
      const res = await apiClient.get<ApiSuccess<{ user: User }>>('/users/profile');
      return res.data.data.user;
    } catch (e) {
      throw toApiError(e);
    }
  },

  async updateProfile(body: {
    fullName?: string;
    phone?: string;
    countryCode?: string;
    themePreference?: 'light' | 'dark' | 'system';
    sosCountdownSeconds?: number;
    voiceSOSEnabled?: boolean;
  }): Promise<User> {
    try {
      const res = await apiClient.patch<ApiSuccess<{ user: User }>>('/users/profile', body);
      return res.data.data.user;
    } catch (e) {
      throw toApiError(e);
    }
  },

  async forgotPassword(email: string): Promise<{ message: string; devOtp?: string }> {
    try {
      const res = await apiClient.post<ApiSuccess<{ message: string; devOtp?: string }>>(
        '/auth/forgot-password',
        { email },
      );
      return res.data.data;
    } catch (e) {
      throw toApiError(e);
    }
  },

  async verifyOtp(email: string, otp: string): Promise<boolean> {
    try {
      const res = await apiClient.post<ApiSuccess<{ valid: boolean }>>('/auth/verify-otp', {
        email,
        otp,
      });
      return res.data.data.valid;
    } catch (e) {
      throw toApiError(e);
    }
  },

  async resetPassword(email: string, otp: string, newPassword: string): Promise<void> {
    try {
      await apiClient.post('/auth/reset-password', { email, otp, newPassword });
    } catch (e) {
      throw toApiError(e);
    }
  },
};
