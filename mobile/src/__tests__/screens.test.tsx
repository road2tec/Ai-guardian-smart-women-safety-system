import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import App from '../../App';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../api/auth';
import { clearTokens } from '../services/secureStorage';
import { useAuthStore } from '../store/authStore';
import { useSettingsStore } from '../store/settingsStore';

jest.mock('../api/auth', () => ({
  authApi: { login: jest.fn(), register: jest.fn(), logout: jest.fn(), profile: jest.fn() },
}));
jest.mock('react-native-safe-area-context', () => {
  const actual = jest.requireActual('react-native-safe-area-context');
  const metrics = {
    frame: { x: 0, y: 0, width: 390, height: 844 },
    insets: { top: 0, left: 0, right: 0, bottom: 0 },
  };
  const mockReact = require('react');
  return {
    ...actual,
    SafeAreaProvider: ({ children }: { children: React.ReactNode }) =>
      mockReact.createElement(actual.SafeAreaProvider, { initialMetrics: metrics }, children),
  };
});

const mockedApi = authApi as jest.Mocked<typeof authApi>;

beforeEach(async () => {
  // Each test starts as a fresh install: no stored preferences or tokens.
  await AsyncStorage.clear();
  await clearTokens();
  jest.useFakeTimers();
  jest.clearAllMocks();
  useAuthStore.setState({ status: 'unknown', sessionKind: null, user: null });
  useSettingsStore.setState({ hydrated: false, onboardingDone: false });
});

afterEach(() => {
  jest.useRealTimers();
});

async function finishSplash() {
  expect(screen.getByTestId('splash-screen')).toBeTruthy();
  await act(async () => {
    jest.advanceTimersByTime(1500);
  });
}

it('goes from splash to onboarding to login on first launch', async () => {
  await render(<App />);
  await finishSplash();
  expect(await screen.findByTestId('onboarding-screen')).toBeTruthy();

  await fireEvent.press(screen.getByRole('button', { name: 'Skip introduction' }));
  expect(await screen.findByTestId('login-screen')).toBeTruthy();
  expect(useSettingsStore.getState().onboardingDone).toBe(true);
});

it('validates the login form before calling the API', async () => {
  await render(<App />);
  await finishSplash();
  await fireEvent.press(await screen.findByRole('button', { name: 'Skip introduction' }));

  await fireEvent.press(await screen.findByTestId('login-submit'));
  expect(await screen.findByText('Email is required')).toBeTruthy();
  expect(screen.getByText('Password is required')).toBeTruthy();
  expect(mockedApi.login).not.toHaveBeenCalled();
});

it('signs in and shows the home dashboard with the SOS button', async () => {
  mockedApi.login.mockResolvedValueOnce({
    accessToken: 'a',
    refreshToken: 'r',
    user: {
      id: '1',
      fullName: 'Priya Sharma',
      email: 'priya@example.com',
      phone: '+919876543210',
      isEmailVerified: true,
      isPhoneVerified: false,
    },
  });
  await render(<App />);
  await finishSplash();
  await fireEvent.press(await screen.findByRole('button', { name: 'Skip introduction' }));

  await fireEvent.changeText(await screen.findByTestId('login-email'), 'Priya@Example.com ');
  await fireEvent.changeText(screen.getByTestId('login-password'), 'Secret#123');
  await fireEvent.press(screen.getByTestId('login-submit'));

  expect(await screen.findByTestId('home-screen')).toBeTruthy();
  expect(mockedApi.login).toHaveBeenCalledWith({ email: 'priya@example.com', password: 'Secret#123' });
  expect(screen.getByText('Priya')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'SOS emergency' })).toBeTruthy();
});

it('shows a clear message when the server is unreachable', async () => {
  const { ApiError } = jest.requireActual('../api/errors');
  mockedApi.login.mockRejectedValueOnce(
    new ApiError('network', 'Cannot reach the AI Guardian server. Check your internet connection and try again.'),
  );
  await render(<App />);
  await finishSplash();
  await fireEvent.press(await screen.findByRole('button', { name: 'Skip introduction' }));

  await fireEvent.changeText(await screen.findByTestId('login-email'), 'priya@example.com');
  await fireEvent.changeText(screen.getByTestId('login-password'), 'x');
  await fireEvent.press(screen.getByTestId('login-submit'));

  await waitFor(() => expect(screen.getByTestId('login-error')).toBeTruthy());
  expect(screen.getByText(/Cannot reach the AI Guardian server/)).toBeTruthy();
});

it('register screen shows the password-mismatch error', async () => {
  await render(<App />);
  await finishSplash();
  await fireEvent.press(await screen.findByRole('button', { name: 'Skip introduction' }));
  await fireEvent.press(await screen.findByTestId('go-register'));

  await fireEvent.changeText(await screen.findByTestId('register-name'), 'Priya Sharma');
  await fireEvent.changeText(screen.getByTestId('register-email'), 'priya@example.com');
  await fireEvent.changeText(screen.getByTestId('register-phone'), '+919876543210');
  await fireEvent.changeText(screen.getByTestId('register-password'), 'Str0ng!Pass');
  await fireEvent.changeText(screen.getByTestId('register-confirm'), 'Different!1');
  await fireEvent.press(screen.getByTestId('register-terms'));
  await fireEvent.press(screen.getByTestId('register-submit'));

  expect(await screen.findByText('Passwords do not match')).toBeTruthy();
  expect(mockedApi.register).not.toHaveBeenCalled();
});
