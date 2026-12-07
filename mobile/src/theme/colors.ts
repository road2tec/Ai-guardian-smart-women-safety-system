/**
 * Brand palette. Keep in sync with tailwind.config.js.
 */
export const palette = {
  purple900: '#2E1065',
  purple700: '#4A2491',
  purple600: '#5B2FA6',
  purple500: '#673AB7',
  purple300: '#9575CD',
  purple100: '#EDE5FF',
  lavender: '#F5F0FF',
  pink500: '#EC4899',
  pink300: '#F9A8D4',
  pink100: '#FDE7F3',
  red600: '#E53935',
  red700: '#C62828',
  red100: '#FDECEC',
  green700: '#2E7D32',
  green100: '#E6F4EA',
  amber600: '#F59E0B',
  amber100: '#FEF3C7',
  white: '#FFFFFF',
  black: '#000000',
  ink900: '#1C1530',
  ink600: '#4B4360',
  ink400: '#6B6280',
  ink200: '#C9C2D9',
  ink100: '#E7E2F0',
  night900: '#120D1F',
  night800: '#1B1430',
  night700: '#261C40',
  night600: '#342752',
} as const;

export interface ColorTokens {
  primary: string;
  primaryDark: string;
  primaryContainer: string;
  onPrimary: string;
  secondary: string;
  secondaryContainer: string;
  background: string;
  backgroundAlt: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  borderSubtle: string;
  text: string;
  textMuted: string;
  textInverse: string;
  emergency: string;
  emergencyDark: string;
  emergencyContainer: string;
  success: string;
  successContainer: string;
  warning: string;
  warningContainer: string;
  overlay: string;
  gradientStart: string;
  gradientEnd: string;
}

export const lightColors: ColorTokens = {
  primary: palette.purple500,
  primaryDark: palette.purple700,
  primaryContainer: palette.purple100,
  onPrimary: palette.white,
  secondary: palette.pink500,
  secondaryContainer: palette.pink100,
  background: palette.white,
  backgroundAlt: palette.lavender,
  surface: palette.white,
  surfaceElevated: palette.white,
  border: palette.ink100,
  borderSubtle: 'rgba(103, 58, 183, 0.09)',
  text: palette.ink900,
  textMuted: palette.ink400,
  textInverse: palette.white,
  emergency: palette.red600,
  emergencyDark: palette.red700,
  emergencyContainer: palette.red100,
  success: palette.green700,
  successContainer: palette.green100,
  warning: palette.amber600,
  warningContainer: palette.amber100,
  overlay: 'rgba(28, 21, 48, 0.45)',
  gradientStart: palette.purple500,
  gradientEnd: palette.pink500,
};

export const darkColors: ColorTokens = {
  primary: palette.purple300,
  primaryDark: palette.purple500,
  primaryContainer: palette.night600,
  onPrimary: palette.white,
  secondary: palette.pink300,
  secondaryContainer: '#4A1D3A',
  background: palette.night900,
  backgroundAlt: palette.night800,
  surface: palette.night800,
  surfaceElevated: palette.night700,
  border: palette.night600,
  borderSubtle: 'rgba(149, 117, 205, 0.16)',
  text: '#F4F0FF',
  textMuted: '#B3A9CC',
  textInverse: palette.ink900,
  emergency: '#FF5A52',
  emergencyDark: palette.red600,
  emergencyContainer: '#3D1517',
  success: '#66BB6A',
  successContainer: '#173A1C',
  warning: '#FBBF24',
  warningContainer: '#3B2E0B',
  overlay: 'rgba(0, 0, 0, 0.6)',
  gradientStart: palette.purple600,
  gradientEnd: palette.pink500,
};
