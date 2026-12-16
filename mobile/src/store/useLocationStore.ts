import * as Location from 'expo-location';
import { create } from 'zustand';
import { locationApi } from '../api/safety';
import { LIVE_LOCATION_TASK, setActiveLocationSessionId } from '../services/locationTask';
import { connectSocket } from '../services/socketService';
import type { LocationSession } from '../types';

interface LocationState {
  activeSession: LocationSession | null;
  isTracking: boolean;
  consentGranted: boolean;
  socketConnected: boolean;
  error: string | null;
  hydrate: () => Promise<void>;
  startSharing: (opts: {
    durationMinutes: number | null;
    sharedWithContactIds: string[];
  }) => Promise<LocationSession>;
  stopSharing: () => Promise<void>;
  reset: () => void;
}

export const useLocationStore = create<LocationState>((set, get) => ({
  activeSession: null,
  isTracking: false,
  consentGranted: false,
  socketConnected: false,
  error: null,

  hydrate: async () => {
    try {
      const session = await locationApi.getActive();
      set({
        activeSession: session,
        isTracking: Boolean(session?.isActive),
        consentGranted: Boolean(session?.isActive),
      });
      if (session?.isActive) {
        setActiveLocationSessionId(session.id);
      }
    } catch {
      // Offline or unauthenticated; keep current state.
    }
  },

  startSharing: async ({ durationMinutes, sharedWithContactIds }) => {
    set({ error: null });
    const fg = await Location.requestForegroundPermissionsAsync();
    if (fg.status !== 'granted') {
      throw new Error('Location permission is required to share your live location.');
    }

    let initialLocation: { lat: number; lng: number; accuracy?: number } | undefined;
    try {
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      initialLocation = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy ?? undefined,
      };
    } catch {
      const last = await Location.getLastKnownPositionAsync();
      if (last) {
        initialLocation = {
          lat: last.coords.latitude,
          lng: last.coords.longitude,
          accuracy: last.coords.accuracy ?? undefined,
        };
      }
    }

    const session = await locationApi.startSession({
      consentGranted: true,
      durationMinutes,
      sharedWithContactIds,
      initialLocation,
    });

    setActiveLocationSessionId(session.id);
    const sock = await connectSocket();
    if (sock) {
      sock.emit('location:join', { sessionId: session.id });
    }

    try {
      const bg = await Location.requestBackgroundPermissionsAsync();
      if (bg.status === 'granted') {
        await Location.startLocationUpdatesAsync(LIVE_LOCATION_TASK, {
          accuracy: Location.Accuracy.High,
          timeInterval: 10000,
          distanceInterval: 10,
          foregroundService: {
            notificationTitle: 'AI Guardian Live Location',
            notificationBody: 'Sharing your live location with trusted contacts — Tap to stop.',
            notificationColor: '#673AB7',
          },
        });
      }
    } catch {
      // Foreground / Expo Go fallback still works without background task.
    }

    set({
      activeSession: session,
      isTracking: true,
      consentGranted: true,
      socketConnected: Boolean(sock?.connected),
    });
    return session;
  },

  stopSharing: async () => {
    const current = get().activeSession;
    setActiveLocationSessionId(null);

    try {
      const running = await Location.hasStartedLocationUpdatesAsync(LIVE_LOCATION_TASK);
      if (running) {
        await Location.stopLocationUpdatesAsync(LIVE_LOCATION_TASK);
      }
    } catch {
      // Ignore if task was never started.
    }

    if (current) {
      try {
        const sock = await connectSocket();
        sock?.emit('location:stop', { sessionId: current.id });
        await locationApi.stop(current.id);
      } catch {
        // Ensure local UI always stops sharing immediately.
      }
    }

    set({ activeSession: null, isTracking: false, consentGranted: false });
  },

  reset: () => {
    setActiveLocationSessionId(null);
    set({ activeSession: null, isTracking: false, consentGranted: false, error: null });
  },
}));
