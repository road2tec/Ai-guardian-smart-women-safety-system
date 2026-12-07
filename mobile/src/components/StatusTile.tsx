import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../theme';
import { AppText } from './AppText';
import { Card } from './Card';
import { Icon, type IconName } from './Icon';

export type StatusTone = 'neutral' | 'good' | 'warning' | 'danger' | 'info';

export interface StatusTileProps {
  icon: IconName;
  title: string;
  value: string;
  tone?: StatusTone;
  onPress?: () => void;
  testID?: string;
}

export function StatusTile({ icon, title, value, tone = 'neutral', onPress, testID }: StatusTileProps) {
  const { colors, spacing, radii } = useAppTheme();
  const toneMap: Record<StatusTone, { fg: string; bg: string }> = {
    neutral: { fg: colors.textMuted, bg: colors.backgroundAlt },
    good: { fg: colors.success, bg: colors.successContainer },
    warning: { fg: colors.warning, bg: colors.warningContainer },
    danger: { fg: colors.emergency, bg: colors.emergencyContainer },
    info: { fg: colors.primary, bg: colors.primaryContainer },
  };
  const { fg, bg } = toneMap[tone];

  return (
    <Card
      testID={testID}
      onPress={onPress}
      accessibilityLabel={`${title}: ${value}`}
      style={styles.tile}>
      <View style={styles.topRow}>
        <View style={[styles.iconWrap, { backgroundColor: bg, borderRadius: radii.md }]}>
          <Icon name={icon} size={22} color={fg} />
        </View>
        {onPress ? <Icon name="chevron-right" size={18} color={colors.textMuted} /> : null}
      </View>
      <AppText variant="label" muted style={{ marginTop: spacing.md }} numberOfLines={1}>
        {title.toUpperCase()}
      </AppText>
      <AppText variant="bodyStrong" style={{ marginTop: spacing.xxs }} numberOfLines={2}>
        {value}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, minHeight: 126 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconWrap: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
});
