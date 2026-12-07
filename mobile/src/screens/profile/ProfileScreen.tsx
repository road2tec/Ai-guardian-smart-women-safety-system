import React from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { AppText, Button, Card, GradientBackground, Icon, Screen, type IconName } from '../../components';
import { EMERGENCY_NUMBERS, getEmergencyNumbers } from '../../constants/emergency';
import { config } from '../../constants/config';
import { useAuthStore } from '../../store/authStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useAppTheme } from '../../theme';
import type { ThemeMode } from '../../types';
import { initials } from '../../utils/format';

const THEME_OPTIONS: { mode: ThemeMode; label: string; icon: IconName }[] = [
  { mode: 'system', label: 'System', icon: 'theme-light-dark' },
  { mode: 'light', label: 'Light', icon: 'white-balance-sunny' },
  { mode: 'dark', label: 'Dark', icon: 'weather-night' },
];

function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; icon?: IconName }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const { colors, radii, spacing } = useAppTheme();
  return (
    <View style={[styles.segment, { backgroundColor: colors.backgroundAlt, borderRadius: radii.md }]}>
      {options.map(o => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            accessibilityLabel={o.label}
            style={[
              styles.segmentItem,
              { borderRadius: radii.sm, backgroundColor: active ? colors.primary : 'transparent' },
            ]}>
            {o.icon ? <Icon name={o.icon} size={18} color={active ? colors.onPrimary : colors.textMuted} /> : null}
            <AppText
              variant="caption"
              color={active ? colors.onPrimary : colors.textMuted}
              style={{ marginLeft: o.icon ? spacing.xs : 0 }}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ProfileScreen() {
  const { colors, spacing, radii } = useAppTheme();
  const user = useAuthStore(s => s.user);
  const sessionKind = useAuthStore(s => s.sessionKind);
  const logout = useAuthStore(s => s.logout);
  const themeMode = useSettingsStore(s => s.themeMode);
  const setThemeMode = useSettingsStore(s => s.setThemeMode);
  const countryCode = useSettingsStore(s => s.countryCode);
  const setCountryCode = useSettingsStore(s => s.setCountryCode);

  const activeNumbers = getEmergencyNumbers(countryCode);

  const confirmLogout = () =>
    Alert.alert('Sign out?', 'You can still call emergency numbers from the sign-in screen.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => logout() },
    ]);

  return (
    <Screen scroll tinted edges={['top', 'left', 'right']}>
      <View testID="profile-screen">
        <GradientBackground
          borderRadius={radii.card}
          style={[styles.heroCard, { marginTop: spacing.lg, padding: spacing.xl }]}>
        <View style={styles.heroRow}>
          <View style={[styles.avatar, { borderRadius: radii.pill }]}>
            <AppText variant="h1" color={colors.primary}>
              {initials(user?.fullName)}
            </AppText>
          </View>
          <View style={{ flex: 1, marginLeft: spacing.lg }}>
            <AppText variant="h2" color="#FFFFFF" numberOfLines={1}>
              {user?.fullName ?? (sessionKind === 'preview' ? 'Guest (preview)' : 'Your profile')}
            </AppText>
            {user ? (
              <AppText variant="caption" color="rgba(255,255,255,0.88)" numberOfLines={1}>
                {user.email}
              </AppText>
            ) : null}
            {user ? (
              <AppText variant="caption" color="rgba(255,255,255,0.88)" numberOfLines={1}>
                {user.phone}
              </AppText>
            ) : (
              <View style={[styles.sessionBadge, { borderRadius: radii.pill, marginTop: spacing.xs }]}>
                <Icon name="eye-outline" size={13} color="#FFFFFF" />
                <AppText variant="label" color="#FFFFFF" style={{ marginLeft: 4, fontSize: 11 }}>
                  Development preview
                </AppText>
              </View>
            )}
          </View>
        </View>
        </GradientBackground>
      </View>

      <AppText variant="h3" style={{ marginTop: spacing.xxl, marginBottom: spacing.sm }}>
        Appearance
      </AppText>
      <Card>
        <Segmented
          options={THEME_OPTIONS.map(t => ({ value: t.mode, label: t.label, icon: t.icon }))}
          value={themeMode}
          onChange={setThemeMode}
        />
      </Card>

      <AppText variant="h3" style={{ marginTop: spacing.xl, marginBottom: spacing.sm }}>
        Emergency number region
      </AppText>
      <Card>
        <View style={[styles.wrap, { gap: spacing.sm }]}>
          {Object.values(EMERGENCY_NUMBERS).map(n => {
            const active = n.countryCode === countryCode;
            return (
              <Pressable
                key={n.countryCode}
                onPress={() => setCountryCode(n.countryCode)}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`${n.countryName}, emergency number ${n.general}`}
                style={[
                  styles.chip,
                  {
                    borderRadius: radii.pill,
                    borderColor: active ? colors.primary : colors.border,
                    backgroundColor: active ? colors.primaryContainer : 'transparent',
                  },
                ]}>
                <AppText variant="caption" color={active ? colors.primary : colors.text}>
                  {n.countryName} · {n.general}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <View
          style={[
            styles.activeSummary,
            { backgroundColor: colors.backgroundAlt, borderRadius: radii.md, marginTop: spacing.md, padding: spacing.md },
          ]}>
          <AppText variant="label" muted>
            ACTIVE NUMBERS FOR {activeNumbers.countryName.toUpperCase()}
          </AppText>
          <AppText variant="caption" style={{ marginTop: spacing.xs }}>
            General: {activeNumbers.general}
            {activeNumbers.police ? `  ·  Police: ${activeNumbers.police}` : ''}
            {activeNumbers.ambulance ? `  ·  Ambulance: ${activeNumbers.ambulance}` : ''}
            {activeNumbers.womenHelpline ? `  ·  Women: ${activeNumbers.womenHelpline}` : ''}
          </AppText>
        </View>
      </Card>

      <AppText variant="h3" style={{ marginTop: spacing.xl, marginBottom: spacing.sm }}>
        Safety & privacy promise
      </AppText>
      <Card tone="tinted">
        <View style={styles.promiseRow}>
          <Icon name="shield-check-outline" size={20} color={colors.primary} />
          <AppText variant="caption" style={{ flex: 1, marginLeft: spacing.sm, lineHeight: 19 }}>
            Manual SOS calls always go straight to your system dialer with zero AI or network delay. Location is shared only with your consent.
          </AppText>
        </View>
      </Card>

      <Button
        variant="outline"
        icon="logout"
        label={sessionKind === 'preview' ? 'Exit preview' : 'Sign out'}
        onPress={sessionKind === 'preview' ? () => logout() : confirmLogout}
        style={{ marginTop: spacing.xxl }}
        testID="logout"
      />
      <AppText variant="caption" muted center style={{ marginTop: spacing.lg, marginBottom: spacing.lg }}>
        {config.appName} v{config.appVersion}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: { overflow: 'hidden' },
  heroRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 68,
    height: 68,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  segment: { flexDirection: 'row', padding: 4 },
  segmentItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 44 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { borderWidth: 1, paddingHorizontal: 12, minHeight: 40, justifyContent: 'center' },
  activeSummary: {},
  promiseRow: { flexDirection: 'row', alignItems: 'flex-start' },
});
