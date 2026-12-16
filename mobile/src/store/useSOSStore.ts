import NetInfo from '@react-native-community/netinfo';
import * as Location from 'expo-location';
import { create } from 'zustand';
import { sosApi } from '../api/safety';
import { composeOfflineSosSms } from '../utils/offlineSms';
import type { SosEvent, TrustedContact } from '../types';

interface SosState {
  activeSos: SosEvent | null;
  history: SosEvent[];
  countdownSeconds: number;
  loading: boolean;
  offlineSmsTriggered: boolean;
  error: string | null;
  hydrate: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  triggerSos: (opts: {
    triggerSource: 'manual' | 'voice' | 'journey_overdue';
    consentForLiveLocation: boolean;
    contacts: TrustedContact[];
  }) => Promise<SosEvent | null>;
  resolveSos: (notes?: string) => Promise<void>;
  reset: () => void;
}

export const useSOSStore = create<SosState>((set, get) => ({
  activeSos: null,
  history: [],
  countdownSeconds: 5,
  loading: false,
  offlineSmsTriggered: false,
  error: null,

  hydrate: async () => {
    try {
      const activeSos = await sosApi.getActive();
      set({ activeSos });
    } catch {
      // Ignore if offline or unauthenticated.
    }
  },

  fetchHistory: async () => {
    set({ loading: true, error: null });
    try {
      const history = await sosApi.history();
      set({ history, loading: false });
    } catch (e) {
      set({ loading: false, error: e instanceof Error ? e.message : 'Could not load history.' });
    }
  },

  triggerSos: async ({ triggerSource, consentForLiveLocation, contacts }) => {
    set({ loading: true, error: null, offlineSmsTriggered: false });

    let coords: { lat: number; lng: number; accuracy?: number } | undefined;
    try {
      const perm = await Location.getForegroundPermissionsAsync();
      if (perm.status === 'granted') {
        const last = await Location.getLastKnownPositionAsync();
        if (last) {
          coords = {
            lat: last.coords.latitude,
            lng: last.coords.longitude,
            accuracy: last.coords.accuracy ?? undefined,
          };
        }
      }
    } catch {
      // Never block SOS on GPS acquisition.
    }

    const net = await NetInfo.fetch();
    if (!net.isConnected) {
      await composeOfflineSosSms(contacts, coords ?? null);
      set({ loading: false, offlineSmsTriggered: true });
      return null;
    }

    try {
      const sos = await sosApi.trigger({
        triggerSource,
        initialLocation: coords,
        consentForLiveLocation,
      });
      set({ activeSos: sos, loading: false });
      return sos;
    } catch {
      // Network failure during SOS trigger: fall back to native SMS composer immediately.
      await composeOfflineSosSms(contacts, coords ?? null);
      set({ loading: false, offlineSmsTriggered: true });
      return null;
    }
  },

  resolveSos: async notes => {
    const current = get().activeSos;
    if (!current) {
      return;
    }
    const resolved = await sosApi.resolve(current.id, notes);
    set(s => ({
      activeSos: null,
      history: [resolved, ...s.history.filter(e => e.id !== resolved.id)],
    }));
  },

  reset: () => set({ activeSos: null, history: [], loading: false, offlineSmsTriggered: false, error: null }),
}));
