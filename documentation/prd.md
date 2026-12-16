# Product Requirements Document (PRD): AI Guardian – Smart Women Safety System

**Version:** 2.0 (Greenfield — Build From Scratch)  
**Target Platform:** Android (React Native / Expo) + Node.js/Express Backend + Python FastAPI AI Engine  
**Build Mode:** **From Scratch (Phase 1 → Phase 5)** in a brand-new repository  
**Primary Purpose:** Authoritative product specification for engineering and agentic development (**Antigravity**).

---

## 1. Executive Summary & Vision

**AI Guardian – Smart Women Safety System** is an AI-assisted personal safety Android application and backend platform built to help women access emergency help in a single tap and stay safely connected with trusted contacts.

This entire system is to be **built from scratch** in five structured phases (`Phase 1` through `Phase 5`).

### 1.1 Non-Negotiable Product Principles
Every screen, API endpoint, background service, and AI module **must** uphold these three core principles from Day 1:

1. **Zero-Delay SOS (Offline-First & Pre-Auth):**
   - The Emergency Dialer (`EmergencySheet`) must open immediately with one tap—**even before login** and without waiting for internet connectivity, GPS lock, backend response, or AI processing.
   - Default country is **India** (`112` National Emergency, `100` Police, `108` Ambulance, `181` Women Helpline), with **7 additional countries** selectable in Profile settings.
2. **Consent-Based Privacy (Zero Covert Tracking):**
   - Location sharing, background GPS, and voice triggers operate **strictly with explicit, informed user consent**.
   - There must be **no secret tracking, no hidden background surveillance, and no silent/unannounced calls**.
   - Active sharing must always show a clear visual status and Android foreground notification with a one-tap stop control.
3. **Honest Status (Zero Fake Data):**
   - Unbuilt future-phase features must display a transparent **"Arrives in Phase N"** placeholder screen rather than fabricated mock metrics, fake risk scores, or dummy AI chat responses.

---

## 2. Target Users & Core Journeys

### 2.1 Primary Personas
- **Daily Commuter / Student / Working Professional:** Travels alone during early mornings or late evenings; relies on Safe Journey timers, trusted contact check-ins, and explainable area risk checks.
- **User in Acute Distress:** Needs an unmistakable, zero-latency SOS trigger that works reliably even on poor or offline networks.
- **Trusted Contact (Family / Close Friend):** Receives immediate SMS/Push alerts with SOS status, timestamp, and live location updates when triggered.

### 2.2 Core User Journeys
1. **Pre-Login Emergency Access (Phase 1):** App opens -> User taps Emergency SOS on Login/Onboarding -> `EmergencySheet` opens instantly -> User dials `112`/`100`/`108`/`181` via native dialer with zero network dependency.
2. **Onboarding & Secure Auth (Phases 1–2):** Animated Splash -> 3-slide Onboarding -> Register/Login with Zod validation & password strength meter -> Rotating JWT tokens stored in `expo-secure-store` -> Home Dashboard.
3. **Trusted Contacts & Active SOS (Phase 3):** User adds up to 5 trusted contacts -> On SOS tap, configurable countdown runs with haptics & cancel option -> Backend logs `sosevents`, dispatches FCM Push + SMS alerts (`alertdeliveries`), and starts consent-backed Socket.IO live location streaming (`locationsessions`) -> User marks "I'm Safe" when resolved.
4. **Safe Journey Monitoring (Phase 3):** User sets destination + ETA + check-in interval -> Receives check-in prompts -> Can extend or mark "Arrived Safely" -> Missed check-in past grace period escalates alerts to trusted contacts.
5. **AI Risk & Safety Guidance (Phase 4):** User checks risk -> FastAPI `/risk/assess` returns an explainable risk score (0–100) with contributing factors -> User chats with AI Safety Assistant or opts into Voice SOS.

---

## 3. Phased Functional Requirements (Build From Scratch: Phase 1 → Phase 5)

### Phase 1: Mobile App Foundation (`AI-Guardian/mobile/`)
Build the complete React Native + Expo foundation first:

| ID | Requirement | Description |
|---|---|---|
| **FR-1.1** | **Project Setup & Theme System** | Scaffold Expo SDK 58 + React Native 0.88 + TypeScript (strict) + React Navigation 7 + Zustand + React Hook Form + Zod + Reanimated 4 + React Native Paper (MD3) + `expo-secure-store`. Support Light, Dark, and System themes. |
| **FR-1.2** | **Animated Splash & Onboarding** | `SplashScreen.tsx` (animated branding + auth/onboarding state check) and `OnboardingScreen.tsx` (3 slides explaining Zero-Delay SOS, Consent-Based Privacy, and Trusted Contacts). |
| **FR-1.3** | **Auth Screens & Secure Storage** | `LoginScreen.tsx` and `RegisterScreen.tsx` with Zod validation, real-time password strength meter, and `expo-secure-store` token persistence. Must include a visible pre-login Emergency SOS button. |
| **FR-1.4** | **Home Dashboard & Zero-Delay Emergency Sheet** | `HomeScreen.tsx` with central SOS trigger, status tiles, and quick actions. `EmergencySheet.tsx` opens instantly offline/pre-login with India default numbers (`112`, `100`, `108`, `181`) + 7 other countries. |
| **FR-1.5** | **Profile & Honest Placeholders** | `ProfileScreen.tsx` with Light/Dark/System theme toggle and country emergency directory selector. All unbuilt Phase 3/4 routes render a clean `PhasePlaceholderScreen` (*"Arrives in Phase N"*). |

### Phase 2: Backend Foundation, Auth & Database (`AI-Guardian/backend/`)
Build the Node.js + Express + MongoDB + Socket.IO server and connect Phase 1 auth/profile to it:

| ID | Requirement | Description |
|---|---|---|
| **FR-2.1** | **Backend Core & Security Middleware** | Node.js, Express, TypeScript, Mongoose (MongoDB / MongoDB Compass compatible), Socket.IO server setup, Zod request validation, Helmet security headers, CORS, rate limiting, and Pino structured logging. |
| **FR-2.2** | **8 MongoDB Collections (`models/index.ts`)** | Define and index all 8 Mongoose collections upfront: `users`, `refreshtokens`, `trustedcontacts`, `sosevents`, `alertdeliveries`, `locationsessions`, `safejourneys`, `riskassessments`. |
| **FR-2.3** | **Core Auth & Health APIs** | Implement `GET /api/health`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh` (rotating refresh tokens + token-family reuse detection), `POST /api/auth/logout`, and `GET /api/users/profile`. |
| **FR-2.4** | **Mobile-Backend Integration** | Connect Phase 1 mobile Login, Register, Profile, and automatic JWT refresh-token rotation interceptor to the Phase 2 backend. |

### Phase 3: Core Safety Features (Backend + Mobile)
Build all active safety workflows end-to-end:

| ID | Requirement | Description |
|---|---|---|
| **FR-3.1** | **Trusted Contacts CRUD** | Add, view, edit, reorder priority, and delete up to 5 trusted contacts (`name`, `phone`, `relationship`, `priority`, `notifyViaSMS`, `notifyViaPush`). |
| **FR-3.2** | **SOS Countdown & Trigger** | Configurable countdown (`3s`, `5s` default, `10s`) with Reanimated ring, haptic pulses, "Cancel SOS", "Trigger Now", and "Call Emergency Now" bypass. |
| **FR-3.3** | **Multi-Channel SOS Alerts (FCM + Notifee + SMS)** | Trigger creates `sosevents`, dispatches FCM Push notifications (Android high-priority Notifee channel) and SMS alerts (with offline native `expo-sms` fallback), and logs per-contact status in `alertdeliveries`. |
| **FR-3.4** | **Consent-Based Background Live Location** | Explicit consent modal -> Foreground/Background GPS (`expo-location` + `expo-task-manager`) -> Real-time Socket.IO streaming (`locationsessions`) -> Persistent Android foreground notification + one-tap "Stop Sharing". |
| **FR-3.5** | **Safe Journey Timer** | Set destination, ETA, check-in interval, and grace period (`safejourneys`). Supports "Arrived Safely", "+10 Min" extend, Notifee interactive check-in alerts, and automatic escalation if missed. |
| **FR-3.6** | **Emergency History & Notifications** | Chronological history of `sosevents` and `safejourneys` with delivery receipts (`alertdeliveries`), plus in-app Notifications screen and FCM device token registration. |
| **FR-3.7** | **Forgot Password & OTP** | Email-based 6-digit OTP flow (`forgot-password` -> `verify-otp` -> `reset-password`) with expiry, rate limiting, and refresh-token revocation. |

### Phase 4: AI Engine (`AI-Guardian/ai-engine/`) + Integration
Build the Python FastAPI microservice and replace Phase 4 placeholders in mobile:

| ID | Requirement | Description |
|---|---|---|
| **FR-4.1** | **Explainable Risk Score (`POST /risk/assess`)** | Python FastAPI endpoint returning a normalized `0–100` risk score, tier (`LOW`, `MODERATE`, `HIGH`), and human-readable contributing factors + safety tips, proxied by Node backend and stored in `riskassessments`. |
| **FR-4.2** | **AI Safety Assistant Chat** | Interactive situational safety chat backed by FastAPI `/assistant/chat`, with a persistent emergency SOS banner and disclaimer that AI does not replace emergency services. |
| **FR-4.3** | **Opt-In Voice SOS** | Disabled by default; explicit opt-in keyword trigger with active visual listening indicator that launches the standard SOS countdown (never silent). |

### Phase 5: Hardening & Android Production Release
| ID | Requirement | Description |
|---|---|---|
| **FR-5.1** | **Security Audit** | Dependency audit, Helmet/CORS/rate-limit check, JWT secret hygiene, Zod coverage check, PII log redaction check, and Android permission review. |
| **FR-5.2** | **Device Testing** | Full QA on physical Android devices (offline SOS in Airplane Mode, background GPS under Doze mode, Notifee channels, Light/Dark themes, reconnect handling). |
| **FR-5.3** | **Signed Android APK/AAB** | Configure EAS / Gradle release signing and produce signed Android APK (QA) and AAB (Play Store) artifacts. |

---

## 4. Country Emergency Directory (Offline Embedded)

Must be bundled directly inside `mobile/src/constants/` (zero network calls):

| Country | National / Primary | Police | Ambulance | Women / Safety Helpline |
|---|---|---|---|---|
| **India (Default)** | `112` | `100` | `108` | `181` |
| **United States** | `911` | `911` | `911` | `1-800-799-7233` |
| **United Kingdom** | `999` | `999` | `999` | `0808 2000 247` |
| **Canada** | `911` | `911` | `911` | `1-888-362-2111` |
| **Australia** | `000` | `000` | `000` | `1800 737 732` |
| **Germany** | `112` | `110` | `112` | `116 016` |
| **Singapore** | `999` | `999` | `995` | `1800-777-0000` |
| **United Arab Emirates** | `999` | `999` | `998` | `800 111` |

---

## 5. Non-Functional Requirements (NFRs)

- **Speed & Offline Resilience:** `EmergencySheet` opens in `< 150ms` offline; SOS trigger falls back immediately to native SMS/Dialer when offline.
- **Security:** 15m access tokens + rotating refresh tokens with reuse detection; tokens stored only in `expo-secure-store` (never `AsyncStorage`); Zod validation on all routes; Pino redacting `authorization`, `password`, and `token` fields.
- **Android Battery & Compliance:** Background GPS uses an explicit Android Foreground Service notification with adaptive polling (5–10s during SOS, 30s during Safe Journey).
- **Accessibility:** Minimum `48x48dp` touch targets (`64x64dp+` for primary SOS), full Light/Dark/System MD3 theme support, WCAG AA contrast.

---

## 6. Per-Phase Definition of Done

Before moving from Phase `N` to Phase `N+1`:
1. `npx tsc --noEmit` passes with zero errors in all active TypeScript workspaces.
2. Zero-delay SOS works offline and before login.
3. Unbuilt future features show honest `"Arrives in Phase N"` placeholders (no fake data).
4. No secrets or `.env` files are committed to Git.
