import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useAppTheme } from '../theme';

export interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  /** Use the lavender secondary background. */
  tinted?: boolean;
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
  keyboardAware?: boolean;
  /** Light status-bar icons, e.g. over a gradient header. */
  lightStatusBar?: boolean;
}

export function Screen({
  children,
  scroll = false,
  tinted = false,
  edges = ['top', 'bottom', 'left', 'right'],
  contentStyle,
  keyboardAware = false,
  lightStatusBar,
}: ScreenProps) {
  const { colors, spacing, scheme } = useAppTheme();
  const bg = tinted ? colors.backgroundAlt : colors.background;
  const barStyle = lightStatusBar || scheme === 'dark' ? 'light-content' : 'dark-content';

  const padded: ViewStyle = { paddingHorizontal: spacing.xl };

  const body = scroll ? (
    <ScrollView
      contentContainerStyle={[padded, { paddingBottom: spacing.xxxl, flexGrow: 1 }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1 }, padded, contentStyle]}>{children}</View>
  );

  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: bg }}>
      <StatusBar barStyle={barStyle} />
      {keyboardAware ? (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          {body}
        </KeyboardAvoidingView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}
