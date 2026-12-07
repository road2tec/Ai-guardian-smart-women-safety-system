import { ApiError } from '../api/errors';
import { authApi } from '../api/auth';
import { useAuthStore } from '../store/authStore';
import { loadTokens, saveTokens } from '../services/secureStorage';

jest.mock('../api/auth', () => ({
  authApi: {
    login: jest.fn(),
    register: jest.fn(),
    logout: jest.fn(),
    profile: jest.fn(),
  },
}));

const mockedApi = authApi as jest.Mocked<typeof authApi>;

const user = {
  id: 'u1',
  fullName: 'Priya Sharma',
  email: 'priya@example.com',
  phone: '+919876543210',
  isEmailVerified: false,
  isPhoneVerified: false,
};

beforeEach(async () => {
  jest.clearAllMocks();
  await useAuthStore.getState().logout();
});

describe('authStore', () => {
  it('stores tokens securely on login', async () => {
    mockedApi.login.mockResolvedValueOnce({ user, accessToken: 'a1', refreshToken: 'r1' });
    await useAuthStore.getState().login({ email: user.email, password: 'x' });

    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(useAuthStore.getState().user?.fullName).toBe('Priya Sharma');
    await expect(loadTokens()).resolves.toEqual({ accessToken: 'a1', refreshToken: 'r1' });
  });

  it('stays signed out and keeps no tokens when login fails', async () => {
    mockedApi.login.mockRejectedValueOnce(new ApiError('unauthorized', 'bad', 401));
    await expect(useAuthStore.getState().login({ email: user.email, password: 'x' })).rejects.toBeInstanceOf(
      ApiError,
    );
    expect(useAuthStore.getState().status).toBe('unauthenticated');
    await expect(loadTokens()).resolves.toBeNull();
  });

  it('clears tokens and revokes the refresh token on logout', async () => {
    await saveTokens({ accessToken: 'a', refreshToken: 'r' });
    useAuthStore.setState({ status: 'authenticated', sessionKind: 'authenticated' });
    await useAuthStore.getState().logout();

    expect(mockedApi.logout).toHaveBeenCalledWith('r');
    expect(useAuthStore.getState().status).toBe('unauthenticated');
    await expect(loadTokens()).resolves.toBeNull();
  });

  it('keeps the session when offline at launch, so SOS stays reachable', async () => {
    await saveTokens({ accessToken: 'a', refreshToken: 'r' });
    mockedApi.profile.mockRejectedValueOnce(new ApiError('network', 'offline'));
    await useAuthStore.getState().hydrate();

    expect(useAuthStore.getState().status).toBe('authenticated');
    expect(useAuthStore.getState().profileStale).toBe(true);
  });

  it('signs out at launch when the session is no longer valid', async () => {
    await saveTokens({ accessToken: 'a', refreshToken: 'r' });
    mockedApi.profile.mockRejectedValueOnce(new ApiError('unauthorized', 'expired', 401));
    await useAuthStore.getState().hydrate();

    expect(useAuthStore.getState().status).toBe('unauthenticated');
  });

  it('is unauthenticated with no stored tokens', async () => {
    await useAuthStore.getState().hydrate();
    expect(useAuthStore.getState().status).toBe('unauthenticated');
    expect(mockedApi.profile).not.toHaveBeenCalled();
  });
});
