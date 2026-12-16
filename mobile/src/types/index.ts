export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  profileImage?: string | null;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  countryCode?: string;
  themePreference?: ThemeMode;
  sosCountdownSeconds?: number;
  voiceSOSEnabled?: boolean;
  createdAt?: string;
}

export type ContactRelationship = 'Family' | 'Friend' | 'Partner' | 'Colleague' | 'Other';

export interface TrustedContact {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  relationship: ContactRelationship;
  priority: number;
  isVerified: boolean;
  notifyByPush: boolean;
  notifyBySms: boolean;
  createdAt: string;
}

export interface AlertDelivery {
  id: string;
  contactId: string;
  contactName: string;
  contactPhone: string;
  channel: 'push' | 'sms';
  status: 'queued' | 'sent' | 'delivered' | 'failed';
  errorReason: string | null;
  attemptedAt: string;
  confirmedAt: string | null;
}

export interface SosEvent {
  id: string;
  triggerType: 'manual' | 'voice' | 'journey_overdue';
  status: 'countdown' | 'active' | 'resolved' | 'cancelled';
  location: {
    lat: number;
    lng: number;
    accuracy: number | null;
    capturedAt: string | null;
  } | null;
  locationSessionId: string | null;
  notes: string | null;
  deliveries: AlertDelivery[];
  resolvedAt: string | null;
  createdAt: string;
}

export interface LocationSession {
  id: string;
  sosEventId: string | null;
  isActive: boolean;
  sharedWithContactIds: string[];
  consentGrantedAt: string;
  expiresAt: string | null;
  stoppedAt: string | null;
  lastLocation: {
    lat: number;
    lng: number;
    accuracy: number | null;
    speed: number | null;
    heading: number | null;
    capturedAt: string;
  } | null;
  createdAt: string;
}

export interface SafeJourney {
  id: string;
  originLabel: string | null;
  destinationLabel: string;
  expectedArrivalAt: string;
  checkInGraceMinutes: number;
  status: 'active' | 'checked_in' | 'overdue' | 'cancelled';
  checkedInAt: string | null;
  sharedWithContactIds: string[];
  createdAt: string;
}

export interface RiskFactor {
  name: string;
  impact: 'low' | 'moderate' | 'high';
  description: string;
}

export interface RiskAssessment {
  id?: string;
  score: number;
  level: 'LOW' | 'MODERATE' | 'HIGH';
  factors: RiskFactor[];
  recommendations: string[];
  uncertainty: string;
  modelVersion: string;
  createdAt?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestSos?: boolean;
  quickActions?: string[];
  timestamp: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthPayload extends AuthTokens {
  user: User;
}

/** Standard envelope returned by every backend endpoint. */
export interface ApiSuccess<T> {
  success: true;
  message?: string;
  data: T;
}

export interface ApiFailure {
  success: false;
  message: string;
  code?: string;
  errors?: { field: string; message: string }[];
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export type ThemeMode = 'system' | 'light' | 'dark';

/**
 * `authenticated`: a real backend session.
 * `preview`: development builds only, lets you explore the UI with no backend.
 */
export type SessionKind = 'authenticated' | 'preview';
