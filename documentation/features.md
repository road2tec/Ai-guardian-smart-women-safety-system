# Feature Specification & React Native Mobile UI Guide: AI Guardian

**Target App:** `AI-Guardian/mobile/` (React Native 0.88 + Expo SDK 58 + TypeScript)  
**Build Mode:** **From Scratch (Phase 1 → Phase 5)**  
**Companion Services:** `AI-Guardian/backend/` (Node/Express/MongoDB/Socket.IO) & `AI-Guardian/ai-engine/` (Python FastAPI)

This document specifies every mobile screen, component, Zustand store, permission flow, and edge case so **Antigravity** can build the React Native app cleanly from scratch.

---

## 1. Mobile Technology Stack & Dependencies

### Core Stack (Install in Phase 1)
- **Framework:** Expo SDK 58, React Native 0.88, TypeScript (strict mode)
- **Navigation:** React Navigation 7 (`@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`, `react-native-screens`, `react-native-safe-area-context`)
- **State Management:** `zustand`
- **Forms & Validation:** `react-hook-form`, `zod`, `@hookform/resolvers`
- **Animations & UI:** `react-native-reanimated` (v4), `react-native-paper` (MD3), `@expo/vector-icons`
- **Secure Storage & Native Links:** `expo-secure-store`, `expo-linking`, `expo-haptics`
- **HTTP Client:** `axios` (for clean JWT refresh-token rotation interceptors)

### Phase 3 & Phase 4 Additions
- **Location & Background Tasks (Phase 3):** `expo-location`, `expo-task-manager`
- **Real-Time Streaming (Phase 3):** `socket.io-client`
- **Push & Local Notifications (Phase 3):** `@react-native-firebase/app`, `@react-native-firebase/messaging`, `@notifee/react-native`
- **Offline SMS & Network State (Phase 3):** `expo-sms`, `@react-native-community/netinfo`
- **Opt-In Voice SOS (Phase 4):** `expo-speech` / `@react-native-voice/voice`

---

## 2. Complete Navigation Architecture

```text
RootNavigator (Native Stack)
├── SplashScreen                                         [Phase 1]
├── OnboardingScreen                                     [Phase 1]
├── AuthStack (Unauthenticated — ALWAYS includes direct EmergencySheet trigger)
│   ├── LoginScreen                                      [Phase 1]
│   ├── RegisterScreen                                   [Phase 1]
│   ├── ForgotPasswordScreen                             [Phase 3]
│   └── OTPVerificationScreen                            [Phase 3]
└── MainTabNavigator (Authenticated)
    ├── HomeTab (HomeScreen)                             [Phase 1]
    ├── SafetyTab (SafeJourneyScreen / LiveLocation)     [Phase 3 — PhasePlaceholder in Phase 1-2]
    ├── ContactsTab (TrustedContactsScreen)              [Phase 3 — PhasePlaceholder in Phase 1-2]
    ├── AssistantTab (AIAssistantScreen)                 [Phase 4 — PhasePlaceholder in Phase 1-3]
    └── ProfileTab (ProfileScreen)                       [Phase 1]

Global Modals / Stack Screens (EmergencySheet accessible from ANY screen, even AuthStack):
├── EmergencySheet (Zero-delay offline dialer)           [Phase 1]
├── SOSCountdownModal & SOSActiveScreen                  [Phase 3]
├── AddEditContactModal                                  [Phase 3]
├── EmergencyHistoryScreen & EmergencyDetailScreen       [Phase 3]
└── NotificationsScreen                                  [Phase 3]
```

---

## 3. Phase 1 Screen Specifications (Build First From Scratch)

### 3.1 `SplashScreen.tsx`
- Branded Reanimated entrance animation (shield/guardian icon + app title).
- Checks `expo-secure-store` for `accessToken`/`refreshToken` and onboarding completion flag.
- Routes to `OnboardingScreen` (first launch), `AuthStack` (logged out), or `MainTabNavigator` (authenticated).

### 3.2 `OnboardingScreen.tsx`
- 3 horizontal swipeable slides with Reanimated pagination indicators:
  1. **Zero-Delay SOS:** Instant offline emergency dialer anytime.
  2. **Consent-Based Privacy:** You control when location is shared—never covert.
  3. **Trusted Safety Network:** Alert trusted contacts and track safe journeys.
- Includes "Skip", "Next", "Get Started", plus a discreet **"Emergency Call (112)"** trigger.

### 3.3 `LoginScreen.tsx` & `RegisterScreen.tsx`
- Built with `react-hook-form` + `zod` schemas.
- **RegisterScreen** includes a live **Password Strength Meter** (Weak / Fair / Strong / Very Strong based on length, uppercase, lowercase, number, and symbol).
- Persists `accessToken` and `refreshToken` exclusively in `expo-secure-store`.
- **Mandatory Pre-Login SOS:** Prominent top/bottom **"Emergency SOS"** button that opens `EmergencySheet` directly without logging in.
- **Forgot Password** link (renders `PhasePlaceholderScreen` in Phase 1–2; wired in Phase 3).

### 3.4 `HomeScreen.tsx`
- Greeting header + active safety status pill.
- Large, central, high-contrast **SOS Button** (`>= 120x120dp`, subtle Reanimated pulse):
  - In Phase 1–2: Opens `EmergencySheet` directly.
  - In Phase 3+: Opens `SOSCountdownModal` (with direct "Call Emergency Now" bypass to `EmergencySheet`).
- **Status Tiles:** Trusted Contacts count, Live Location status (`Off` / `Sharing`), Safe Journey status (`Idle` / `Active`).
- **Quick Action Cards:** Emergency Dialer, Trusted Contacts, Live Location, Safe Journey, AI Risk Check (Phase 3/4 cards honestly show *"Arrives in Phase N"* until built).

### 3.5 `EmergencySheet.tsx` (Zero-Delay Core Component)
- Bottom sheet / full-screen modal that opens in `< 150ms` with **zero network, GPS, or auth dependencies**.
- Reads selected country from `useThemeStore` (defaults to **India**).
- Renders large one-tap call buttons (`Linking.openURL('tel:...')`) for:
  - National Emergency (`112`)
  - Police (`100`)
  - Ambulance (`108`)
  - Women Helpline (`181`)
- Shows offline indicator gracefully if offline—never disables dial buttons.

### 3.6 `ProfileScreen.tsx`
- User info header (Name, Email, Phone).
- **Appearance Selector:** `Light` / `Dark` / `System` (persisted via Zustand + `expo-secure-store`).
- **Country Emergency Selector:** Picker for India (default) + 7 countries (US, UK, Canada, Australia, Germany, Singapore, UAE), immediately updating `EmergencySheet`.
- Links to **Emergency History**, **Notifications**, and **Voice SOS Settings** (honest Phase placeholders until built).
- **Logout Button:** Calls `POST /api/auth/logout`, clears `expo-secure-store`, resets stores, and navigates to `AuthStack`.

### 3.7 `PhasePlaceholderScreen.tsx` (Reusable Honest Status Component)
- Props: `featureName: string`, `phaseNumber: number`, `description: string`, `plannedCapabilities: string[]`.
- Clearly displays badge **`Arrives in Phase {phaseNumber}`** with zero fake metrics or dummy buttons.

---

## 4. Phase 3 Screen Specifications (Core Safety Features)

### 4.1 `TrustedContactsScreen.tsx` & `AddEditContactModal.tsx`
- Lists up to 5 trusted contacts sorted by `priority` (1 = Primary).
- Add / Edit modal with Zod validation:
  - `name` (2–60 chars), `phone` (country-code aware, default `+91`), `relationship` (`Family`, `Friend`, `Partner`, `Colleague`, `Other`), `priority` (`1..5`), `notifyViaSMS` (switch), `notifyViaPush` (switch).
- Delete action with confirmation dialog.
- Clear empty state prompting the user to add their first trusted contact.

### 4.2 `SOSCountdownModal.tsx` & `SOSActiveScreen.tsx`
- **Countdown Modal:** Configurable `3s` / `5s` (default) / `10s` Reanimated circular countdown + `expo-haptics` pulse each second. Buttons: **Cancel SOS**, **Trigger Immediately**, **Call Emergency Now**.
- **Active SOS Screen:**
  1. Calls `POST /api/sos/trigger` immediately (non-blocking if GPS is still acquiring).
  2. If offline (`NetInfo`), immediately launches `expo-sms` pre-filled with SOS message + last known coordinates to all trusted contacts, keeping one-tap `tel:112` visible.
  3. Starts consent-backed live Socket.IO location stream (`5–10s` interval).
  4. Displays live per-contact alert delivery badges (`PENDING`, `SENT`, `DELIVERED`, `FAILED`).
  5. **"I'm Safe" Resolution:** Confirmation dialog -> `PATCH /api/sos/:id/resolve` -> Stops live location stream.

### 4.3 `LiveLocationScreen.tsx`
- **Consent Gate:** Before starting, displays an explicit consent modal explaining what coordinates are shared, with whom, and how to stop.
- Requests Foreground Location permission first, then Background Location permission with clear Android rationale.
- User selects duration (`15m`, `30m`, `1h`, `Until stopped`) and trusted contacts.
- Starts `locationsessions` + Socket.IO stream + Android Foreground Service notification (*"AI Guardian is sharing your live location — Tap to stop"*).
- Prominent red **"Stop Sharing"** button stops background task and calls `PATCH /api/location/sessions/:id/stop`.

### 4.4 `SafeJourneyScreen.tsx`
- Form: Destination label, optional destination coords, ETA duration (`15m`, `30m`, `45m`, `60m`, custom), optional check-in interval, grace period (default `5m`), and opt-in live location toggle.
- Active Journey view: Live countdown timer, progress bar, **"Arrived Safely"**, **"+10 Min"**, and **"Trigger SOS"** buttons.
- Notifee interactive check-in alerts (`Arrived Safely` / `Extend 10m`) before and at ETA; automatic backend escalation if missed past grace period.

### 4.5 `EmergencyHistoryScreen.tsx` & `EmergencyDetailScreen.tsx`
- Filtered history list (`All`, `SOS Events`, `Safe Journeys`).
- Detail view shows trigger/resolve timestamps, trigger source, per-contact `alertdeliveries` receipts, and location session summary.

### 4.6 `NotificationsScreen.tsx` (FCM + Notifee)
- Registers FCM device token via `POST /api/users/fcm-token`.
- Initializes Android Notifee channels: `sos_critical` (HIGH importance, sound + vibration), `journey_checkin` (HIGH importance, action buttons), `general_updates` (DEFAULT).
- Displays in-app notification feed with read/unread state.

### 4.7 `ForgotPasswordScreen.tsx` & `OTPVerificationScreen.tsx`
- 3-step recovery: Email -> 6-digit OTP (with 60s resend cooldown) -> New Password (reusing Password Strength Meter + Zod schema).

---

## 5. Phase 4 Screen Specifications (AI Engine)

### 5.1 `RiskAssessmentCard.tsx`
- Calls `POST /api/ai/risk/assess` (Node proxy -> FastAPI `/risk/assess`).
- Displays numeric risk score (`0–100`), risk badge (`LOW`, `MODERATE`, `HIGH`), 2–5 human-readable contributing factors, and actionable safety recommendations.

### 5.2 `AIAssistantScreen.tsx`
- Chat UI backed by `POST /api/ai/assistant/chat`.
- Persistent top safety banner (*"AI guidance only — in immediate danger, use Emergency SOS"*) with quick SOS button and starter prompt chips.

### 5.3 `VoiceSOSSettings.tsx`
- Disabled by default. Requires explicit opt-in + microphone permission rationale.
- Shows an unmistakable active-listening indicator when enabled; triggers the standard SOS countdown (never silent).

---

## 6. Zustand Store Layout (`mobile/src/store/`)

| Store | Phase | State & Actions |
|---|---|---|
| `useAuthStore.ts` | Phase 1 | User profile, `isAuthenticated`, `hasCompletedOnboarding`, secure token hydration, login/register/logout/refresh. |
| `useThemeStore.ts` | Phase 1 | `themeMode` (`light`/`dark`/`system`), `countryCode` (default `'IN'`), persisted preferences. |
| `useContactsStore.ts` | Phase 3 | `contacts[]`, loading/error, fetch/create/update/delete actions. |
| `useSOSStore.ts` | Phase 3 | `activeSOS`, `countdownSeconds`, `deliveries[]`, trigger/resolve/offline-SMS fallback. |
| `useLocationStore.ts` | Phase 3 | `consentGranted`, `activeSessionId`, `isTracking`, `socketConnected`, start/stop actions. |
| `useJourneyStore.ts` | Phase 3 | `activeJourney`, start/checkin/extend/complete actions. |
| `useAIStore.ts` | Phase 4 | `latestRiskAssessment`, `chatMessages[]`, `voiceSOSEnabled`. |

---

## 7. Critical Edge Cases

1. **401 Token Expiry Mid-SOS:** Axios interceptor queues concurrent requests and refreshes tokens via `POST /api/auth/refresh`. Never block `EmergencySheet` on auth failure.
2. **Permission Denial:** Show calm rationale + `Linking.openSettings()` button; never crash or loop prompts.
3. **Offline During Live Share:** Buffer up to 50 recent GPS points in memory, show "Offline — Reconnecting", and flush on Socket.IO reconnect.
4. **App Relaunch During Active SOS/Journey:** Rehydrate active sessions from `GET /api/sos/active` and `GET /api/journeys/active` on startup.
