import { create } from 'zustand';
import { authApi, type LoginRequest, type RegisterRequest } from '../api/auth';
import { setSessionExpiredHandler } from '../api/client';
import { ApiError } from '../api/errors';
import { clearTokens, loadTokens, saveTokens } from '../services/secureStorage';
import type { SessionKind, User } from '../types';

export type AuthStatus = 'unknown' | 'authenticated' | 'unauthenticated';

interface AuthState {
  status: AuthStatus;
  sessionKind: SessionKind | null;
  user: User | null;
  /** True when we have a session but could not refresh the profile (e.g. offline). */
  profileStale: boolean;
  hydrate: () => Promise<void>;
  login: (body: LoginRequest) => Promise<void>;
  register: (body: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  /** Development builds only: explore the UI before the backend exists. */
  startPreviewSession: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'unknown',
  sessionKind: null,
  user: null,
  profileStale: false,

  hydrate: async () => {
    const tokens = await loadTokens();
    if (!tokens) {
      set({ status: 'unauthenticated', sessionKind: null, user: null });
      return;
    }
    // Sign the user in straight away so SOS works offline. The profile loads in the background.
    set({ status: 'authenticated', sessionKind: 'authenticated', profileStale: true });
    try {
      const user = await authApi.profile();
      set({ user, profileStale: false });
    } catch (e) {
      if (e instanceof ApiError && e.kind === 'unauthorized') {
        await get().logout();
      }
    }
  },

  login: async body => {
    const { user, accessToken, refreshToken } = await authApi.login(body);
    await saveTokens({ accessToken, refreshToken });
    set({ status: 'authenticated', sessionKind: 'authenticated', user, profileStale: false });
  },

  register: async body => {
    const { user, accessToken, refreshToken } = await authApi.register(body);
    await saveTokens({ accessToken, refreshToken });
    set({ status: 'authenticated', sessionKind: 'authenticated', user, profileStale: false });
  },

  logout: async () => {
    const tokens = await loadTokens();
    if (tokens?.refreshToken && get().sessionKind === 'authenticated') {
      await authApi.logout(tokens.refreshToken);
    }
    await clearTokens();
    set({ status: 'unauthenticated', sessionKind: null, user: null, profileStale: false });
  },

  startPreviewSession: () => {
    if (!__DEV__) {
      return;
    }
    set({ status: 'authenticated', sessionKind: 'preview', user: null, profileStale: false });
  },
}));

setSessionExpiredHandler(() => {
  useAuthStore.setState({ status: 'unauthenticated', sessionKind: null, user: null });
});
