import React from 'react';
import { Linking } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { EmergencySheet } from '../components/EmergencySheet';
import { SOSButton } from '../components/SOSButton';
import { useSettingsStore } from '../store/settingsStore';
import { ThemeProvider } from '../theme';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

async function wrap(ui: React.ReactElement) {
  return render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ThemeProvider>{ui}</ThemeProvider>
    </SafeAreaProvider>,
  );
}

describe('Button', () => {
  it('calls onPress and exposes an accessible label', async () => {
    const onPress = jest.fn();
    await wrap(<Button label="Sign in" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not fire while loading', async () => {
    const onPress = jest.fn();
    await wrap(<Button label="Sign in" onPress={onPress} loading testID="b" />);
    await fireEvent.press(screen.getByTestId('b'));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('SOSButton', () => {
  it('responds to a single tap', async () => {
    const onPress = jest.fn();
    await wrap(<SOSButton onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'SOS emergency' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe('EmergencySheet', () => {
  const openURL = jest.spyOn(Linking, 'openURL');
  beforeEach(() => {
    openURL.mockReset();
    useSettingsStore.setState({ countryCode: 'IN' });
  });

  it('opens the dialer with the configured emergency number', async () => {
    openURL.mockResolvedValue(undefined);
    await wrap(<EmergencySheet visible onClose={jest.fn()} />);
    await fireEvent.press(screen.getByTestId('call-emergency'));
    await waitFor(() => expect(openURL).toHaveBeenCalledWith('tel:112'));
  });

  it('uses the selected country', async () => {
    openURL.mockResolvedValue(undefined);
    useSettingsStore.setState({ countryCode: 'US' });
    await wrap(<EmergencySheet visible onClose={jest.fn()} />);
    expect(screen.getByText('Call 911')).toBeTruthy();
  });

  it('shows an error if the dialer cannot be opened', async () => {
    openURL.mockRejectedValue(new Error('none'));
    await wrap(<EmergencySheet visible onClose={jest.fn()} />);
    await fireEvent.press(screen.getByTestId('call-emergency'));
    expect(await screen.findByText(/dial 112 manually/)).toBeTruthy();
  });

  it('says plainly that contact alerts are not active yet', async () => {
    await wrap(<EmergencySheet visible onClose={jest.fn()} />);
    expect(screen.getByText('Contact alerts are not active yet')).toBeTruthy();
  });
});
