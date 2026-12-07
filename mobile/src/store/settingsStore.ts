import { create } from 'zustand';
import { DEFAULT_COUNTRY } from '../constants/emergency';
import * as prefs from '../services/preferences';
import type { ThemeMode } from '../types';

interface SettingsState {
  hydrated: boolean;
  onboardingDone: boolean;
  themeMode: ThemeMode;
  countryCode: string;
  hydrate: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  setCountryCode: (code: string) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>(set => ({
  hydrated: false,
  onboardingDone: false,
  themeMode: 'system',
  countryCode: DEFAULT_COUNTRY,

  hydrate: async () => {
    const stored = await prefs.loadPreferences();
    set({
      hydrated: true,
      onboardingDone: stored.onboardingDone,
      themeMode: stored.themeMode,
      countryCode: stored.countryCode ?? DEFAULT_COUNTRY,
    });
  },

  completeOnboarding: async () => {
    set({ onboardingDone: true });
    await prefs.setOnboardingDone(true).catch(() => undefined);
  },

  setThemeMode: async mode => {
    set({ themeMode: mode });
    await prefs.setThemeMode(mode).catch(() => undefined);
  },

  setCountryCode: async code => {
    set({ countryCode: code });
    await prefs.setCountryCode(code).catch(() => undefined);
  },
}));
