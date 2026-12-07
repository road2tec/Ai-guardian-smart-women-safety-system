import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, GradientBackground, Icon, Logo } from '../../components';
import { useAppTheme } from '../../theme';

export interface AuthHeaderProps {
  title: string;
  subtitle: string;
  onBack?: () => void;
}

export function AuthHeader({ title, subtitle, onBack }: AuthHeaderProps) {
  const { spacing, radii } = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <GradientBackground
      style={[styles.header, { paddingTop: insets.top + spacing.lg, paddingHorizontal: spacing.xxl }]}>
      <View style={[styles.blob, styles.blobA]} />
      <View style={[styles.blob, styles.blobB]} />
      <View style={styles.topRow}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={8}
            style={[styles.backBtn, { borderRadius: radii.pill }]}>
            <Icon name="arrow-left" size={22} color="#FFFFFF" />
          </Pressable>
        ) : (
          <Logo size={54} inverted />
        )}
        {onBack ? <Logo size={44} inverted /> : null}
      </View>
      <AppText variant="h1" color="#FFFFFF" style={{ marginTop: spacing.lg }} accessibilityRole="header">
        {title}
      </AppText>
      <AppText variant="body" color="rgba(255,255,255,0.9)" style={{ marginTop: spacing.xs }}>
        {subtitle}
      </AppText>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  header: { paddingBottom: 64, borderBottomLeftRadius: 36, borderBottomRightRadius: 36 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: {
    width: 44,
    height: 44,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  blob: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.10)', borderRadius: 999 },
  blobA: { width: 220, height: 220, top: -60, right: -70 },
  blobB: { width: 120, height: 120, bottom: -30, left: -30 },
});
