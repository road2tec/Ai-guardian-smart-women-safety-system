import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { MIN_TOUCH_TARGET, useAppTheme } from '../theme';
import { AppText } from './AppText';
import { GradientBackground } from './GradientBackground';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
  testID?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  fullWidth = true,
  style,
  accessibilityHint,
  testID,
}: ButtonProps) {
  const { colors, radii, spacing, shadows } = useAppTheme();
  const inactive = disabled || loading;

  const fg =
    variant === 'primary' || variant === 'danger'
      ? colors.onPrimary
      : colors.primary;

  const content = (
    <View style={[styles.row, { paddingHorizontal: spacing.xl }]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={20} color={fg} /> : null}
          <AppText variant="button" color={fg} style={icon ? { marginLeft: spacing.sm } : undefined}>
            {label}
          </AppText>
        </>
      )}
    </View>
  );

  const containerStyle: ViewStyle = {
    borderRadius: radii.lg,
    minHeight: 54,
    alignSelf: fullWidth ? 'stretch' : 'flex-start',
    opacity: inactive && !loading ? 0.5 : 1,
    overflow: 'hidden',
    ...(variant === 'primary' && !inactive ? shadows.card : null),
    ...(variant === 'danger' && !inactive ? { ...shadows.card, shadowColor: colors.emergency } : null),
  };

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      android_ripple={{
        color: variant === 'primary' || variant === 'danger' ? 'rgba(255,255,255,0.25)' : colors.primaryContainer,
      }}
      style={({ pressed }) => [
        containerStyle,
        variant === 'secondary' && { backgroundColor: colors.primaryContainer },
        variant === 'outline' && {
          borderWidth: 1.5,
          borderColor: colors.primary,
          backgroundColor: pressed ? colors.primaryContainer : 'transparent',
        },
        variant === 'ghost' && pressed && { backgroundColor: colors.primaryContainer },
        variant === 'danger' && { backgroundColor: pressed ? colors.emergencyDark : colors.emergency },
        pressed && { transform: [{ scale: 0.985 }] },
        style,
      ]}>
      {variant === 'primary' ? (
        <GradientBackground direction="horizontal" style={styles.fill}>
          {content}
        </GradientBackground>
      ) : (
        <View style={styles.fill}>{content}</View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 54 },
});
