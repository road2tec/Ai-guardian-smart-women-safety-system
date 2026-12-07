import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useAppTheme } from '../theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface QuickActionProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  accent?: 'primary' | 'secondary';
  testID?: string;
}

export function QuickAction({ icon, label, onPress, accent = 'primary', testID }: QuickActionProps) {
  const { colors, radii, spacing } = useAppTheme();
  const fg = accent === 'primary' ? colors.primary : colors.secondary;
  const bg = accent === 'primary' ? colors.primaryContainer : colors.secondaryContainer;

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.item,
        pressed && { opacity: 0.8, transform: [{ scale: 0.95 }] },
      ]}>
      <View
        style={[
          styles.icon,
          {
            backgroundColor: bg,
            borderRadius: radii.lg,
            borderWidth: 1,
            borderColor: colors.borderSubtle,
          },
        ]}>
        <Icon name={icon} size={24} color={fg} />
      </View>
      <AppText variant="caption" center numberOfLines={2} style={{ marginTop: spacing.sm, fontWeight: '500' }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: { width: '25%', alignItems: 'center', paddingHorizontal: 4, paddingVertical: 8, minHeight: 48 },
  icon: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
});
