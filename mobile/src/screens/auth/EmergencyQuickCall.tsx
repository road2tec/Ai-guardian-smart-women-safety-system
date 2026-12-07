import React, { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { AppText, EmergencySheet, Icon } from '../../components';
import { getEmergencyNumbers } from '../../constants/emergency';
import { useSettingsStore } from '../../store/settingsStore';
import { useAppTheme } from '../../theme';

/** Emergency help is reachable before sign-in too. */
export function EmergencyQuickCall() {
  const { colors, radii, spacing } = useAppTheme();
  const countryCode = useSettingsStore(s => s.countryCode);
  const { general } = getEmergencyNumbers(countryCode);
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        testID="auth-emergency"
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`In danger? Emergency options, call ${general}`}
        style={({ pressed }) => [
          styles.row,
          {
            backgroundColor: colors.emergencyContainer,
            borderRadius: radii.pill,
            paddingHorizontal: spacing.lg,
            opacity: pressed ? 0.8 : 1,
          },
        ]}>
        <Icon name="alarm-light" size={18} color={colors.emergency} />
        <AppText variant="bodyStrong" color={colors.emergency} style={{ marginLeft: spacing.sm }}>
          In danger? Call {general}
        </AppText>
      </Pressable>
      <EmergencySheet visible={open} onClose={() => setOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', minHeight: 48 },
});
