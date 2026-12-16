import React from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { AppText, Banner, Button, Card, Icon, Screen } from '../../components';
import { getEmergencyNumbers } from '../../constants/emergency';
import { openDialer } from '../../services/emergencyDialer';
import { useSettingsStore } from '../../store/settingsStore';
import { useSOSStore } from '../../store/useSOSStore';
import { useAppTheme } from '../../theme';

export function SOSActiveScreen({ onResolved }: { onResolved?: () => void }) {
  const { colors, spacing, radii } = useAppTheme();
  const countryCode = useSettingsStore(s => s.countryCode);
  const emergency = getEmergencyNumbers(countryCode);
  const { activeSos, offlineSmsTriggered, resolveSos } = useSOSStore();

  const confirmSafe = () => {
    Alert.alert("Mark yourself safe?", 'This will resolve the active SOS and stop live sharing.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: "I'm Safe",
        onPress: async () => {
          await resolveSos('User marked safe');
          onResolved?.();
        },
      },
    ]);
  };

  return (
    <Screen scroll tinted edges={['top', 'left', 'right']}>
      <Card style={{ marginTop: spacing.lg, borderColor: colors.emergency }}>
        <View style={styles.row}>
          <View style={[styles.badge, { backgroundColor: colors.emergencyContainer, borderRadius: radii.pill }]}>
            <Icon name="alarm-light" size={28} color={colors.emergency} />
          </View>
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <AppText variant="h2" color={colors.emergency}>
              SOS Active
            </AppText>
            <AppText variant="caption" muted>
              {activeSos ? `Triggered ${new Date(activeSos.createdAt).toLocaleTimeString()}` : 'Offline SOS mode'}
            </AppText>
          </View>
        </View>

        <Button
          variant="danger"
          icon="phone"
          label={`Call ${emergency.general} (${emergency.countryName})`}
          onPress={() => void openDialer(emergency.general)}
          style={{ marginTop: spacing.xl }}
        />

        {offlineSmsTriggered ? (
          <View style={{ marginTop: spacing.md }}>
            <Banner
              tone="warning"
              title="Offline SMS fallback opened"
              message="Network was unavailable; your device SMS composer was prepared with your last known coordinates."
            />
          </View>
        ) : null}
      </Card>

      {activeSos ? (
        <Card style={{ marginTop: spacing.lg }}>
          <AppText variant="h3" style={{ marginBottom: spacing.sm }}>
            Alert deliveries
          </AppText>
          {activeSos.deliveries.length === 0 ? (
            <AppText variant="caption" muted>
              No trusted contacts configured yet. Use the emergency dialer button above.
            </AppText>
          ) : (
            activeSos.deliveries.map(d => (
              <View key={d.id} style={[styles.deliveryRow, { borderBottomColor: colors.borderSubtle }]}>
                <View style={{ flex: 1 }}>
                  <AppText variant="bodyStrong">{d.contactName}</AppText>
                  <AppText variant="caption" muted>
                    {d.contactPhone} · {d.channel.toUpperCase()}
                  </AppText>
                </View>
                <View style={[styles.statusPill, { backgroundColor: colors.primaryContainer, borderRadius: radii.pill }]}>
                  <AppText variant="label" color={colors.primary}>
                    {d.status.toUpperCase()}
                  </AppText>
                </View>
              </View>
            ))
          )}

          <Button
            variant="outline"
            icon="shield-check"
            label="I'm Safe"
            onPress={confirmSafe}
            style={{ marginTop: spacing.xl }}
          />
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  badge: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  deliveryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4 },
});
