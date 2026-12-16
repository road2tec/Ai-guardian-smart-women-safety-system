import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { AppText, Banner, Button, Card, Icon, Screen } from '../../components';
import { useAuthStore } from '../../store/authStore';
import { useContactsStore } from '../../store/useContactsStore';
import { useLocationStore } from '../../store/useLocationStore';
import { useAppTheme } from '../../theme';

const DURATIONS: { label: string; minutes: number | null }[] = [
  { label: '15 min', minutes: 15 },
  { label: '30 min', minutes: 30 },
  { label: '1 hour', minutes: 60 },
  { label: 'Until stopped', minutes: null },
];

export function LiveLocationScreen() {
  const { colors, spacing, radii } = useAppTheme();
  const sessionKind = useAuthStore(s => s.sessionKind);
  const contacts = useContactsStore(s => s.contacts);
  const { activeSession, isTracking, startSharing, stopSharing, hydrate } = useLocationStore();

  const [durationMinutes, setDurationMinutes] = useState<number | null>(30);
  const [consentOpen, setConsentOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sessionKind === 'authenticated') {
      void hydrate();
    }
  }, [hydrate, sessionKind]);

  const confirmAndStart = async () => {
    setConsentOpen(false);
    setBusy(true);
    setError(null);
    try {
      await startSharing({
        durationMinutes,
        sharedWithContactIds: contacts.map(c => c.id),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to start live location sharing.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll tinted edges={['top', 'left', 'right']}>
      <AppText variant="h1" style={{ marginTop: spacing.lg }}>
        Live location
      </AppText>
      <AppText variant="caption" muted style={{ marginTop: spacing.xs }}>
        Consent-based sharing only. Never secret or covert.
      </AppText>

      {error ? (
        <View style={{ marginTop: spacing.md }}>
          <Banner tone="error" message={error} />
        </View>
      ) : null}

      {isTracking && activeSession ? (
        <Card style={{ marginTop: spacing.xl, borderColor: colors.success }}>
          <View style={styles.activeRow}>
            <View style={[styles.badge, { backgroundColor: colors.successContainer, borderRadius: radii.pill }]}>
              <Icon name="map-marker-check" size={24} color={colors.success} />
            </View>
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <AppText variant="h3" color={colors.success}>
                Live sharing active
              </AppText>
              <AppText variant="caption" muted>
                Started {new Date(activeSession.consentGrantedAt).toLocaleTimeString()}
              </AppText>
            </View>
          </View>

          {activeSession.lastLocation ? (
            <View
              style={[
                styles.coordsBox,
                { backgroundColor: colors.backgroundAlt, borderRadius: radii.md, marginTop: spacing.md },
              ]}>
              <AppText variant="label" muted>
                LAST RECORDED FIX
              </AppText>
              <AppText variant="bodyStrong" style={{ marginTop: 4 }}>
                {activeSession.lastLocation.lat.toFixed(5)}, {activeSession.lastLocation.lng.toFixed(5)}
              </AppText>
            </View>
          ) : null}

          <Button
            variant="danger"
            icon="stop-circle-outline"
            label="Stop Sharing"
            onPress={() => void stopSharing()}
            style={{ marginTop: spacing.xl }}
          />
        </Card>
      ) : (
        <Card style={{ marginTop: spacing.xl }}>
          <AppText variant="h3">Share duration</AppText>
          <View style={[styles.chips, { gap: spacing.sm, marginTop: spacing.md }]}>
            {DURATIONS.map(d => {
              const active = d.minutes === durationMinutes;
              return (
                <Pressable
                  key={d.label}
                  onPress={() => setDurationMinutes(d.minutes)}
                  style={[
                    styles.chip,
                    {
                      borderRadius: radii.pill,
                      borderColor: active ? colors.primary : colors.border,
                      backgroundColor: active ? colors.primaryContainer : colors.backgroundAlt,
                    },
                  ]}>
                  <AppText variant="caption" color={active ? colors.primary : colors.text}>
                    {d.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          <Banner
            tone="info"
            title="Explicit consent required"
            message="Android will display a persistent notification while sharing. You can stop in one tap at any time."
          />

          <Button
            label="Start live sharing"
            icon="map-marker-radius"
            loading={busy}
            disabled={sessionKind !== 'authenticated'}
            onPress={() => setConsentOpen(true)}
            style={{ marginTop: spacing.xl }}
          />
        </Card>
      )}

      <Modal visible={consentOpen} transparent animationType="fade" onRequestClose={() => setConsentOpen(false)}>
        <View style={[styles.modalCenter, { backgroundColor: colors.overlay }]}>
          <Card style={{ width: '90%' }}>
            <AppText variant="h2">Confirm location sharing</AppText>
            <AppText variant="body" muted style={{ marginTop: spacing.sm, lineHeight: 22 }}>
              Your live GPS coordinates will be shared only with your {contacts.length} trusted contact(s) until the timer expires or you tap Stop Sharing.
            </AppText>
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xl }}>
              <Button variant="outline" label="Cancel" fullWidth={false} onPress={() => setConsentOpen(false)} />
              <Button label="I consent & start" fullWidth={false} onPress={() => void confirmAndStart()} />
            </View>
          </Card>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  activeRow: { flexDirection: 'row', alignItems: 'center' },
  badge: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  coordsBox: { padding: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
  chip: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8 },
  modalCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
