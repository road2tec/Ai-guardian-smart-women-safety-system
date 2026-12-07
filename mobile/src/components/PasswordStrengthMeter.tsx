import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../theme';
import { passwordStrength } from '../utils/validation';
import { AppText } from './AppText';
import { Icon } from './Icon';

const LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'] as const;

export function PasswordStrengthMeter({ password }: { password: string }) {
  const { colors, spacing, radii } = useAppTheme();
  const score = passwordStrength(password);
  if (!password) {
    return null;
  }
  const barColors = [colors.border, colors.emergency, colors.warning, colors.primary, colors.success];
  const activeColor = barColors[score];

  const rules = [
    { ok: password.length >= 8, label: '8+ chars' },
    { ok: /[a-z]/.test(password) && /[A-Z]/.test(password), label: 'Upper & lower' },
    { ok: /\d/.test(password), label: 'Number' },
    { ok: /[^A-Za-z0-9]/.test(password), label: 'Symbol' },
  ];

  return (
    <View
      style={{ marginTop: -spacing.sm, marginBottom: spacing.lg }}
      accessible
      accessibilityLabel={`Password strength: ${LABELS[score] || 'too short'}`}>
      <View style={styles.headerRow}>
        <AppText variant="caption" color={score >= 3 ? activeColor : colors.textMuted}>
          {LABELS[score] ? `Strength: ${LABELS[score]}` : 'Too short'}
        </AppText>
      </View>
      <View style={[styles.row, { marginTop: spacing.xs }]}>
        {[1, 2, 3, 4].map(i => (
          <View
            key={i}
            style={[styles.bar, { backgroundColor: i <= score ? activeColor : colors.border }]}
          />
        ))}
      </View>
      <View style={[styles.pills, { marginTop: spacing.sm, gap: spacing.xs }]}>
        {rules.map(rule => (
          <View
            key={rule.label}
            style={[
              styles.pill,
              {
                borderRadius: radii.pill,
                backgroundColor: rule.ok ? colors.successContainer : colors.backgroundAlt,
              },
            ]}>
            <Icon
              name={rule.ok ? 'check-circle' : 'circle-outline'}
              size={12}
              color={rule.ok ? colors.success : colors.textMuted}
            />
            <AppText
              variant="label"
              color={rule.ok ? colors.success : colors.textMuted}
              style={{ marginLeft: 4, fontSize: 11 }}>
              {rule.label}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  row: { flexDirection: 'row', gap: 6 },
  bar: { flex: 1, height: 5, borderRadius: 3 },
  pills: { flexDirection: 'row', flexWrap: 'wrap' },
  pill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3 },
});
