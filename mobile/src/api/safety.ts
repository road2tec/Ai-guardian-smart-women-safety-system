import { apiClient } from './client';
import { toApiError } from './errors';
import type {
  ApiSuccess,
  ContactRelationship,
  LocationSession,
  RiskAssessment,
  SafeJourney,
  SosEvent,
  TrustedContact,
} from '../types';

export interface SaveContactBody {
  name: string;
  phone: string;
  email?: string;
  relationship: ContactRelationship;
  priority: number;
  notifyByPush: boolean;
  notifyBySms: boolean;
}

export const contactsApi = {
  async list(): Promise<TrustedContact[]> {
    try {
      const res = await apiClient.get<ApiSuccess<{ contacts: TrustedContact[] }>>('/contacts');
      return res.data.data.contacts;
    } catch (e) {
      throw toApiError(e);
    }
  },
  async create(body: SaveContactBody): Promise<TrustedContact> {
    try {
      const res = await apiClient.post<ApiSuccess<{ contact: TrustedContact }>>('/contacts', body);
      return res.data.data.contact;
    } catch (e) {
      throw toApiError(e);
    }
  },
  async update(id: string, body: Partial<SaveContactBody>): Promise<TrustedContact> {
    try {
      const res = await apiClient.patch<ApiSuccess<{ contact: TrustedContact }>>(`/contacts/${id}`, body);
      return res.data.data.contact;
    } catch (e) {
      throw toApiError(e);
    }
  },
  async remove(id: string): Promise<void> {
    try {
      await apiClient.delete(`/contacts/${id}`);
    } catch (e) {
      throw toApiError(e);
    }
  },
};

export const sosApi = {
  async trigger(body: {
    triggerSource: 'manual' | 'voice' | 'journey_overdue';
    initialLocation?: { lat: number; lng: number; accuracy?: number };
    consentForLiveLocation: boolean;
    notes?: string;
  }): Promise<SosEvent> {
    try {
      const res = await apiClient.post<ApiSuccess<{ sos: SosEvent }>>('/sos/trigger', body);
      return res.data.data.sos;
    } catch (e) {
      throw toApiError(e);
    }
  },
  async getActive(): Promise<SosEvent | null> {
    try {
      const res = await apiClient.get<ApiSuccess<{ sos: SosEvent | null }>>('/sos/active');
      return res.data.data.sos;
    } catch (e) {
      throw toApiError(e);
    }
  },
  async resolve(id: string, notes?: string): Promise<SosEvent> {
    try {
      const res = await apiClient.patch<ApiSuccess<{ sos: SosEvent }>>(`/sos/${id}/resolve`, { notes });
      return res.data.data.sos;
    } catch (e) {
      throw toApiError(e);
    }
  },
  async history(): Promise<SosEvent[]> {
    try {
      const res = await apiClient.get<ApiSuccess<{ events: SosEvent[] }>>('/sos/history');
      return res.data.data.events;
    } catch (e) {
      throw toApiError(e);
    }
  },
};

export const locationApi = {
  async startSession(body: {
    consentGranted: boolean;
    durationMinutes: number | null;
    sharedWithContactIds: string[];
    initialLocation?: { lat: number; lng: number; accuracy?: number };
  }): Promise<LocationSession> {
    try {
      const res = await apiClient.post<ApiSuccess<{ session: LocationSession }>>('/location/sessions', body);
      return res.data.data.session;
    } catch (e) {
      throw toApiError(e);
    }
  },
  async getActive(): Promise<LocationSession | null> {
    try {
      const res = await apiClient.get<ApiSuccess<{ session: LocationSession | null }>>('/location/sessions/active');
      return res.data.data.session;
    } catch (e) {
      throw toApiError(e);
    }
  },
  async stop(id: string): Promise<LocationSession> {
    try {
      const res = await apiClient.patch<ApiSuccess<{ session: LocationSession }>>(`/location/sessions/${id}/stop`);
      return res.data.data.session;
    } catch (e) {
      throw toApiError(e);
    }
  },
};

export const journeyApi = {
  async create(body: {
    originLabel?: string;
    destinationLabel: string;
    etaMinutes: number;
    checkInGraceMinutes?: number;
    sharedWithContactIds?: string[];
  }): Promise<SafeJourney> {
    try {
      const res = await apiClient.post<ApiSuccess<{ journey: SafeJourney }>>('/journeys', body);
      return res.data.data.journey;
    } catch (e) {
      throw toApiError(e);
    }
  },
  async getActive(): Promise<SafeJourney | null> {
    try {
      const res = await apiClient.get<ApiSuccess<{ journey: SafeJourney | null }>>('/journeys/active');
      return res.data.data.journey;
    } catch (e) {
      throw toApiError(e);
    }
  },
  async checkin(id: string): Promise<SafeJourney> {
    try {
      const res = await apiClient.patch<ApiSuccess<{ journey: SafeJourney }>>(`/journeys/${id}/checkin`);
      return res.data.data.journey;
    } catch (e) {
      throw toApiError(e);
    }
  },
  async extend(id: string, minutes = 10): Promise<SafeJourney> {
    try {
      const res = await apiClient.patch<ApiSuccess<{ journey: SafeJourney }>>(`/journeys/${id}/extend`, { minutes });
      return res.data.data.journey;
    } catch (e) {
      throw toApiError(e);
    }
  },
  async complete(id: string): Promise<SafeJourney> {
    try {
      const res = await apiClient.patch<ApiSuccess<{ journey: SafeJourney }>>(`/journeys/${id}/complete`);
      return res.data.data.journey;
    } catch (e) {
      throw toApiError(e);
    }
  },
  async history(): Promise<SafeJourney[]> {
    try {
      const res = await apiClient.get<ApiSuccess<{ journeys: SafeJourney[] }>>('/journeys/history');
      return res.data.data.journeys;
    } catch (e) {
      throw toApiError(e);
    }
  },
};

export const aiApi = {
  async assessRisk(body: {
    lat: number;
    lng: number;
    localHour: number;
    isSolo: boolean;
    context?: string;
  }): Promise<RiskAssessment> {
    try {
      const res = await apiClient.post<ApiSuccess<{ assessment: RiskAssessment }>>('/ai/risk/assess', body);
      return res.data.data.assessment;
    } catch (e) {
      throw toApiError(e);
    }
  },
  async chat(body: {
    message: string;
    history: { role: 'user' | 'assistant'; content: string }[];
    countryCode: string;
  }): Promise<{ reply: string; suggestSos: boolean; quickActions: string[] }> {
    try {
      const res = await apiClient.post<
        ApiSuccess<{ reply: string; suggestSos: boolean; quickActions: string[] }>
      >('/ai/assistant/chat', body);
      return res.data.data;
    } catch (e) {
      throw toApiError(e);
    }
  },
};
