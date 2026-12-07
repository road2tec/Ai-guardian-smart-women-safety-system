import { Linking } from 'react-native';
import { AxiosError, AxiosHeaders } from 'axios';
import { getEmergencyNumbers } from '../constants/emergency';
import { toApiError } from '../api/errors';
import { openDialer, openSmsComposer } from '../services/emergencyDialer';
import { firstName, greetingFor, initials } from '../utils/format';

describe('format helpers', () => {
  it('greets by time of day', () => {
    expect(greetingFor(new Date(2026, 0, 1, 8))).toBe('Good morning');
    expect(greetingFor(new Date(2026, 0, 1, 14))).toBe('Good afternoon');
    expect(greetingFor(new Date(2026, 0, 1, 19))).toBe('Good evening');
    expect(greetingFor(new Date(2026, 0, 1, 23))).toBe('Good night');
  });

  it('derives first names and initials', () => {
    expect(firstName('  Priya  Sharma ')).toBe('Priya');
    expect(firstName(undefined)).toBeNull();
    expect(initials('Priya Kumari Sharma')).toBe('PS');
    expect(initials('Asha')).toBe('A');
    expect(initials('')).toBe('?');
  });
});

describe('emergency numbers', () => {
  it('defaults to India 112', () => {
    expect(getEmergencyNumbers(undefined).general).toBe('112');
    expect(getEmergencyNumbers('ZZ').general).toBe('112');
  });
  it('is configurable by country', () => {
    expect(getEmergencyNumbers('US').general).toBe('911');
    expect(getEmergencyNumbers('GB').general).toBe('999');
  });
});

describe('emergencyDialer', () => {
  const openURL = jest.spyOn(Linking, 'openURL');
  afterEach(() => openURL.mockReset());

  it('opens the dialer (never auto-calls) with a sanitised number', async () => {
    openURL.mockResolvedValueOnce(undefined);
    await expect(openDialer(' 1-1-2 ')).resolves.toEqual({ ok: true });
    expect(openURL).toHaveBeenCalledWith('tel:112');
  });

  it('reports failure instead of claiming success', async () => {
    openURL.mockRejectedValueOnce(new Error('no dialer'));
    const result = await openDialer('112');
    expect(result.ok).toBe(false);
  });

  it('rejects empty numbers', async () => {
    expect((await openDialer('abc')).ok).toBe(false);
    expect(openURL).not.toHaveBeenCalled();
  });

  it('pre-fills SMS bodies safely', async () => {
    openURL.mockResolvedValueOnce(undefined);
    await openSmsComposer(['+91 98765 43210'], 'Help & call me');
    expect(openURL).toHaveBeenCalledWith('sms:+919876543210?body=Help%20%26%20call%20me');
  });
});

describe('toApiError', () => {
  const axiosErr = (status?: number, data?: unknown, code?: string) => {
    const headers = new AxiosHeaders();
    return new AxiosError(
      'fail',
      code,
      { headers },
      {},
      status === undefined
        ? undefined
        : { status, data, statusText: '', headers, config: { headers } },
    );
  };

  it('maps missing responses to network errors', () => {
    expect(toApiError(axiosErr()).kind).toBe('network');
  });
  it('maps timeouts', () => {
    expect(toApiError(axiosErr(undefined, undefined, 'ECONNABORTED')).kind).toBe('timeout');
  });
  it('maps 401 to unauthorized', () => {
    expect(toApiError(axiosErr(401, { success: false, message: 'Invalid' })).kind).toBe('unauthorized');
  });
  it('extracts field errors from validation responses', () => {
    const e = toApiError(
      axiosErr(409, {
        success: false,
        message: 'Email already registered',
        errors: [{ field: 'email', message: 'Already in use' }],
      }),
    );
    expect(e.kind).toBe('validation');
    expect(e.message).toBe('Email already registered');
    expect(e.fieldErrors).toEqual({ email: 'Already in use' });
  });
  it('hides server internals on 5xx', () => {
    expect(toApiError(axiosErr(500, { message: 'stack trace...' })).message).not.toContain('stack');
  });
});
