import * as Location from 'expo-location';
import { create } from 'zustand';
import { aiApi } from '../api/safety';
import type { ChatMessage, RiskAssessment } from '../types';

interface AiState {
  latestRiskAssessment: RiskAssessment | null;
  chatMessages: ChatMessage[];
  voiceSOSEnabled: boolean;
  riskLoading: boolean;
  chatLoading: boolean;
  error: string | null;
  assessCurrentRisk: (opts?: { isSolo?: boolean; context?: string }) => Promise<RiskAssessment | null>;
  sendMessage: (message: string, countryCode: string) => Promise<void>;
  setVoiceSOSEnabled: (enabled: boolean) => void;
  reset: () => void;
}

export const useAIStore = create<AiState>((set, get) => ({
  latestRiskAssessment: null,
  chatMessages: [],
  voiceSOSEnabled: false,
  riskLoading: false,
  chatLoading: false,
  error: null,

  assessCurrentRisk: async opts => {
    set({ riskLoading: true, error: null });
    let lat = 18.5204;
    let lng = 73.8567;
    try {
      const perm = await Location.getForegroundPermissionsAsync();
      if (perm.status === 'granted') {
        const last = await Location.getLastKnownPositionAsync();
        if (last) {
          lat = last.coords.latitude;
          lng = last.coords.longitude;
        }
      }
    } catch {
      // Fall back to default coordinates if location permission is not granted.
    }

    try {
      const assessment = await aiApi.assessRisk({
        lat,
        lng,
        localHour: new Date().getHours(),
        isSolo: opts?.isSolo ?? true,
        context: opts?.context,
      });
      set({ latestRiskAssessment: assessment, riskLoading: false });
      return assessment;
    } catch (e) {
      set({
        riskLoading: false,
        error: e instanceof Error ? e.message : 'Could not assess risk right now.',
      });
      return null;
    }
  },

  sendMessage: async (message, countryCode) => {
    const trimmed = message.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `${Date.now()}-u`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const history = get().chatMessages.slice(-10).map(m => ({
      role: m.role,
      content: m.content,
    }));

    set(s => ({
      chatMessages: [...s.chatMessages, userMsg],
      chatLoading: true,
      error: null,
    }));

    try {
      const res = await aiApi.chat({ message: trimmed, history, countryCode });
      const assistantMsg: ChatMessage = {
        id: `${Date.now()}-a`,
        role: 'assistant',
        content: res.reply,
        suggestSos: res.suggestSos,
        quickActions: res.quickActions,
        timestamp: new Date().toISOString(),
      };
      set(s => ({
        chatMessages: [...s.chatMessages, assistantMsg],
        chatLoading: false,
      }));
    } catch (e) {
      set({
        chatLoading: false,
        error: e instanceof Error ? e.message : 'Assistant could not respond.',
      });
    }
  },

  setVoiceSOSEnabled: enabled => set({ voiceSOSEnabled: enabled }),

  reset: () =>
    set({
      latestRiskAssessment: null,
      chatMessages: [],
      voiceSOSEnabled: false,
      riskLoading: false,
      chatLoading: false,
      error: null,
    }),
}));
