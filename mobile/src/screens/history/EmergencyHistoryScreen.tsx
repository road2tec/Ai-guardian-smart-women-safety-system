import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Banner, Card, Icon, Screen } from '../../components';
import type { RootScreenProps } from '../../navigation/types';
import { useAuthStore } from '../../store/authStore';
import { useJourneyStore } from '../../store/useJourneyStore';
import { useSOSStore } from '../../store/useSOSStore';
import { useAppTheme } from '../../theme';

type Filter = 'all' | 'sos' | 'journeys';

export function EmergencyHistoryScreen({ navigation }: RootScreenProps<'EmergencyHistory'>) {
  const { colors, spacing, radii } = useAppTheme();
  const sessionKind = useAuthStore(s => s.sessionKind);
  const { history: sosHistory, fetchHistory: fetchSos } = useSOSStore();
  const { history: journeyHistory, fetchHistory: fetchJourneys } = useJourneyStore();
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    if (sessionKind === 'authenticated') {
      void fetchSos();
      void fetchJourneys();
    }
  }, [fetchJourneys, fetchSos, sessionKind]);

  return (
    <Screen scroll tinted edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={8} accessibilityRole="button" accessibilityLabel="Go back">
          <Icon name="arrow-left" size={24} color={colors.text} />
        </Pressable>
        <AppText variant="h2" style={{ marginLeft: spacing.md }}>
          Safety History
        </AppText>
      </View>

      <View style={[styles.tabs, { gap: spacing.xs, marginTop: spacing.md }]}>
        {(['all', 'sos', 'journeys'] as Filter[]).map(f => {
          const active = filter === f;
          return (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[
                styles.tab,
                {
                  borderRadius: radii.pill,
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}>
              <AppText variant="caption" color={active ? colors.onPrimary : colors.text}>
                {f === 'all' ? 'All' : f === 'sos' ? 'SOS Events' : 'Safe Journeys'}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {sessionKind === 'preview' ? (
        <View style={{ marginTop: spacing.lg }}>
          <Banner
            tone="info"
            title="Sign in to view history"
            message="Emergency and Safe Journey logs are stored securely on your account."
          />
        </View>
      ) : null}

      {(filter === 'all' || filter === 'sos') &&
        sosHistory.map(ev => (
          <Card key={ev.id} style={{ marginTop: spacing.md }}>
            <View style={styles.row}>
              <Icon name="alarm-light" size={20} color={colors.emergency} />
              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <AppText variant="bodyStrong">SOS ({ev.triggerType})</AppText>
                <AppText variant="caption" muted>
                  {new Date(ev.createdAt).toLocaleString()} · {ev.deliveries.length} alert(s)
                </AppText>
              </View>
              <AppText variant="label" color={ev.status === 'resolved' ? colors.success : colors.emergency}>
                {ev.status.toUpperCase()}
              </AppText>
            </View>
          </Card>
        ))}

      {(filter === 'all' || filter === 'journeys') &&
        journeyHistory.map(j => (
          <Card key={j.id} style={{ marginTop: spacing.md }}>
            <View style={styles.row}>
              <Icon name="map-marker-path" size={20} color={colors.primary} />
              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <AppText variant="bodyStrong">{j.destinationLabel}</AppText>
                <AppText variant="caption" muted>
                  {new Date(j.createdAt).toLocaleString()}
                </AppText>
              </View>
              <AppText variant="label" color={colors.primary}>
                {j.status.toUpperCase()}
              </AppText>
            </View>
          </Card>
        ))}

      {sosHistory.length === 0 && journeyHistory.length === 0 && sessionKind === 'authenticated' ? (
        <Card tone="tinted" style={{ marginTop: spacing.xl, alignItems: 'center' }}>
          <AppText variant="bodyStrong">No events recorded yet</AppText>
          <AppText variant="caption" muted style={{ marginTop: 4 }}>
            SOS alerts and Safe Journeys will appear here.
          </AppText>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  tabs: { flexDirection: 'row' },
  tab: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center' },
});
