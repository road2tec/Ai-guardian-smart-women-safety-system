import * as SecureStore from 'expo-secure-store';
import type { AuthTokens } from '../types';

/**
 * Auth tokens live in expo-secure-store. On Android its values are encrypted
 * with a key held in the Android Keystore. Never put them in AsyncStorage.
 * Each token has its own key so neither value nears SecureStore's size guidance.
 */
const ACCESS_KEY = 'aiguardian.auth.access';
const REFRESH_KEY = 'aiguardian.auth.refresh';

const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

export async function saveTokens(tokens: AuthTokens): Promise<void> {
  try {
    await SecureStore.setItemAsync(ACCESS_KEY, tokens.accessToken, OPTIONS);
    await SecureStore.setItemAsync(REFRESH_KEY, tokens.refreshToken, OPTIONS);
  } catch {
    throw new Error('Unable to store session securely on this device.');
  }
}

export async function loadTokens(): Promise<AuthTokens | null> {
  try {
    const [accessToken, refreshToken] = await Promise.all([
      SecureStore.getItemAsync(ACCESS_KEY, OPTIONS),
      SecureStore.getItemAsync(REFRESH_KEY, OPTIONS),
    ]);
    return accessToken && refreshToken ? { accessToken, refreshToken } : null;
  } catch {
    return null;
  }
}

export async function clearTokens(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_KEY, OPTIONS).catch(() => undefined),
    SecureStore.deleteItemAsync(REFRESH_KEY, OPTIONS).catch(() => undefined),
  ]);
}
