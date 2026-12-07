import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { AppText, GradientBackground, Icon, Logo } from '../../components';
import { useAppTheme } from '../../theme';

export function SplashScreen() {
  const { spacing, radii } = useAppTheme();
  const logo = useSharedValue(0);
  const text = useSharedValue(0);
  const glow = useSharedValue(0);

  useEffect(() => {
    logo.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.back(1.6)) });
    text.value = withDelay(350, withTiming(1, { duration: 600 }));
    glow.value = withRepeat(
      withSequence(withTiming(1, { duration: 1100 }), withTiming(0, { duration: 1100 })),
      -1,
    );
  }, [glow, logo, text]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logo.value,
    transform: [{ scale: 0.6 + logo.value * 0.4 }],
  }));
  const textStyle = useAnimatedStyle(() => ({
    opacity: text.value,
    transform: [{ translateY: (1 - text.value) * 16 }],
  }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.15 + glow.value * 0.2,
    transform: [{ scale: 1 + glow.value * 0.08 }],
  }));

  return (
    <GradientBackground style={styles.fill}>
      <StatusBar barStyle="light-content" />
      <View style={styles.center} testID="splash-screen">
        <View style={styles.logoWrap}>
          <Animated.View style={[styles.glowOuter, glowStyle]} />
          <Animated.View style={[styles.glow, glowStyle]} />
          <Animated.View style={logoStyle}>
            <Logo size={120} inverted />
          </Animated.View>
        </View>
        <Animated.View style={[textStyle, { marginTop: spacing.xxl, alignItems: 'center' }]}>
          <AppText variant="display" color="#FFFFFF">
            AI Guardian
          </AppText>
          <AppText variant="body" color="rgba(255,255,255,0.88)" style={{ marginTop: spacing.xs }}>
            Smart women safety, always by your side
          </AppText>
        </Animated.View>
      </View>
      <View style={styles.footerWrap}>
        <View style={[styles.pill, { borderRadius: radii.pill }]}>
          <Icon name="shield-lock-outline" size={14} color="#FFFFFF" />
          <AppText variant="label" color="#FFFFFF" style={{ marginLeft: spacing.xs, letterSpacing: 0.2 }}>
            Emergency calls never wait for the app.
          </AppText>
        </View>
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logoWrap: { width: 240, height: 240, alignItems: 'center', justifyContent: 'center' },
  glowOuter: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  glow: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#FFFFFF',
  },
  footerWrap: { alignItems: 'center', marginBottom: 44 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
});
