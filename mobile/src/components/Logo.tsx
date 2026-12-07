import React from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

export interface LogoProps {
  size?: number;
  /** White mark for use on gradient backgrounds. */
  inverted?: boolean;
}

/** AI Guardian mark: a shield with a heart-shaped core and an "AI pulse" dot. */
export function Logo({ size = 96, inverted = false }: LogoProps) {
  const shieldFill = inverted ? '#FFFFFF' : 'url(#logoGrad)';
  const heartFill = inverted ? '#EC4899' : '#FFFFFF';
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityLabel="AI Guardian logo">
      <Defs>
        <LinearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#673AB7" />
          <Stop offset="1" stopColor="#EC4899" />
        </LinearGradient>
      </Defs>
      <Path
        d="M50 6 L86 19 V47 C86 70 70 87 50 94 C30 87 14 70 14 47 V19 Z"
        fill={shieldFill}
      />
      <Path
        d="M50 70 C38 61 31 54 31 45 C31 39 35.5 35 41 35 C45 35 48 37 50 40.5 C52 37 55 35 59 35 C64.5 35 69 39 69 45 C69 54 62 61 50 70 Z"
        fill={heartFill}
      />
      <Circle cx="74" cy="22" r="7" fill={inverted ? '#F9A8D4' : '#EC4899'} />
    </Svg>
  );
}
