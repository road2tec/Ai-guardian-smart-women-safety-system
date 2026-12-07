import React from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useAppTheme } from '../theme';

export interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  tone?: 'default' | 'tinted' | 'outlined';
  testID?: string;
}

export function Card({
  children,
  style,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  tone = 'default',
  testID,
}: CardProps) {
  const { colors, radii, spacing, shadows, scheme } = useAppTheme();
  const base: ViewStyle = {
    backgroundColor:
      tone === 'tinted' ? colors.backgroundAlt : tone === 'outlined' ? colors.surface : colors.surfaceElevated,
    borderRadius: radii.card,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: scheme === 'dark' || tone === 'outlined' ? colors.border : colors.borderSubtle,
    ...(tone === 'default' && scheme === 'light' ? shadows.card : null),
  };

  if (!onPress) {
    return (
      <View style={[base, style]} testID={testID}>
        {children}
      </View>
    );
  }
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      android_ripple={{ color: colors.primaryContainer, borderless: false }}
      style={({ pressed }) => [base, pressed && { opacity: 0.94, transform: [{ scale: 0.985 }] }, style]}>
      {children}
    </Pressable>
  );
}
