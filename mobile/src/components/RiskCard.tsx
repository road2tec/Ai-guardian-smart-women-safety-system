import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../theme';
import type { RiskAssessment } from '../types';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { Icon } from './Icon';

export interface RiskCardProps {
  assessment: RiskAssessment | null;
  loading?: boolean;
  disabled?: boolean;
  onRefresh: () => void;
}

export function RiskCard({ assessment, loading, disabled, onRefresh }: RiskCardProps) {
  const { colors, spacing, radii } = useAppTheme();

  const tone =
    assessment?.level === 'HIGH'
      ? { fg: colors.emergency, bg: colors.emergencyContainer }
      : assessment?.level === 'MODERATE'
        ? { fg: colors.warning, bg: colors.warningContainer }
        : { fg: colors.success, bg: colors.successContainer };

  return (
    <Card>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <AppText variant="label" muted>
            EXPLAINABLE RISK SCORE
          </AppText>
          <AppText variant="h3" style={{ marginTop: 2 }}>
            {assessment ? `${assessment.score} / 100` : 'Not assessed yet'}
          </AppText>
        </View>
        {assessment ? (
          <View style={[styles.badge, { backgroundColor: tone.bg, borderRadius: radii.pill }]}>
            <AppText variant="label" color={tone.fg}>
              {assessment.level}
            </AppText>
          </View>
        ) : null}
      </View>

      {assessment ? (
        <View style={{ marginTop: spacing.md }}>
          {assessment.factors.map(f => (
            <View key={f.name} style={styles.factorRow}>
              <Icon name="circle-small" size={20} color={colors.primary} />
              <AppText variant="caption" style={{ flex: 1 }}>
                <AppText variant="bodyStrong">{f.name}: </AppText>
                {f.description}
              </AppText>
            </View>
          ))}
          {assessment.recommendations.length > 0 ? (
            <AppText variant="caption" muted style={{ marginTop: spacing.sm }}>
              Tip: {assessment.recommendations[0]}
            </AppText>
          ) : null}
        </View>
      ) : (
        <AppText variant="caption" muted style={{ marginTop: spacing.xs }}>
          Checks time of day and solo travel signals. Never delays a manual SOS.
        </AppText>
      )}

      <Button
        variant="secondary"
        icon="brain"
        label={assessment ? 'Re-assess risk' : 'Check current risk'}
        loading={loading}
        disabled={disabled}
        onPress={onRefresh}
        style={{ marginTop: spacing.lg }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center' },
  badge: { paddingHorizontal: 12, paddingVertical: 5 },
  factorRow: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 4 },
});
