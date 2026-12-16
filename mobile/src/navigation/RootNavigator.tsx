import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SplashScreen } from '../screens/splash/SplashScreen';
import { OnboardingScreen } from '../screens/onboarding/OnboardingScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';
import { FeaturePendingScreen } from '../screens/common/FeaturePendingScreen';
import { SafeJourneyScreen } from '../screens/journey/SafeJourneyScreen';
import { EmergencyHistoryScreen } from '../screens/history/EmergencyHistoryScreen';
import { SOSActiveScreen } from '../screens/sos/SOSActiveScreen';
import { useAuthStore } from '../store/authStore';
import { useSettingsStore } from '../store/settingsStore';
import { useAppTheme } from '../theme';
import { MainTabs } from './MainTabs';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Keeps the brand splash on screen long enough to read, without slowing hydration. */
const MIN_SPLASH_MS = 1400;

export function RootNavigator() {
  const theme = useAppTheme();
  const authStatus = useAuthStore(s => s.status);
  const hydrateAuth = useAuthStore(s => s.hydrate);
  const settingsHydrated = useSettingsStore(s => s.hydrated);
  const onboardingDone = useSettingsStore(s => s.onboardingDone);
  const hydrateSettings = useSettingsStore(s => s.hydrate);
  const [minSplashElapsed, setMinSplashElapsed] = useState(false);

  useEffect(() => {
    hydrateSettings();
    hydrateAuth();
    const t = setTimeout(() => setMinSplashElapsed(true), MIN_SPLASH_MS);
    return () => clearTimeout(t);
  }, [hydrateAuth, hydrateSettings]);

  const ready = settingsHydrated && authStatus !== 'unknown' && minSplashElapsed;
  if (!ready) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer theme={theme.navigation}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: theme.colors.background },
        }}>
        {authStatus === 'authenticated' ? (
          <Stack.Group>
            <Stack.Screen name="Main" component={MainTabs} options={{ animation: 'fade' }} />
            <Stack.Screen name="SafeJourney" component={SafeJourneyScreen} />
            <Stack.Screen name="EmergencyHistory" component={EmergencyHistoryScreen} />
            <Stack.Screen name="SOSActive" component={SOSActiveScreen} />
            <Stack.Screen name="FeaturePending" component={FeaturePendingScreen} />
          </Stack.Group>
        ) : (
          <Stack.Group>
            {!onboardingDone ? (
              <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ animation: 'fade' }} />
            ) : null}
            <Stack.Screen name="Login" component={LoginScreen} options={{ animation: 'fade' }} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="FeaturePending" component={FeaturePendingScreen} />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
