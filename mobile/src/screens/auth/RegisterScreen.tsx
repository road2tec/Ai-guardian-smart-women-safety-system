import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, View, type TextInputInstance } from 'react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppText,
  Banner,
  Button,
  Card,
  FormTextField,
  Icon,
  PasswordStrengthMeter,
} from '../../components';
import { ApiError } from '../../api/errors';
import type { RootScreenProps } from '../../navigation/types';
import { useAuthStore } from '../../store/authStore';
import { useAppTheme } from '../../theme';
import { registerSchema, type RegisterForm, type RegisterFormInput } from '../../utils/validation';
import { AuthHeader } from './AuthHeader';

const FIELDS = ['fullName', 'email', 'phone', 'password', 'confirmPassword'] as const;

export function RegisterScreen({ navigation }: RootScreenProps<'Register'>) {
  const { colors, spacing, radii } = useAppTheme();
  const insets = useSafeAreaInsets();
  const register = useAuthStore(s => s.register);
  const [formError, setFormError] = useState<string | null>(null);
  const emailRef = useRef<TextInputInstance>(null);
  const phoneRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);

  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = useForm<RegisterFormInput, unknown, RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
    mode: 'onTouched',
  });
  const password = useWatch({ control, name: 'password' }) ?? '';

  const onSubmit = handleSubmit(async values => {
    setFormError(null);
    try {
      await register({
        fullName: values.fullName.trim(),
        email: values.email.trim().toLowerCase(),
        phone: values.phone,
        password: values.password,
      });
    } catch (e) {
      const err = e instanceof ApiError ? e : null;
      for (const [field, message] of Object.entries(err?.fieldErrors ?? {})) {
        if ((FIELDS as readonly string[]).includes(field)) {
          setError(field as (typeof FIELDS)[number], { message });
        }
      }
      setFormError(err?.message ?? 'Registration failed. Please try again.');
    }
  });

  return (
    <View style={[styles.fill, { backgroundColor: colors.backgroundAlt }]} testID="register-screen">
      <KeyboardAvoidingView style={styles.fill} behavior="height">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xxl }}>
          <AuthHeader
            title="Create your account"
            subtitle="Set up your safety circle in a couple of minutes."
            onBack={() => navigation.goBack()}
          />

          <Card style={{ marginHorizontal: spacing.xl, marginTop: -40, padding: spacing.xxl }}>
            {formError ? (
              <View style={{ marginBottom: spacing.lg }}>
                <Banner tone="error" message={formError} testID="register-error" />
              </View>
            ) : null}

            <FormTextField
              control={control}
              name="fullName"
              label="Full name"
              icon="account-outline"
              placeholder="Priya Sharma"
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              returnKeyType="next"
              onSubmitEditing={() => emailRef.current?.focus()}
              testID="register-name"
            />
            <FormTextField
              ref={emailRef}
              control={control}
              name="email"
              label="Email"
              icon="email-outline"
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              onSubmitEditing={() => phoneRef.current?.focus()}
              testID="register-email"
            />
            <FormTextField
              ref={phoneRef}
              control={control}
              name="phone"
              label="Mobile number"
              icon="phone-outline"
              placeholder="+91 98765 43210"
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              helperText="Include your country code so contacts can reach you."
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              testID="register-phone"
            />
            <FormTextField
              ref={passwordRef}
              control={control}
              name="password"
              label="Password"
              icon="lock-outline"
              placeholder="At least 8 characters"
              secureToggle
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="next"
              onSubmitEditing={() => confirmRef.current?.focus()}
              testID="register-password"
            />
            <PasswordStrengthMeter password={password} />
            <FormTextField
              ref={confirmRef}
              control={control}
              name="confirmPassword"
              label="Confirm password"
              icon="lock-check-outline"
              placeholder="Re-enter password"
              secureToggle
              autoCapitalize="none"
              autoComplete="new-password"
              returnKeyType="done"
              onSubmitEditing={() => onSubmit()}
              testID="register-confirm"
            />

            <Controller
              control={control}
              name="acceptTerms"
              render={({ field: { value, onChange }, fieldState: { error } }) => (
                <View style={{ marginBottom: spacing.lg }}>
                  <Pressable
                    testID="register-terms"
                    onPress={() => onChange(!value)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: !!value }}
                    accessibilityLabel="I agree to the Terms and Privacy Policy, including consent-based location sharing"
                    style={[
                      styles.termsRow,
                      {
                        borderRadius: radii.md,
                        borderWidth: 1,
                        borderColor: error ? colors.emergency : value ? colors.primary : colors.border,
                        backgroundColor: value ? colors.primaryContainer : colors.backgroundAlt,
                        padding: spacing.md,
                      },
                    ]}>
                    <View
                      style={[
                        styles.checkbox,
                        {
                          borderRadius: radii.sm,
                          borderColor: error ? colors.emergency : colors.primary,
                          backgroundColor: value ? colors.primary : 'transparent',
                        },
                      ]}>
                      {value ? <Icon name="check" size={16} color={colors.onPrimary} /> : null}
                    </View>
                    <AppText variant="caption" style={{ flex: 1, marginLeft: spacing.md, lineHeight: 18 }}>
                      I agree to the Terms and Privacy Policy. My location is shared only when I choose to share it.
                    </AppText>
                  </Pressable>
                  {error ? (
                    <AppText variant="caption" color={colors.emergency} style={{ marginTop: spacing.xs }}>
                      {error.message}
                    </AppText>
                  ) : null}
                </View>
              )}
            />

            <Button
              label="Create account"
              icon="account-plus"
              loading={isSubmitting}
              onPress={onSubmit}
              testID="register-submit"
            />
          </Card>

          <View style={[styles.footerRow, { marginTop: spacing.xl }]}>
            <AppText variant="body" muted>
              Already have an account?{' '}
            </AppText>
            <Pressable onPress={() => navigation.goBack()} accessibilityRole="link" hitSlop={8}>
              <AppText variant="bodyStrong" color={colors.secondary}>
                Sign in
              </AppText>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  termsRow: { flexDirection: 'row', alignItems: 'center', minHeight: 48 },
  checkbox: { width: 24, height: 24, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', minHeight: 48 },
});
