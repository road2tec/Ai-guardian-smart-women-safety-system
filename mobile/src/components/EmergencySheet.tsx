import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getEmergencyNumbers } from '../constants/emergency';
import { openDialer } from '../services/emergencyDialer';
import { useSettingsStore } from '../store/settingsStore';
import { useAppTheme } from '../theme';
import { AppText } from './AppText';
import { Banner } from './Banner';
import { Button } from './Button';
import { Icon } from './Icon';

export interface EmergencySheetProps {
  visible: boolean;
  onClose: () => void;
}

/**
 * Emergency options available in this build. Every call goes through the
 * system dialer, so the user confirms it. No AI or network step comes before it.
 */
export function EmergencySheet({ visible, onClose }: EmergencySheetProps) {
  const { colors, spacing, radii } = useAppTheme();
  const insets = useSafeAreaInsets();
  const countryCode = useSettingsStore(s => s.countryCode);
  const numbers = getEmergencyNumbers(countryCode);
  const [error, setError] = useState<string | null>(null);

  const dial = async (number: string) => {
    setError(null);
    const result = await openDialer(number);
    if (!result.ok) {
      setError(result.reason);
    }
  };

  const secondary = [
    numbers.police && { label: 'Police', number: numbers.police, icon: 'police-badge' as const },
    numbers.ambulance && { label: 'Ambulance', number: numbers.ambulance, icon: 'ambulance' as const },
    numbers.womenHelpline && {
      label: 'Women helpline',
      number: numbers.womenHelpline,
      icon: 'face-woman' as const,
    },
  ].filter(Boolean) as { label: string; number: string; icon: 'police-badge' | 'ambulance' | 'face-woman' }[];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose} accessibilityLabel="Close emergency options" />
      <View
        testID="emergency-sheet"
        accessibilityViewIsModal
        style={[
          styles.sheet,
          {
            backgroundColor: colors.surface,
            borderTopLeftRadius: radii.xl,
            borderTopRightRadius: radii.xl,
            padding: spacing.xxl,
            paddingBottom: spacing.xxl + insets.bottom,
          },
        ]}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <View style={styles.headerRow}>
          <View style={[styles.badge, { backgroundColor: colors.emergencyContainer }]}>
            <Icon name="alarm-light" size={26} color={colors.emergency} />
          </View>
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <AppText variant="h2">Emergency options</AppText>
            <View style={styles.countryRow}>
              <View style={[styles.countryPill, { backgroundColor: colors.primaryContainer, borderRadius: radii.pill }]}>
                <Icon name="map-marker-outline" size={12} color={colors.primary} />
                <AppText variant="label" color={colors.primary} style={{ marginLeft: 4, fontSize: 11 }}>
                  {numbers.countryName}
                </AppText>
              </View>
              <AppText variant="caption" muted style={{ marginLeft: spacing.xs }}>
                Change in Profile
              </AppText>
            </View>
          </View>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Dismiss emergency sheet"
            hitSlop={8}
            style={[styles.closeBtn, { backgroundColor: colors.backgroundAlt, borderRadius: radii.pill }]}>
            <Icon name="close" size={20} color={colors.textMuted} />
          </Pressable>
        </View>

        <Button
          testID="call-emergency"
          variant="danger"
          icon="phone"
          label={`Call ${numbers.general}`}
          accessibilityHint={`Opens your phone dialer with ${numbers.general} filled in`}
          onPress={() => dial(numbers.general)}
          style={{ marginTop: spacing.xl }}
        />

        <AppText variant="caption" muted center style={{ marginTop: spacing.xs }}>
          Opens your system phone dialer so you confirm before calling.
        </AppText>

        {secondary.length > 0 ? (
          <View style={[styles.chips, { marginTop: spacing.md, gap: spacing.sm }]}>
            {secondary.map(s => (
              <Pressable
                key={s.label}
                onPress={() => dial(s.number)}
                accessibilityRole="button"
                accessibilityLabel={`Call ${s.label} ${s.number}`}
                android_ripple={{ color: colors.primaryContainer }}
                style={({ pressed }) => [
                  styles.chip,
                  {
                    borderColor: colors.border,
                    borderRadius: radii.md,
                    padding: spacing.md,
                    backgroundColor: pressed ? colors.primaryContainer : colors.backgroundAlt,
                  },
                ]}>
                <View style={styles.chipTop}>
                  <Icon name={s.icon} size={20} color={colors.primary} />
                  <Icon name="phone-outgoing-outline" size={14} color={colors.textMuted} />
                </View>
                <AppText variant="caption" muted style={{ marginTop: spacing.xs }} numberOfLines={1}>
                  {s.label}
                </AppText>
                <AppText variant="bodyStrong">{s.number}</AppText>
              </Pressable>
            ))}
          </View>
        ) : null}

        {error ? (
          <View style={{ marginTop: spacing.md }}>
            <Banner tone="error" message={error} />
          </View>
        ) : null}

        <View style={{ marginTop: spacing.lg }}>
          <Banner
            tone="warning"
            title="Contact alerts are not active yet"
            message="This build can't alert trusted contacts, count down, or share your live location yet. Those arrive with the backend release. For now, call the emergency number above."
          />
        </View>

        <Button variant="ghost" label="Close" onPress={onClose} style={{ marginTop: spacing.sm }} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  handle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, marginBottom: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  badge: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  countryRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  countryPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 2 },
  closeBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row' },
  chip: { flex: 1, borderWidth: 1, alignItems: 'flex-start', minHeight: 48 },
  chipTop: { flexDirection: 'row', width: '100%', justifyContent: 'space-between', alignItems: 'center' },
});
