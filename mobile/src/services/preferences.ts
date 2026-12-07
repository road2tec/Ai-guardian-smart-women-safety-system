import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ThemeMode } from '../types';

/** Non-sensitive preferences only. Never store tokens or personal data here. */
const KEYS = {
  onboardingDone: 'pref.onboardingDone',
  themeMode: 'pref.themeMode',
  countryCode: 'pref.countryCode',
} as const;

export interface StoredPreferences {
  onboardingDone: boolean;
  themeMode: ThemeMode;
  countryCode: string | null;
}

const THEME_MODES: ThemeMode[] = ['system', 'light', 'dark'];

export async function loadPreferences(): Promise<StoredPreferences> {
  try {
    const values = Object.fromEntries(await AsyncStorage.multiGet(Object.values(KEYS)));
    const theme = values[KEYS.themeMode] as ThemeMode | null;
    return {
      onboardingDone: values[KEYS.onboardingDone] === 'true',
      themeMode: theme && THEME_MODES.includes(theme) ? theme : 'system',
      countryCode: values[KEYS.countryCode] ?? null,
    };
  } catch {
    return { onboardingDone: false, themeMode: 'system', countryCode: null };
  }
}

export async function setOnboardingDone(done: boolean): Promise<void> {
  await AsyncStorage.setItem(KEYS.onboardingDone, String(done));
}

export async function setThemeMode(mode: ThemeMode): Promise<void> {
  await AsyncStorage.setItem(KEYS.themeMode, mode);
}

export async function setCountryCode(code: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.countryCode, code);
}
