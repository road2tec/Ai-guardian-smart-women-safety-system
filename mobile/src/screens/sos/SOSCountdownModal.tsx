import React, { useEffect, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { AppText, Button, Card, Icon } from '../../components';
import { getEmergencyNumbers } from '../../constants/emergency';
import { openDialer } from '../../services/emergencyDialer';
import { useSettingsStore } from '../../store/settingsStore';
import { useAppTheme } from '../../theme';

export interface SOSCountdownModalProps {
  visible: boolean;
  seconds?: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export function SOSCountdownModal({
  visible,
  seconds = 5,
  onCancel,
  onConfirm,
}: SOSCountdownModalProps) {
  const { colors, spacing, radii } = useAppTheme();
  const countryCode = useSettingsStore(s => s.countryCode);
  const emergency = getEmergencyNumbers(countryCode);
  const [elapsed, setElapsed] = useState(0);
  const remaining = Math.max(0, seconds - elapsed);

  useEffect(() => {
    if (!visible) {
      return;
    }
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => undefined);

    let tick = 0;
    const timer = setInterval(() => {
      tick += 1;
      if (tick >= seconds) {
        clearInterval(timer);
        setElapsed(seconds);
        onConfirm();
        return;
      }
      setElapsed(tick);
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
    }, 1000);

    return () => {
      clearInterval(timer);
      setElapsed(0);
    };
  }, [onConfirm, seconds, visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <Card style={{ width: '90%', alignItems: 'center', paddingVertical: spacing.xxl }}>
          <View
            style={[
              styles.ring,
              { backgroundColor: colors.emergencyContainer, borderColor: colors.emergency, borderRadius: radii.pill },
            ]}>
            <AppText variant="display" color={colors.emergency}>
              {remaining}
            </AppText>
          </View>
          <AppText variant="h2" center style={{ marginTop: spacing.lg }}>
            Sending SOS alert
          </AppText>
          <AppText variant="caption" muted center style={{ marginTop: spacing.xs }}>
            Alerting your trusted contacts and starting live location when countdown reaches zero.
          </AppText>

          <View style={{ alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.xl }}>
            <Button
              variant="danger"
              icon="phone"
              label={`Call ${emergency.general} now`}
              onPress={() => void openDialer(emergency.general)}
            />
            <Button
              icon="alarm-light"
              label="Trigger immediately"
              onPress={onConfirm}
            />
            <Button variant="outline" label="Cancel SOS" onPress={onCancel} />
          </View>
          <View style={[styles.noteRow, { marginTop: spacing.md }]}>
            <Icon name="shield-check-outline" size={14} color={colors.textMuted} />
            <AppText variant="caption" muted style={{ marginLeft: 4 }}>
              Zero-delay dialer never waits for countdown.
            </AppText>
          </View>
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  ring: {
    width: 96,
    height: 96,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteRow: { flexDirection: 'row', alignItems: 'center' },
});
