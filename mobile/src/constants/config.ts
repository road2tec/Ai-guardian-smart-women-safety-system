/**
 * Expo inlines EXPO_PUBLIC_* variables from mobile/.env at bundle time.
 * Never put secrets in EXPO_PUBLIC_* variables: they ship inside the app.
 *
 * Default: 10.0.2.2 is the Android emulator's alias for the host machine.
 * With Expo Go on a physical phone, set EXPO_PUBLIC_API_BASE_URL to your PC's
 * LAN IP (e.g. http://192.168.1.20:5000/api). Production must use HTTPS.
 */
const DEFAULT_DEV_API = 'http://10.0.2.2:5000/api';

const envApi = process.env.EXPO_PUBLIC_API_BASE_URL?.trim() || process.env.EXPO_PUBLIC_API_URL?.trim();
const resolvedApi = envApi || DEFAULT_DEV_API;
const envSocket = process.env.EXPO_PUBLIC_SOCKET_URL?.trim();

export const config = {
  apiBaseUrl: resolvedApi,
  socketUrl: envSocket || resolvedApi.replace(/\/api\/?$/, ''),
  requestTimeoutMs: 15000,
  appName: 'AI Guardian',
  appVersion: '0.1.0',
} as const;
