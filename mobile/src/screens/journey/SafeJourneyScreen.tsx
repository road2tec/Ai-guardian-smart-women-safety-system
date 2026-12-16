import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Banner, Button, Card, Icon, Screen, TextField } from '../../components';
import { useAuthStore } from '../../store/authStore';
import { useContactsStore } from '../../store/useContactsStore';
import { useJourneyStore } from '../../store/useJourneyStore';
import { useSOSStore } from '../../store/useSOSStore';
import { useAppTheme } from '../../theme';

const ETAS = [15, 30, 45, 60] as const;

export function SafeJourneyScreen() {
  const { colors, spacing, radii } = useAppTheme();
  const sessionKind = useAuthStore(s => s.sessionKind);
  const contacts = useContactsStore(s => s.contacts);
  const triggerSos = useSOSStore(s => s.triggerSos);
  const { activeJourney, loading, error, hydrate, startJourney, checkIn, extend, complete } =
    useJourneyStore();

  const [destination, setDestination] = useState('');
  const [etaMinutes, setEtaMinutes] = useState<number>(30);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (sessionKind === 'authenticated') {
      void hydrate();
    }
  }, [hydrate, sessionKind]);

  const handleStart = async () => {
    if (destination.trim().length < 2) {
      setFormError('Enter where you are heading.');
      return;
    }
    setFormError(null);
    await startJourney({
      destinationLabel: destination.trim(),
      etaMinutes,
      checkInGraceMinutes: 5,
      sharedWithContactIds: contacts.map(c => c.id),
    });
    setDestination('');
  };

  return (
    <Screen scroll tinted edges={['top', 'left', 'right']}>
      <AppText variant="h1" style={{ marginTop: spacing.lg }}>
        Safe Journey
      </AppText>
      <AppText variant="caption" muted style={{ marginTop: spacing.xs }}>
        Set your expected arrival; contacts are alerted only if you miss check-in past the grace period.
      </AppText>

      {error ? (
        <View style={{ marginTop: spacing.md }}>
          <Banner tone="error" message={error} />
        </View>
      ) : null}

      {activeJourney ? (
        <Card style={{ marginTop: spacing.xl }}>
          <View style={styles.row}>
            <View style={[styles.badge, { backgroundColor: colors.primaryContainer, borderRadius: radii.pill }]}>
              <Icon name="map-marker-path" size={24} color={colors.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <AppText variant="label" color={colors.primary}>
                ACTIVE JOURNEY
              </AppText>
              <AppText variant="h3">{activeJourney.destinationLabel}</AppText>
              <AppText variant="caption" muted>
                Expected arrival: {new Date(activeJourney.expectedArrivalAt).toLocaleTimeString()}
              </AppText>
            </View>
          </View>

          <View style={{ gap: spacing.sm, marginTop: spacing.xl }}>
            <Button label="Arrived Safely" icon="check-circle-outline" onPress={() => void complete()} />
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <View style={{ flex: 1 }}>
                <Button variant="secondary" label="+10 Min" icon="clock-plus-outline" onPress={() => void extend(10)} />
              </View>
              <View style={{ flex: 1 }}>
                <Button variant="outline" label="Check in" icon="hand-okay" onPress={() => void checkIn()} />
              </View>
            </View>
            <Button
              variant="danger"
              label="Trigger SOS"
              icon="alarm-light"
              onPress={() =>
                void triggerSos({
                  triggerSource: 'manual',
                  consentForLiveLocation: true,
                  contacts,
                })
              }
            />
          </View>
        </Card>
      ) : (
        <Card style={{ marginTop: spacing.xl }}>
          <TextField
            label="Destination"
            icon="map-marker-outline"
            placeholder="Home / Hostel Gate"
            value={destination}
            onChangeText={setDestination}
            error={formError ?? undefined}
          />
          <AppText variant="label" muted style={{ marginBottom: spacing.xs }}>
            ESTIMATED TRAVEL TIME
          </AppText>
          <View style={[styles.chips, { gap: spacing.sm, marginBottom: spacing.xl }]}>
            {ETAS.map(m => {
              const active = etaMinutes === m;
              return (
                <Pressable
                  key={m}
                  onPress={() => setEtaMinutes(m)}
                  style={[
                    styles.chip,
                    {
                      borderRadius: radii.pill,
                      borderColor: active ? colors.primary : colors.border,
                      backgroundColor: active ? colors.primaryContainer : colors.backgroundAlt,
                    },
                  ]}>
                  <AppText variant="caption" color={active ? colors.primary : colors.text}>
                    {m} min
                  </AppText>
                </Pressable>
              );
            })}
          </View>
          <Button
            label="Start Safe Journey"
            icon="shield-check"
            loading={loading}
            disabled={sessionKind !== 'authenticated'}
            onPress={() => void handleStart()}
          />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  badge: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 8 },
});
