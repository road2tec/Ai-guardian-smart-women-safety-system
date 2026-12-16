import { create } from 'zustand';
import { journeyApi } from '../api/safety';
import type { SafeJourney } from '../types';

interface JourneyState {
  activeJourney: SafeJourney | null;
  history: SafeJourney[];
  loading: boolean;
  error: string | null;
  hydrate: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  startJourney: (body: {
    originLabel?: string;
    destinationLabel: string;
    etaMinutes: number;
    checkInGraceMinutes?: number;
    sharedWithContactIds?: string[];
  }) => Promise<SafeJourney>;
  checkIn: () => Promise<void>;
  extend: (minutes?: number) => Promise<void>;
  complete: () => Promise<void>;
  reset: () => void;
}

export const useJourneyStore = create<JourneyState>((set, get) => ({
  activeJourney: null,
  history: [],
  loading: false,
  error: null,

  hydrate: async () => {
    try {
      const activeJourney = await journeyApi.getActive();
      set({ activeJourney });
    } catch {
      // Ignore offline/unauthenticated.
    }
  },

  fetchHistory: async () => {
    set({ loading: true, error: null });
    try {
      const history = await journeyApi.history();
      set({ history, loading: false });
    } catch (e) {
      set({ loading: false, error: e instanceof Error ? e.message : 'Failed to load journeys.' });
    }
  },

  startJourney: async body => {
    set({ loading: true, error: null });
    try {
      const journey = await journeyApi.create(body);
      set({ activeJourney: journey, loading: false });
      return journey;
    } catch (e) {
      set({ loading: false, error: e instanceof Error ? e.message : 'Could not start Safe Journey.' });
      throw e;
    }
  },

  checkIn: async () => {
    const current = get().activeJourney;
    if (!current) return;
    const updated = await journeyApi.checkin(current.id);
    set({ activeJourney: updated });
  },

  extend: async (minutes = 10) => {
    const current = get().activeJourney;
    if (!current) return;
    const updated = await journeyApi.extend(current.id, minutes);
    set({ activeJourney: updated });
  },

  complete: async () => {
    const current = get().activeJourney;
    if (!current) return;
    const done = await journeyApi.complete(current.id);
    set(s => ({
      activeJourney: null,
      history: [done, ...s.history.filter(j => j.id !== done.id)],
    }));
  },

  reset: () => set({ activeJourney: null, history: [], loading: false, error: null }),
}));
