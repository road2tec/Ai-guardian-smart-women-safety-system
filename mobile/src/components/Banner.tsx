import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface BannerProps {
  tone: 'info' | 'warning' | 'error' | 'success';
  message: string;
  title?: string;
  testID?: string;
}

export function Banner({ tone, message, title, testID }: BannerProps) {
  const { colors, spacing, radii } = useAppTheme();
  const map: Record<BannerProps['tone'], { fg: string; bg: string; icon: IconName }> = {
    info: { fg: colors.primary, bg: colors.primaryContainer, icon: 'information-outline' },
    warning: { fg: colors.warning, bg: colors.warningContainer, icon: 'alert-outline' },
    error: { fg: colors.emergency, bg: colors.emergencyContainer, icon: 'alert-circle-outline' },
    success: { fg: colors.success, bg: colors.successContainer, icon: 'check-circle-outline' },
  };
  const t = map[tone];
  return (
    <View
      testID={testID}
      accessibilityRole={tone === 'error' ? 'alert' : 'summary'}
      accessibilityLiveRegion="polite"
      style={[
        styles.row,
        {
          backgroundColor: t.bg,
          borderRadius: radii.md,
          padding: spacing.md,
          borderLeftWidth: 4,
          borderLeftColor: t.fg,
        },
      ]}>
      <Icon name={t.icon} size={20} color={t.fg} style={{ marginTop: 1 }} />
      <View style={{ flex: 1, marginLeft: spacing.sm }}>
        {title ? (
          <AppText variant="bodyStrong" color={t.fg} style={{ marginBottom: 2 }}>
            {title}
          </AppText>
        ) : null}
        <AppText variant="caption" style={{ lineHeight: 19 }}>
          {message}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
});
