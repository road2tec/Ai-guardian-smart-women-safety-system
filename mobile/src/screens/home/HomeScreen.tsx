import React, { useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppText,
  Banner,
  Card,
  EmergencySheet,
  GradientBackground,
  Icon,
  QuickAction,
  SOSButton,
  StatusTile,
} from '../../components';
import { getEmergencyNumbers } from '../../constants/emergency';
import type { TabScreenProps } from '../../navigation/types';
import { useAuthStore } from '../../store/authStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useAppTheme } from '../../theme';
import { firstName, greetingFor, initials } from '../../utils/format';

export function HomeScreen({ navigation }: TabScreenProps<'Home'>) {
  const { colors, spacing, radii } = useAppTheme();
  const insets = useSafeAreaInsets();
  const user = useAuthStore(s => s.user);
  const sessionKind = useAuthStore(s => s.sessionKind);
  const profileStale = useAuthStore(s => s.profileStale);
  const countryCode = useSettingsStore(s => s.countryCode);
  const [sheetOpen, setSheetOpen] = useState(false);

  const name = firstName(user?.fullName);
  const numbers = getEmergencyNumbers(countryCode);

  return (
    <View style={[styles.fill, { backgroundColor: colors.backgroundAlt }]} testID="home-screen">
      <StatusBar barStyle="light-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacing.huge }}>
        {/* Header */}
        <GradientBackground
          style={[
            styles.header,
            { paddingTop: insets.top + spacing.lg, paddingHorizontal: spacing.xl },
          ]}>
          <View style={[styles.blob, { width: 240, height: 240, top: -90, right: -80 }]} />
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => navigation.navigate('Profile')}
              accessibilityRole="button"
              accessibilityLabel="Open profile"
              style={[styles.avatar, { borderRadius: radii.pill }]}>
              <AppText variant="h3" color={colors.primary}>
                {initials(user?.fullName)}
              </AppText>
            </Pressable>
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <AppText variant="caption" color="rgba(255,255,255,0.85)">
                {greetingFor()}
              </AppText>
              <AppText variant="h2" color="#FFFFFF" numberOfLines={1} accessibilityRole="header">
                {name ?? (sessionKind === 'preview' ? 'Guest (preview)' : 'Welcome')}
              </AppText>
            </View>
            <Pressable
              onPress={() => navigation.navigate('Profile')}
              accessibilityRole="button"
              accessibilityLabel={`Emergency region ${numbers.countryName}, ${numbers.general}. Open profile to change.`}
              hitSlop={6}
              style={[styles.regionBtn, { borderRadius: radii.pill, marginRight: spacing.xs }]}>
              <Icon name="phone-alert-outline" size={15} color="#FFFFFF" />
              <AppText variant="label" color="#FFFFFF" style={{ marginLeft: 4 }}>
                {numbers.countryCode} · {numbers.general}
              </AppText>
            </Pressable>
            <Pressable
              onPress={() => navigation.navigate('FeaturePending', { feature: 'notifications' })}
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              hitSlop={8}
              style={[styles.iconBtn, { borderRadius: radii.pill }]}>
              <Icon name="bell-outline" size={22} color="#FFFFFF" />
            </Pressable>
          </View>

          <View style={[styles.statusPill, { borderRadius: radii.pill, marginTop: spacing.lg }]}>
            <View style={[styles.dot, { backgroundColor: '#FFFFFF' }]} />
            <AppText variant="caption" color="#FFFFFF" style={{ marginLeft: spacing.sm }}>
              Location sharing is off · private by default
            </AppText>
          </View>
        </GradientBackground>

        <View style={{ paddingHorizontal: spacing.xl }}>
          {/* SOS card */}
          <Card
            style={[
              styles.sosCard,
              {
                marginTop: -56,
                paddingVertical: spacing.xl,
                borderColor: colors.emergencyContainer,
              },
            ]}>
            <SOSButton onPress={() => setSheetOpen(true)} size={164} />
            <AppText variant="h3" center style={{ marginTop: spacing.xs }}>
              Need help right now?
            </AppText>
            <AppText variant="caption" muted center style={{ marginTop: spacing.xxs, paddingHorizontal: spacing.sm }}>
              Tap SOS to call {numbers.general} ({numbers.countryName}) or choose Police, Ambulance & Helpline.
            </AppText>
          </Card>

          {sessionKind === 'preview' ? (
            <View style={{ marginTop: spacing.lg }}>
              <Banner
                tone="info"
                title="Preview mode (development build)"
                message="You are not signed in. Contact, location and alert features need a backend account."
              />
            </View>
          ) : profileStale ? (
            <View style={{ marginTop: spacing.lg }}>
              <Banner
                tone="warning"
                message="Couldn't refresh your profile, possibly because you're offline. Emergency calling still works."
              />
            </View>
          ) : null}

          {/* Status */}
          <AppText variant="h3" style={{ marginTop: spacing.xxl, marginBottom: spacing.md }}>
            Safety status
          </AppText>
          <View style={[styles.grid, { gap: spacing.md }]}>
            <StatusTile
              icon="map-marker-off-outline"
              title="Live location"
              value="Not sharing"
              tone="neutral"
              onPress={() => navigation.navigate('Location')}
              testID="tile-location"
            />
            <StatusTile
              icon="brain"
              title="AI safety"
              value="No assessment yet"
              tone="info"
              onPress={() => navigation.navigate('FeaturePending', { feature: 'risk' })}
              testID="tile-ai"
            />
          </View>
          <View style={[styles.grid, { gap: spacing.md, marginTop: spacing.md }]}>
            <StatusTile
              icon="account-heart-outline"
              title="Trusted contacts"
              value="Add your first contact"
              tone="warning"
              onPress={() => navigation.navigate('Contacts')}
              testID="tile-contacts"
            />
            <StatusTile
              icon="microphone-off"
              title="Voice SOS"
              value="Off"
              tone="neutral"
              onPress={() => navigation.navigate('FeaturePending', { feature: 'assistant' })}
              testID="tile-voice"
            />
          </View>

          {/* Quick actions */}
          <AppText variant="h3" style={{ marginTop: spacing.xxl, marginBottom: spacing.sm }}>
            Quick actions
          </AppText>
          <Card style={{ paddingHorizontal: spacing.xs }}>
            <View style={styles.actions}>
              <QuickAction icon="account-group" label="Contacts" onPress={() => navigation.navigate('Contacts')} />
              <QuickAction
                icon="map-marker-path"
                label="Safe journey"
                accent="secondary"
                onPress={() => navigation.navigate('FeaturePending', { feature: 'journey' })}
              />
              <QuickAction icon="crosshairs-gps" label="Live location" onPress={() => navigation.navigate('Location')} />
              <QuickAction
                icon="history"
                label="History"
                accent="secondary"
                onPress={() => navigation.navigate('FeaturePending', { feature: 'history' })}
              />
            </View>
          </Card>

          {/* Assistant teaser */}
          <Card
            tone="tinted"
            style={{ marginTop: spacing.xl }}
            onPress={() => navigation.navigate('Assistant')}
            accessibilityLabel="Open AI safety assistant">
            <View style={styles.assistantRow}>
              <GradientBackground style={styles.assistantIcon} borderRadius={radii.lg}>
                <View style={styles.centered}>
                  <Icon name="robot-happy-outline" size={26} color="#FFFFFF" />
                </View>
              </GradientBackground>
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <AppText variant="bodyStrong">Ask the safety assistant</AppText>
                <AppText variant="caption" muted>
                  “What should I do if someone is following me?”
                </AppText>
              </View>
              <Icon name="chevron-right" size={24} color={colors.textMuted} />
            </View>
            <View style={[styles.promptRow, { marginTop: spacing.md, gap: spacing.xs }]}>
              <View style={[styles.promptChip, { backgroundColor: colors.surface, borderRadius: radii.pill }]}>
                <AppText variant="label" color={colors.primary} style={{ fontSize: 11 }}>
                  Walking alone at night
                </AppText>
              </View>
              <View style={[styles.promptChip, { backgroundColor: colors.surface, borderRadius: radii.pill }]}>
                <AppText variant="label" color={colors.secondary} style={{ fontSize: 11 }}>
                  Check route risk
                </AppText>
              </View>
            </View>
          </Card>
        </View>
      </ScrollView>

      <EmergencySheet visible={sheetOpen} onClose={() => setSheetOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: { paddingBottom: 80, borderBottomLeftRadius: 36, borderBottomRightRadius: 36 },
  blob: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: 999 },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 48,
    height: 48,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  regionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 10,
    minHeight: 36,
  },
  iconBtn: {
    width: 44,
    height: 44,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  sosCard: { alignItems: 'center' },
  grid: { flexDirection: 'row' },
  actions: { flexDirection: 'row', flexWrap: 'wrap' },
  assistantRow: { flexDirection: 'row', alignItems: 'center' },
  promptRow: { flexDirection: 'row', flexWrap: 'wrap' },
  promptChip: { paddingHorizontal: 10, paddingVertical: 5 },
  assistantIcon: { width: 52, height: 52 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
