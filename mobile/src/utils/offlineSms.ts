import * as SMS from 'expo-sms';
import type { TrustedContact } from '../types';

export interface OfflineSmsResult {
  sent: boolean;
  reason?: string;
}

export async function composeOfflineSosSms(
  contacts: TrustedContact[],
  location?: { lat: number; lng: number } | null,
): Promise<OfflineSmsResult> {
  const available = await SMS.isAvailableAsync();
  if (!available) {
    return { sent: false, reason: 'SMS is not available on this device.' };
  }

  const recipients = contacts.filter(c => c.notifyBySms).map(c => c.phone);
  if (recipients.length === 0) {
    return { sent: false, reason: 'No trusted contacts with SMS enabled.' };
  }

  const mapsLink = location
    ? `https://maps.google.com/?q=${location.lat.toFixed(6)},${location.lng.toFixed(6)}`
    : 'Location unavailable';

  const message = `SOS EMERGENCY from AI Guardian! I need urgent help. Location: ${mapsLink}`;
  const { result } = await SMS.sendSMSAsync(recipients, message);
  return { sent: result === 'sent' || result === 'unknown' };
}
