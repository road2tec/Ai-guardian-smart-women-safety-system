# Technical Architecture, Data Models, API Contracts & Antigravity Build Guide

**Project:** AI Guardian – Smart Women Safety System  
**Build Mode:** **Greenfield — Build Entire Monorepo From Scratch (Phase 1 → Phase 5)**  
**Audience:** Engineering & Agentic IDE (**Antigravity**)

This document is the complete technical blueprint and strict execution playbook for building **AI Guardian** from an empty repository through all five phases.

---

## 1. Target Monorepo Directory Structure (Create From Scratch)

```text
AI-Guardian/
├── mobile/                      # Phase 1, 3, 4, 5 — React Native 0.88 + Expo SDK 58 + TS
│   ├── src/
│   │   ├── api/                 # Axios client + JWT refresh interceptor + domain APIs
│   │   ├── components/          # EmergencySheet, PhasePlaceholderScreen, PasswordStrengthMeter, RiskCard
│   │   ├── constants/           # emergencyNumbers.ts (India + 7 countries), theme.ts
│   │   ├── navigation/          # RootNavigator, AuthStack, MainTabNavigator
│   │   ├── screens/             # Splash, Onboarding, Auth, Home, Profile, Contacts, SOS, Journey, History, AI
│   │   ├── services/            # socketService.ts, locationTask.ts, notificationService.ts
│   │   ├── store/               # Zustand stores
│   │   ├── types/               # Shared TS interfaces & Zod schemas
│   │   └── utils/               # haptics.ts, phone.ts, offlineSms.ts
│   ├── app.config.ts            # Expo config + Android permissions
│   ├── .env.example
│   └── package.json
│
├── backend/                     # Phase 2, 3, 4, 5 — Node.js + Express + TS + Mongoose + Socket.IO
│   ├── src/
│   │   ├── config/              # env.ts (Zod), db.ts (Mongoose), logger.ts (Pino)
│   │   ├── middleware/          # auth.ts (JWT), validate.ts (Zod), rateLimit.ts, errorHandler.ts
│   │   ├── models/              # index.ts (All 8 MongoDB Mongoose collections)
│   │   ├── routes/              # health, auth, users, contacts, sos, location, journeys, ai
│   │   ├── controllers/         # Thin HTTP handlers
│   │   ├── services/            # tokenService, alertService (FCM/SMS), otpService, journeyScheduler, aiProxy
│   │   ├── sockets/             # index.ts (Socket.IO JWT auth + location/SOS rooms)
│   │   └── server.ts            # Express + HTTP + Socket.IO bootstrap
│   ├── .env.example
│   └── package.json
│
└── ai-engine/                   # Phase 4 — Python FastAPI Microservice
    ├── app/
    │   ├── main.py              # FastAPI app, CORS, /health
    │   ├── routers/             # risk.py (/risk/assess), assistant.py (/assistant/chat)
    │   ├── schemas/             # Pydantic v2 models
    │   └── services/            # risk_engine.py, safety_assistant.py
    ├── tests/
    ├── .env.example
    └── requirements.txt
```

---

## 2. Environment Variables (`.env.example` Templates)

- **`backend/.env.example`**:
  `PORT=5000`, `NODE_ENV=development`, `MONGODB_URI=mongodb://127.0.0.1:27017/ai_guardian`, `JWT_ACCESS_SECRET=`, `JWT_REFRESH_SECRET=`, `JWT_ACCESS_EXPIRES_IN=15m`, `JWT_REFRESH_EXPIRES_IN=30d`, `AI_ENGINE_URL=http://127.0.0.1:8000`, `FCM_SERVER_KEY=`, `SMS_PROVIDER=mock`, `SMTP_HOST=`, `CORS_ORIGIN=*`.
- **`mobile/.env.example`**:
  `EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api`, `EXPO_PUBLIC_SOCKET_URL=http://10.0.2.2:5000`.
- **`ai-engine/.env.example`**:
  `PORT=8000`, `LOG_LEVEL=info`, `LLM_API_KEY=` (optional; deterministic safety fallback must work without external keys).

---

## 3. Database Schema Specification (8 MongoDB Collections in `backend/src/models/index.ts`)

Create all 8 Mongoose models in Phase 2 so Phase 3 & Phase 4 build on a stable schema:

1. **`users`**:
   `_id`, `name`, `email` (unique, lowercase, indexed), `passwordHash`, `phone`, `countryCode` (default `'IN'`), `themePreference` (`'light' | 'dark' | 'system'`, default `'system'`), `fcmTokens: string[]`, `sosCountdownSeconds` (default `5`), `voiceSOSEnabled` (default `false`), `resetOtpHash`, `resetOtpExpiresAt`, `createdAt`, `updatedAt`.
2. **`refreshtokens`**:
   `_id`, `userId` (ref `users`, indexed), `tokenHash` (unique), `familyId` (indexed), `isRevoked` (default `false`), `replacedByTokenHash`, `expiresAt` (MongoDB TTL index), `createdAt`.
   - **Security Rule:** Implement rotating refresh tokens with reuse detection—if an already-revoked token is presented to `/api/auth/refresh`, immediately revoke every token in that `familyId` and return `401`.
3. **`trustedcontacts`**:
   `_id`, `userId` (ref `users`, indexed), `name`, `phone`, `relationship`, `priority` (`1..5`), `notifyViaSMS` (default `true`), `notifyViaPush` (default `true`), `isVerified` (default `false`), `createdAt`, `updatedAt`.
4. **`sosevents`**:
   `_id`, `userId` (ref `users`, indexed), `status` (`'ACTIVE' | 'RESOLVED' | 'CANCELLED'`), `triggerSource` (`'MANUAL' | 'JOURNEY_ESCALATION' | 'VOICE'`), `initialLocation: { lat, lng, accuracy }`, `locationSessionId` (ref `locationsessions`), `triggeredAt`, `resolvedAt`, `notes`.
5. **`alertdeliveries`**:
   `_id`, `sosEventId` (ref `sosevents`, indexed), `contactId` (ref `trustedcontacts`), `contactName`, `contactPhone`, `channel` (`'PUSH' | 'SMS'`), `status` (`'PENDING' | 'SENT' | 'DELIVERED' | 'FAILED'`), `providerMessageId`, `errorMessage`, `sentAt`.
6. **`locationsessions`**:
   `_id`, `userId` (ref `users`, indexed), `purpose` (`'SOS' | 'SAFE_JOURNEY' | 'MANUAL_SHARE'`), `status` (`'ACTIVE' | 'STOPPED' | 'EXPIRED'`), `consentGrantedAt` (required `Date`), `sharedWithContactIds: ObjectId[]`, `lastLocation: { lat, lng, accuracy, speed, timestamp }`, `points: [{ lat, lng, accuracy, timestamp }]`, `startedAt`, `endedAt`, `expiresAt`.
7. **`safejourneys`**:
   `_id`, `userId` (ref `users`, indexed), `destinationName`, `destinationCoords: { lat, lng }`, `status` (`'ACTIVE' | 'COMPLETED' | 'EXTENDED' | 'ESCALATED' | 'CANCELLED'`), `startedAt`, `expectedArrivalAt`, `checkInIntervalMinutes`, `lastCheckInAt`, `gracePeriodMinutes` (default `5`), `locationSessionId` (ref `locationsessions`), `escalatedSOSEventId` (ref `sosevents`).
8. **`riskassessments`**:
   `_id`, `userId` (ref `users`, indexed), `location: { lat, lng }`, `score` (`0..100`), `level` (`'LOW' | 'MODERATE' | 'HIGH'`), `factors: [{ name, impact, description }]`, `recommendations: string[]`, `modelVersion`, `createdAt`.

---

## 4. REST API Contracts

### Phase 2 Endpoints (Core Auth & Health)
- `GET /api/health` -> `{ status: "ok", timestamp, db: "connected" | "disconnected" }`
- `POST /api/auth/register` — `{ name, email, password, phone?, countryCode? }` -> `201` `{ user, accessToken, refreshToken }`
- `POST /api/auth/login` — `{ email, password }` -> `200` `{ user, accessToken, refreshToken }`
- `POST /api/auth/refresh` — `{ refreshToken }` -> `200` `{ accessToken, refreshToken }` (rotates token; revokes family on reuse)
- `POST /api/auth/logout` — `{ refreshToken }` -> `200` `{ message: "Logged out" }`
- `GET /api/users/profile` (Auth) -> `200` `{ user }`

### Phase 3 Endpoints (Core Safety)
All routes below (except auth recovery) require `Authorization: Bearer <accessToken>` and Zod validation:
- **Recovery & Profile:**
  - `POST /api/auth/forgot-password`, `POST /api/auth/verify-otp`, `POST /api/auth/reset-password`
  - `PATCH /api/users/profile` (update name, phone, countryCode, themePreference, sosCountdownSeconds)
  - `POST /api/users/fcm-token` (`{ token, platform: "android" }`)
- **Trusted Contacts:**
  - `GET /api/contacts`, `POST /api/contacts` (max 5/user), `PATCH /api/contacts/:id`, `DELETE /api/contacts/:id`
- **SOS & History:**
  - `POST /api/sos/trigger` (`{ triggerSource, initialLocation?, consentForLiveLocation }`)
  - `GET /api/sos/active`, `PATCH /api/sos/:id/resolve`, `GET /api/sos/history`
- **Live Location Sessions:**
  - `POST /api/location/sessions` (must enforce `consentGranted === true`, else `400`)
  - `GET /api/location/sessions/active`, `PATCH /api/location/sessions/:id/stop`
- **Safe Journeys:**
  - `POST /api/journeys`, `GET /api/journeys/active`, `PATCH /api/journeys/:id/checkin`, `PATCH /api/journeys/:id/extend`, `PATCH /api/journeys/:id/complete`, `GET /api/journeys/history`

### Phase 4 Endpoints (FastAPI `ai-engine/` + Node Proxy)
- **Node Proxy (Auth):** `POST /api/ai/risk/assess` (persists to `riskassessments`), `POST /api/ai/assistant/chat`.
- **FastAPI `ai-engine/`:**
  - `GET /health` -> `{ "status": "ok", "service": "ai-guardian-engine" }`
  - `POST /risk/assess` -> Input `{ lat, lng, local_hour, is_solo, context? }`, Output `{ score, level, factors: [{ name, impact, description }], recommendations, model_version }`
  - `POST /assistant/chat` -> Input `{ message, history, country_code }`, Output `{ reply, suggest_sos, quick_actions }`

---

## 5. Socket.IO Real-Time Protocol (`backend/src/sockets/`)

- **Auth Handshake:** Clients pass `auth: { token: accessToken }`. Reject invalid/expired tokens on connection.
- **Rooms:** `user:<userId>` (delivery updates, journey alerts) and `location:<sessionId>` (live GPS stream).
- **Client -> Server:** `location:join`, `location:update` (`{ sessionId, lat, lng, accuracy, speed, timestamp }`), `location:stop`.
- **Server -> Client:** `location:broadcast`, `sos:delivery_update`, `journey:escalated`.

---

## 6. Strict Rules for Antigravity (Greenfield Execution)

1. **Build Strictly Phase-by-Phase:** Do not jump ahead to Phase 3 or 4 until Phase 1 and Phase 2 compile cleanly and pass verification.
2. **Never Compromise Zero-Delay SOS:** `EmergencySheet.tsx` must work offline and before login in every phase.
3. **Never Implement Covert Tracking:** Location tracking requires explicit `consentGranted: true`, a visible Android foreground notification, and a one-tap stop button.
4. **Honest Placeholders Only:** Until a phase is implemented, render `PhasePlaceholderScreen` (*"Arrives in Phase N"*)—never fabricate mock safety data.
5. **Strict TypeScript & Zod Parity:** Avoid `any`; validate all API payloads with Zod and mirror types in `mobile/src/types/`.
6. **Secure Token Hygiene:** Store JWTs only in `expo-secure-store` (never `AsyncStorage`); redact sensitive fields in Pino logs.

---

## 7. Step-by-Step Build Order for Antigravity

Execute in this exact sequence and verify after each phase:

1. **Phase 1 — Mobile Foundation (`AI-Guardian/mobile/`):**
   - Initialize Expo SDK 58 + React Native 0.88 + TypeScript project and install Phase 1 dependencies.
   - Build `constants/emergencyNumbers.ts` (India + 7 countries), MD3 Light/Dark/System theme, Zustand stores (`useAuthStore`, `useThemeStore`), React Navigation 7 tree, `EmergencySheet.tsx`, `SplashScreen.tsx`, `OnboardingScreen.tsx`, `LoginScreen.tsx`, `RegisterScreen.tsx` (with password strength meter), `HomeScreen.tsx`, `ProfileScreen.tsx`, and `PhasePlaceholderScreen.tsx`.
   - **Verify:** `npx tsc --noEmit` passes; offline pre-login `EmergencySheet` works.
2. **Phase 2 — Backend Foundation & Auth (`AI-Guardian/backend/`):**
   - Initialize Node.js + Express + TypeScript + Mongoose + Socket.IO + Helmet + Pino + Zod project.
   - Create all 8 MongoDB collections in `src/models/index.ts`.
   - Implement `/api/health`, `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh` (rotating + reuse detection), `/api/auth/logout`, `/api/users/profile`.
   - Wire mobile `src/api/client.ts` (with automatic refresh interceptor) to Phase 2 backend.
   - **Verify:** `npx tsc --noEmit` in both `backend/` and `mobile/`; auth endpoints verified.
3. **Phase 3A — Backend Core Safety APIs & Sockets:**
   - Implement Contacts CRUD, Forgot Password/OTP, Profile/FCM updates, SOS trigger/resolve/history + alert delivery service, Location Sessions + Socket.IO handlers, and Safe Journeys + escalation check.
   - **Verify:** `npx tsc --noEmit` and route smoke tests.
4. **Phase 3B — Mobile Core Safety Features:**
   - Build Trusted Contacts, SOS Countdown + Active SOS + offline SMS fallback, Consent-based Live Location + background task + Socket.IO client, Safe Journey timer, Emergency History, Notifications (FCM + Notifee), and Forgot Password/OTP screens.
   - **Verify:** `npx tsc --noEmit` and Metro bundle check.
5. **Phase 4 — AI Engine (`AI-Guardian/ai-engine/`) & Integration:**
   - Build FastAPI `/health`, `/risk/assess`, `/assistant/chat`, add Node backend proxy routes, and replace Phase 4 mobile placeholders (`RiskAssessmentCard`, `AIAssistantScreen`, opt-in `VoiceSOSSettings`).
   - **Verify:** `pytest` / FastAPI schema tests + `npx tsc --noEmit`.
6. **Phase 5 — Hardening & Android Release:**
   - Run security audit (`npm audit`, Helmet/CORS/rate-limit/Zod/secret checks), complete Android physical device QA checklist, and configure signed APK/AAB build (`eas.json` / Gradle).