import { MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper';
import {
  DarkTheme as NavDarkTheme,
  DefaultTheme as NavLightTheme,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import { darkColors, lightColors, type ColorTokens } from './colors';
import { radii, shadows, spacing, typography } from './tokens';

export type ColorScheme = 'light' | 'dark';

export interface AppTheme {
  scheme: ColorScheme;
  colors: ColorTokens;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  shadows: typeof shadows;
  paper: MD3Theme;
  navigation: NavigationTheme;
}

export function createAppTheme(scheme: ColorScheme): AppTheme {
  const colors = scheme === 'dark' ? darkColors : lightColors;
  const basePaper = scheme === 'dark' ? MD3DarkTheme : MD3LightTheme;
  const baseNav = scheme === 'dark' ? NavDarkTheme : NavLightTheme;

  const paper: MD3Theme = {
    ...basePaper,
    roundness: 4,
    colors: {
      ...basePaper.colors,
      primary: colors.primary,
      onPrimary: colors.onPrimary,
      primaryContainer: colors.primaryContainer,
      secondary: colors.secondary,
      secondaryContainer: colors.secondaryContainer,
      background: colors.background,
      surface: colors.surface,
      surfaceVariant: colors.backgroundAlt,
      outline: colors.border,
      error: colors.emergency,
      errorContainer: colors.emergencyContainer,
      onSurface: colors.text,
      onSurfaceVariant: colors.textMuted,
    },
  };

  const navigation: NavigationTheme = {
    ...baseNav,
    colors: {
      ...baseNav.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.secondary,
    },
  };

  return { scheme, colors, spacing, radii, typography, shadows, paper, navigation };
}
