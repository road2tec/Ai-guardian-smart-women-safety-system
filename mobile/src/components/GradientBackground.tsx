import React, { useId } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useAppTheme } from '../theme';

export interface GradientBackgroundProps {
  colors?: [string, string];
  /** Diagonal (top-left → bottom-right) by default. */
  direction?: 'diagonal' | 'vertical' | 'horizontal';
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  borderRadius?: number;
}

const VECTORS = {
  diagonal: { x1: '0', y1: '0', x2: '1', y2: '1' },
  vertical: { x1: '0', y1: '0', x2: '0', y2: '1' },
  horizontal: { x1: '0', y1: '0', x2: '1', y2: '0' },
} as const;

export function GradientBackground({
  colors,
  direction = 'diagonal',
  style,
  children,
  borderRadius = 0,
}: GradientBackgroundProps) {
  const theme = useAppTheme();
  const [from, to] = colors ?? [theme.colors.gradientStart, theme.colors.gradientEnd];
  const id = `grad-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const v = VECTORS[direction];

  return (
    <View style={[{ borderRadius, overflow: 'hidden' }, style]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} {...v}>
            <Stop offset="0" stopColor={from} />
            <Stop offset="1" stopColor={to} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
      {children}
    </View>
  );
}
