import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, View, type TextInputInstance } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Banner, Button, Card, FormTextField, Icon } from '../../components';
import { ApiError } from '../../api/errors';
import type { RootScreenProps } from '../../navigation/types';
import { useAuthStore } from '../../store/authStore';
import { useAppTheme } from '../../theme';
import { loginSchema, type LoginForm } from '../../utils/validation';
import { AuthHeader } from './AuthHeader';
import { EmergencyQuickCall } from './EmergencyQuickCall';

export function LoginScreen({ navigation }: RootScreenProps<'Login'>) {
  const { colors, spacing } = useAppTheme();
  const insets = useSafeAreaInsets();
  const login = useAuthStore(s => s.login);
  const startPreviewSession = useAuthStore(s => s.startPreviewSession);
  const [formError, setFormError] = useState<string | null>(null);
  const passwordRef = useRef<TextInputInstance>(null);

  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onTouched',
  });

  const onSubmit = handleSubmit(async values => {
    setFormError(null);
    try {
      await login({ email: values.email.trim().toLowerCase(), password: values.password });
    } catch (e) {
      const err = e instanceof ApiError ? e : null;
      for (const [field, message] of Object.entries(err?.fieldErrors ?? {})) {
        if (field === 'email' || field === 'password') {
          setError(field, { message });
        }
      }
      setFormError(
        err?.kind === 'unauthorized' ? 'Incorrect email or password.' : err?.message ?? 'Sign in failed.',
      );
    }
  });

  return (
    <View style={[styles.fill, { backgroundColor: colors.backgroundAlt }]} testID="login-screen">
      <KeyboardAvoidingView style={styles.fill} behavior="height">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xxl }}>
          <AuthHeader title="Welcome back" subtitle="Sign in to stay connected with the people you trust." />

          <Card style={{ marginHorizontal: spacing.xl, marginTop: -40, padding: spacing.xxl }}>
            {formError ? (
              <View style={{ marginBottom: spacing.lg }}>
                <Banner tone="error" message={formError} testID="login-error" />
              </View>
            ) : null}
            <FormTextField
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
              onSubmitEditing={() => passwordRef.current?.focus()}
              testID="login-email"
            />
            <FormTextField
              ref={passwordRef}
              control={control}
              name="password"
              label="Password"
              icon="lock-outline"
              placeholder="Your password"
              secureToggle
              autoCapitalize="none"
              autoComplete="password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={() => onSubmit()}
              testID="login-password"
            />
            <Pressable
              onPress={() => navigation.navigate('FeaturePending', { feature: 'forgotPassword' })}
              accessibilityRole="link"
              hitSlop={8}
              style={styles.forgot}>
              <AppText variant="bodyStrong" color={colors.primary}>
                Forgot password?
              </AppText>
            </Pressable>
            <Button label="Sign in" icon="login" loading={isSubmitting} onPress={onSubmit} testID="login-submit" />
            <View style={[styles.trustRow, { marginTop: spacing.lg }]}>
              <Icon name="lock-check-outline" size={14} color={colors.textMuted} />
              <AppText variant="caption" muted style={{ marginLeft: spacing.xs }}>
                Tokens stored securely on device · Zero secret tracking
              </AppText>
            </View>
          </Card>

          <View style={[styles.footerRow, { marginTop: spacing.xl }]}>
            <AppText variant="body" muted>
              New to AI Guardian?{' '}
            </AppText>
            <Pressable onPress={() => navigation.navigate('Register')} accessibilityRole="link" hitSlop={8} testID="go-register">
              <AppText variant="bodyStrong" color={colors.secondary}>
                Create account
              </AppText>
            </Pressable>
          </View>

          <View style={{ marginTop: spacing.xl }}>
            <EmergencyQuickCall />
          </View>

          {__DEV__ ? (
            <View style={{ marginHorizontal: spacing.xl, marginTop: spacing.xxl }}>
              <Button
                variant="ghost"
                icon="eye-outline"
                label="Preview the app without an account (dev only)"
                onPress={startPreviewSession}
                testID="dev-preview"
              />
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  forgot: { alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center', marginTop: -8, marginBottom: 8 },
  trustRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  footerRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', minHeight: 48 },
});
