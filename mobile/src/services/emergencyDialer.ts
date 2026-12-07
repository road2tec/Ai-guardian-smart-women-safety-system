import { Linking } from 'react-native';

export type DialResult = { ok: true } | { ok: false; reason: string };

/**
 * Opens the system dialer with the number pre-filled (ACTION_DIAL).
 * The user always presses call. The app never places calls silently.
 */
export async function openDialer(phoneNumber: string): Promise<DialResult> {
  const sanitized = phoneNumber.replace(/[^\d+]/g, '');
  if (!sanitized) {
    return { ok: false, reason: 'No phone number provided.' };
  }
  try {
    await Linking.openURL(`tel:${sanitized}`);
    return { ok: true };
  } catch {
    return {
      ok: false,
      reason: `This device could not open the phone dialer. Please dial ${sanitized} manually.`,
    };
  }
}

/** Opens the SMS app with a pre-filled message. The user still presses send. */
export async function openSmsComposer(phoneNumbers: string[], body: string): Promise<DialResult> {
  const recipients = phoneNumbers.map(n => n.replace(/[^\d+]/g, '')).filter(Boolean);
  if (recipients.length === 0) {
    return { ok: false, reason: 'No recipients available.' };
  }
  try {
    await Linking.openURL(`sms:${recipients.join(',')}?body=${encodeURIComponent(body)}`);
    return { ok: true };
  } catch {
    return { ok: false, reason: 'This device could not open the SMS app.' };
  }
}
