import React from 'react';
import { Text, type TextProps } from 'react-native';
import { useAppTheme, type TypographyVariant } from '../theme';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
  muted?: boolean;
  center?: boolean;
}

export function AppText({
  variant = 'body',
  color,
  muted,
  center,
  style,
  ...rest
}: AppTextProps) {
  const { colors, typography } = useAppTheme();
  return (
    <Text
      maxFontSizeMultiplier={1.6}
      style={[
        typography[variant],
        { color: color ?? (muted ? colors.textMuted : colors.text) },
        center && { textAlign: 'center' },
        style,
      ]}
      {...rest}
    />
  );
}
