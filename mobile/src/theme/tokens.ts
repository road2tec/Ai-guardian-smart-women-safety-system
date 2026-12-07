import { Platform, TextStyle, ViewStyle } from 'react-native';

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  card: 20,
  xl: 28,
  pill: 999,
} as const;

const fontFamily = Platform.select({ android: 'sans-serif', default: undefined });
const fontFamilyMedium = Platform.select({
  android: 'sans-serif-medium',
  default: undefined,
});

export const typography = {
  display: { fontFamily, fontSize: 32, lineHeight: 40, fontWeight: '700' },
  h1: { fontFamily, fontSize: 26, lineHeight: 34, fontWeight: '700' },
  h2: { fontFamily, fontSize: 21, lineHeight: 28, fontWeight: '700' },
  h3: { fontFamily: fontFamilyMedium, fontSize: 17, lineHeight: 24, fontWeight: '600' },
  body: { fontFamily, fontSize: 15, lineHeight: 22, fontWeight: '400' },
  bodyStrong: { fontFamily: fontFamilyMedium, fontSize: 15, lineHeight: 22, fontWeight: '600' },
  caption: { fontFamily, fontSize: 13, lineHeight: 18, fontWeight: '400' },
  label: {
    fontFamily: fontFamilyMedium,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  button: { fontFamily: fontFamilyMedium, fontSize: 16, lineHeight: 22, fontWeight: '600' },
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

export const shadows = {
  card: {
    shadowColor: '#2E1065',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  raised: {
    shadowColor: '#2E1065',
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
} satisfies Record<string, ViewStyle>;

/** Minimum touch target recommended by Material / WCAG. */
export const MIN_TOUCH_TARGET = 48;
