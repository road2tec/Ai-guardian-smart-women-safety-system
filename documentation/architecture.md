# AI Guardian – Architecture & Implementation Roadmap

## 1. Requirements analysis (summary)

| Concern | Decision |
|---|---|
| Life-safety first | Manual SOS never waits for AI, network, or GPS. Direct dial (`tel:`) and SMS fallbacks are always reachable. |
| Honesty | The app only reports a notification/SMS as *delivered* when a provider confirms it. Every attempt is stored with its own status. |
| Privacy | Location is shared only after explicit consent, only with verified trusted contacts, and only while sharing is active. No secret tracking or recording. |
| Reliability | Background location runs as an Android foreground service with a persistent notification. Last-known location is used (with timestamp + accuracy) when a fresh fix is unavailable. |
| Explainable AI | Risk engine starts rule-based and returns the signals behind each score. No invented accuracy claims. |

## 2. System overview

```
┌──────────────────────────┐      HTTPS / JWT       ┌───────────────────────────┐   HTTP (internal)  ┌──────────────────────┐
│  mobile/ (React Native)  │ ─────────────────────▶ │  backend/ (Node+Express)  │ ─────────────────▶ │ ai-engine/ (FastAPI) │
│  TypeScript, Expo SDK 58 │ ◀── Socket.IO (JWT) ── │  TypeScript, Socket.IO    │                    │ rule-based risk +    │
│  Zustand, RHF+Zod        │                        │  Mongoose ─▶ MongoDB Atlas│                    │ optional ML model    │
└──────────┬───────────────┘                        └─────────────┬─────────────┘                    └──────────────────────┘
           │ native: Fused Location, FGS,                         │ Firebase Admin (FCM)
           │ SpeechRecognizer, Keystore, Notifee                  ▼
           ▼                                               Push notifications to trusted contacts
   Android OS (dialer, SMS app, permissions)
```

## 3. Mobile architecture (Phase 1 scope)

**Runtime choice:** Expo SDK 58 (managed workflow, React Native 0.88). Phases 1–2 run in Expo Go. From Phase 3, native features (foreground-service location, FCM/Notifee, on-device speech recognition) need an Expo development build from EAS Build, with custom native code added through config plugins / Expo Modules (Kotlin) where needed. This keeps all the native capability while avoiding a heavy local Android toolchain.

### 3.1 Layers

| Layer | Folder | Responsibility |
|---|---|---|
| Screens | `src/screens/<feature>/` | Composition of components; no direct API/storage calls. |
| Components | `src/components/` | Reusable, themed, accessible UI primitives (Button, TextField, Card, Screen, SOSButton, GradientBackground…). |
| Navigation | `src/navigation/` | Root stack → Auth stack / Main tabs. Typed route params. |
| State | `src/store/` | Zustand stores (`authStore`, `settingsStore`). Hydrated at splash. |
| API | `src/api/` | Axios client, interceptors (bearer token, refresh rotation, error normalisation), endpoint modules. |
| Services | `src/services/` | Device-facing logic: secure token storage (Keychain/Keystore), emergency dialer, preferences. |
| Validation | `src/utils/validation.ts` | Zod schemas shared by forms (mirrors backend rules). |
| Theme | `src/theme/` | Colour tokens (light/dark), typography, spacing, radii, shadows; Paper theme adapter; Tailwind config mirrors tokens. |
| Constants | `src/constants/` | Config (API base URL), emergency numbers by country, onboarding copy. |
| Types | `src/types/` | Domain types shared across layers. |
| Native / permissions / hooks | `src/native`, `src/permissions`, `src/hooks` | Native-module bridges (Phase 3–4), permission helpers, reusable hooks. |

### 3.2 Navigation map

```
RootStack
├── Splash                (hydrates auth + settings, decides route)
├── Onboarding            (3 slides, shown once)
├── Auth (stack)
│   ├── Login
│   ├── Register
│   ├── ForgotPassword    (Phase 3)
│   └── OtpVerification   (Phase 3)
└── Main (bottom tabs)
    ├── Home              (dashboard + SOS)
    ├── Contacts          (Phase 3)
    ├── Location          (Phase 3)
    ├── Assistant         (Phase 4)
    └── Profile           (Phase 3)
```

Tabs whose features land in later phases show an honest "coming in Phase N" state rather than fake data.

### 3.3 State & storage

| Data | Where | Why |
|---|---|---|
| Access + refresh tokens | `expo-secure-store` (Android Keystore-backed) | Sensitive. |
| Onboarding done, theme mode, country | AsyncStorage | Non-sensitive preferences. |
| Current user profile | Zustand (memory) | Re-fetched from API on launch. |

### 3.4 Auth flow (client side)

1. Login/Register → `POST /api/auth/login|register` → `{ user, accessToken, refreshToken }`.
2. Tokens saved to Keystore; user saved in `authStore`.
3. Axios request interceptor attaches `Authorization: Bearer`.
4. On `401`, a single in-flight `POST /api/auth/refresh` rotates tokens; queued requests retry once. Refresh failure → logout.

### 3.5 SOS (as of Phase 1)

The Home SOS button opens an emergency sheet. In Phase 1 it offers **Call 112** (country-configurable) through the system dialer. The user always confirms the call; the app never dials on its own. Alerting contacts, the countdown, and live sharing come in Phase 3. The sheet says plainly that they are not active yet.

## 4. Backend & AI (later phases, summarised)

- `backend/`: Express + TypeScript. Routes, controllers, services, Mongoose models for the 8 collections, Zod validators, Helmet, CORS, rate limiting, JWT access + hashed rotating refresh tokens, Socket.IO with JWT handshake and per-user / per-emergency rooms.
- `ai-engine/`: FastAPI with a transparent weighted-rule risk engine (`/risk/assess`) that returns `score`, `level`, `signals[]`, `explanation`, `recommendedActions[]`, `uncertainty`. A model slot is loaded via `MODEL_PATH` only when a validated model exists.

## 5. Roadmap

| Phase | Scope | Exit criteria |
|---|---|---|
| **1 – Mobile foundation** (this phase) | Expo SDK 58 + TS project (React Native 0.88), dependencies, theme (light/dark), reusable components, navigation, Splash, Onboarding, Login, Register, Home dashboard, API client and secure token storage scaffolding. | `tsc`, ESLint, Jest and expo-doctor pass; the app runs in Expo Go on a phone. |
| 2 – Backend & DB | Express/TS server, Mongo Atlas connection, 8 Mongoose models + indexes, standard responses, error handling, logging, `.env.example`, MongoDB docs. | Server boots, collections visible in Compass, health endpoint and model tests pass. |
| 3 – Core features | Auth (register/login/refresh/reset/OTP), profile, contacts CRUD, SOS workflow + countdown, location (Fused provider, foreground service), live sharing via Socket.IO, FCM + Notifee, SMS/dial fallbacks, history, journey timer. | API tests (Jest + Supertest + mongodb-memory-server), Postman collection, SOS scenarios on device. |
| 4 – AI | FastAPI risk engine + tests, backend proxy, risk screen, safety assistant, voice-activated SOS (native SpeechRecognizer module, visible indicator). | pytest passes, end-to-end risk call from app. |
| 5 – Hardening & release | Security review, permission tests, physical-device test matrix, signed APK/AAB, Play readiness, deployment docs. | Release build installs on a physical device; docs complete. |
