import React, { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { authApi } from '../../api/auth';
import { AppText, Banner, Button, Card, PasswordStrengthMeter, TextField } from '../../components';
import type { RootScreenProps } from '../../navigation/types';
import { useAppTheme } from '../../theme';
import { emailSchema, passwordSchema } from '../../utils/validation';
import { AuthHeader } from './AuthHeader';

export function ForgotPasswordScreen({ navigation }: RootScreenProps<'ForgotPassword'>) {
  const { colors, spacing } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<'email' | 'otp' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const sendOtp = async () => {
    setError(null);
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Enter a valid email.');
      return;
    }
    setBusy(true);
    try {
      const res = await authApi.forgotPassword(parsed.data.toLowerCase());
      setInfo(res.devOtp ? `${res.message} (Dev OTP: ${res.devOtp})` : res.message);
      setStep('otp');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not send verification code.');
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async () => {
    setError(null);
    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Enter the 6-digit verification code.');
      return;
    }
    setBusy(true);
    try {
      await authApi.verifyOtp(email.trim().toLowerCase(), otp.trim());
      setStep('reset');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid verification code.');
    } finally {
      setBusy(false);
    }
  };

  const resetPassword = async () => {
    setError(null);
    const parsed = passwordSchema.safeParse(newPassword);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Choose a stronger password.');
      return;
    }
    setBusy(true);
    try {
      await authApi.resetPassword(email.trim().toLowerCase(), otp.trim(), newPassword);
      navigation.goBack();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not reset password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.fill, { backgroundColor: colors.backgroundAlt }]}>
      <KeyboardAvoidingView style={styles.fill} behavior="height">
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xxl }}>
          <AuthHeader
            title="Reset password"
            subtitle="Recover your account securely with a 6-digit email code."
            onBack={() => navigation.goBack()}
          />
          <Card style={{ marginHorizontal: spacing.xl, marginTop: -40, padding: spacing.xxl }}>
            {error ? (
              <View style={{ marginBottom: spacing.md }}>
                <Banner tone="error" message={error} />
              </View>
            ) : null}
            {info ? (
              <View style={{ marginBottom: spacing.md }}>
                <Banner tone="info" message={info} />
              </View>
            ) : null}

            {step === 'email' ? (
              <>
                <TextField
                  label="Email"
                  icon="email-outline"
                  placeholder="you@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
                <Button label="Send 6-digit code" icon="email-fast-outline" loading={busy} onPress={() => void sendOtp()} />
              </>
            ) : step === 'otp' ? (
              <>
                <TextField
                  label="6-digit verification code"
                  icon="numeric"
                  placeholder="123456"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={otp}
                  onChangeText={setOtp}
                />
                <Button label="Verify code" icon="check-decagram-outline" loading={busy} onPress={() => void verifyOtp()} />
              </>
            ) : (
              <>
                <TextField
                  label="New password"
                  icon="lock-outline"
                  placeholder="At least 8 characters"
                  secureToggle
                  autoCapitalize="none"
                  value={newPassword}
                  onChangeText={setNewPassword}
                />
                <PasswordStrengthMeter password={newPassword} />
                <Button label="Update password" icon="lock-reset" loading={busy} onPress={() => void resetPassword()} />
              </>
            )}
            <AppText variant="caption" muted center style={{ marginTop: spacing.lg }}>
              All active sessions are signed out automatically after a password reset.
            </AppText>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
