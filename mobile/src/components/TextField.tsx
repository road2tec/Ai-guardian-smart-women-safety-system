import React, { forwardRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
} from 'react-native';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { useAppTheme } from '../theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  icon?: IconName;
  secureToggle?: boolean;
  helperText?: string;
}

export const TextField = forwardRef<TextInputInstance, TextFieldProps>(function TextFieldImpl(
  { label, error, icon, secureToggle, helperText, onFocus, onBlur, secureTextEntry, ...rest },
  ref,
) {
  const { colors, radii, spacing, typography } = useAppTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);

  const borderColor = error ? colors.emergency : focused ? colors.primary : colors.border;
  const isSecure = secureToggle ? hidden : secureTextEntry;

  return (
    <View style={{ marginBottom: spacing.lg }}>
      <AppText
        variant="label"
        color={error ? colors.emergency : focused ? colors.primary : colors.textMuted}
        style={{ marginBottom: spacing.xs }}>
        {label}
      </AppText>
      <View
        style={[
          styles.inputRow,
          {
            borderColor,
            borderRadius: radii.md,
            backgroundColor: focused ? colors.surface : colors.backgroundAlt,
            borderWidth: focused || error ? 1.5 : 1,
          },
        ]}>
        {icon ? (
          <View style={{ marginLeft: spacing.md }}>
            <Icon
              name={icon}
              size={20}
              color={error ? colors.emergency : focused ? colors.primary : colors.textMuted}
            />
          </View>
        ) : null}
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          accessibilityHint={error}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primary}
          secureTextEntry={isSecure}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, typography.body, { color: colors.text, paddingHorizontal: spacing.md }]}
          {...rest}
        />
        {secureToggle ? (
          <Pressable
            onPress={() => setHidden(h => !h)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={8}
            style={{ paddingHorizontal: spacing.md, minHeight: 48, justifyContent: 'center' }}>
            <Icon name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <Icon name="alert-circle-outline" size={14} color={colors.emergency} />
          <AppText
            variant="caption"
            color={colors.emergency}
            style={{ marginLeft: spacing.xs, flex: 1 }}
            accessibilityLiveRegion="polite">
            {error}
          </AppText>
        </View>
      ) : helperText ? (
        <AppText variant="caption" muted style={{ marginTop: spacing.xs }}>
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
});

export interface FormTextFieldProps<T extends FieldValues> extends Omit<TextFieldProps, 'value' | 'onChangeText'> {
  control: Control<T>;
  name: Path<T>;
  ref?: React.Ref<TextInputInstance>;
}

function assignRef<V>(target: React.Ref<V> | undefined, value: V | null) {
  if (typeof target === 'function') {
    target(value);
  } else if (target) {
    (target as React.RefObject<V | null>).current = value;
  }
}

/** TextField bound to react-hook-form. An outer `ref` and RHF's ref both receive the input. */
export function FormTextField<T extends FieldValues>({ control, name, ref: outerRef, ...props }: FormTextFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value, ref }, fieldState: { error } }) => (
        <TextField
          ref={(node: TextInputInstance | null) => {
            ref(node);
            assignRef(outerRef, node);
          }}
          value={(value as string | undefined) ?? ''}
          onChangeText={onChange}
          onBlur={onBlur}
          error={error?.message}
          {...props}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  inputRow: { flexDirection: 'row', alignItems: 'center', minHeight: 54 },
  input: { flex: 1, minHeight: 52, paddingVertical: 0 },
  errorRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
});
