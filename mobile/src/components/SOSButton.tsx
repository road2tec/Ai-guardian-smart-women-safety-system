import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useAppTheme } from '../theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

export interface SOSButtonProps {
  onPress: () => void;
  size?: number;
  testID?: string;
}

/**
 * The main SOS control. It responds to a normal tap (no long press needed)
 * so anyone can use it under stress. The pulse is decoration only and
 * stops when the user has reduce-motion turned on.
 */
export function SOSButton({ onPress, size = 184, testID = 'sos-button' }: SOSButtonProps) {
  const { colors, shadows } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      return;
    }
    pulse.value = withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.quad) }), -1, false);
    return () => cancelAnimation(pulse);
  }, [pulse, reduceMotion]);

  const ringOuter = useAnimatedStyle(() => ({
    opacity: 0.35 * (1 - pulse.value),
    transform: [{ scale: 1 + pulse.value * 0.35 }],
  }));
  const ringInner = useAnimatedStyle(() => ({
    opacity: 0.5 * (1 - pulse.value),
    transform: [{ scale: 1 + pulse.value * 0.18 }],
  }));

  const ring = { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.emergency };
  const halo = {
    width: size + 16,
    height: size + 16,
    borderRadius: (size + 16) / 2,
    backgroundColor: colors.emergencyContainer,
  };

  return (
    <View style={[styles.wrap, { width: size * 1.4, height: size * 1.4 }]}>
      <Animated.View pointerEvents="none" style={[styles.abs, ring, ringOuter]} />
      <Animated.View pointerEvents="none" style={[styles.abs, ring, ringInner]} />
      <View pointerEvents="none" style={[styles.abs, halo]} />
      <Pressable
        testID={testID}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="SOS emergency"
        accessibilityHint="Opens emergency options, including calling emergency services"
        android_ripple={{ color: 'rgba(255,255,255,0.3)', borderless: true, radius: size / 2 }}
        style={({ pressed }) => [
          ring,
          styles.center,
          shadows.raised,
          { shadowColor: colors.emergency, borderWidth: 5, borderColor: 'rgba(255,255,255,0.4)' },
          pressed && { transform: [{ scale: 0.96 }], backgroundColor: colors.emergencyDark },
        ]}>
        <Icon name="alarm-light" size={38} color="#FFFFFF" />
        <AppText variant="display" color="#FFFFFF" style={styles.label}>
          SOS
        </AppText>
        <AppText variant="caption" color="rgba(255,255,255,0.92)" style={{ fontWeight: '600' }}>
          Tap for help
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  abs: { position: 'absolute' },
  center: { alignItems: 'center', justifyContent: 'center' },
  label: { letterSpacing: 4, marginTop: 2 },
});
