import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Button, Card, GradientBackground, Icon, Screen, type IconName } from '../../components';
import type { PendingFeature, RootScreenProps } from '../../navigation/types';
import { useAppTheme } from '../../theme';

const FEATURES: Record<PendingFeature, { title: string; icon: IconName; phase: number; description: string }> = {
  contacts: {
    title: 'Trusted contacts',
    icon: 'account-group',
    phase: 3,
    description: 'Add, verify and prioritise the people who get your emergency alerts.',
  },
  location: {
    title: 'Live location',
    icon: 'map-marker-radius',
    phase: 3,
    description: 'Share your live location with chosen contacts, only while you allow it, with a persistent notification.',
  },
  assistant: {
    title: 'AI safety assistant & Voice SOS',
    icon: 'robot-happy',
    phase: 4,
    description: 'Ask safety questions and optionally arm a visible, on-device voice trigger for SOS.',
  },
  journey: {
    title: 'Safe journey',
    icon: 'map-marker-path',
    phase: 3,
    description: 'Set a destination and arrival time; your contacts are prompted only if you do not check in.',
  },
  history: {
    title: 'Emergency history',
    icon: 'history',
    phase: 3,
    description: 'Every SOS with its location, delivery attempts and confirmed deliveries.',
  },
  notifications: {
    title: 'Notifications',
    icon: 'bell-outline',
    phase: 3,
    description: 'Alerts from your safety circle, journey reminders and resolutions.',
  },
  risk: {
    title: 'AI risk assessment',
    icon: 'brain',
    phase: 4,
    description: 'An explainable risk score with the signals behind it. It never delays a manual SOS.',
  },
  forgotPassword: {
    title: 'Reset password',
    icon: 'lock-reset',
    phase: 3,
    description: 'Get a one-time code by email and choose a new password.',
  },
};

function PendingBody({ feature, onBack }: { feature: PendingFeature; onBack?: () => void }) {
  const { colors, spacing, radii } = useAppTheme();
  const f = FEATURES[feature];
  return (
    <View style={styles.center} testID={`pending-${feature}`}>
      <View style={[styles.halo, { backgroundColor: colors.primaryContainer }]}>
        <GradientBackground style={styles.badge} borderRadius={radii.xl}>
          <View style={styles.centered}>
            <Icon name={f.icon} size={42} color="#FFFFFF" />
          </View>
        </GradientBackground>
      </View>
      <View style={[styles.phasePill, { backgroundColor: colors.primaryContainer, borderRadius: radii.pill, marginTop: spacing.xl }]}>
        <Icon name="progress-wrench" size={14} color={colors.primary} />
        <AppText variant="label" color={colors.primary} style={{ marginLeft: spacing.xs }}>
          PHASE {f.phase} ROADMAP
        </AppText>
      </View>
      <AppText variant="h1" center style={{ marginTop: spacing.md }} accessibilityRole="header">
        {f.title}
      </AppText>
      <AppText variant="body" muted center style={{ marginTop: spacing.sm, lineHeight: 22 }}>
        {f.description}
      </AppText>
      <Card tone="tinted" style={{ marginTop: spacing.xxl, alignSelf: 'stretch' }}>
        <View style={styles.row}>
          <Icon name="shield-check-outline" size={20} color={colors.primary} />
          <AppText variant="bodyStrong" color={colors.primary} style={{ marginLeft: spacing.sm }}>
            Arrives in development Phase {f.phase}
          </AppText>
        </View>
        <AppText variant="caption" muted style={{ marginTop: spacing.xs, lineHeight: 19 }}>
          This feature requires the Phase {f.phase} backend/native services, so it is not active yet. Nothing on this screen is simulated.
        </AppText>
      </Card>
      {onBack ? (
        <Button
          variant="outline"
          icon="arrow-left"
          label="Go back"
          onPress={onBack}
          style={{ marginTop: spacing.xl }}
        />
      ) : null}
    </View>
  );
}

/** Stack screen (opened with a feature param). */
export function FeaturePendingScreen({ route, navigation }: RootScreenProps<'FeaturePending'>) {
  const { colors, spacing } = useAppTheme();
  return (
    <Screen>
      <Pressable
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={8}
        style={[styles.back, { marginTop: spacing.sm }]}>
        <Icon name="arrow-left" size={24} color={colors.text} />
      </Pressable>
      <PendingBody feature={route.params.feature} onBack={() => navigation.goBack()} />
    </Screen>
  );
}

/** Tab content for features not yet built. */
export function PendingTab({ feature }: { feature: PendingFeature }) {
  return (
    <Screen edges={['top', 'left', 'right']}>
      <PendingBody feature={feature} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 32 },
  halo: { width: 112, height: 112, borderRadius: 34, alignItems: 'center', justifyContent: 'center' },
  badge: { width: 92, height: 92 },
  phasePill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 5 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  back: { width: 48, height: 48, justifyContent: 'center' },
});
