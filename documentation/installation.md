# Installation – Mobile app (Expo)

The app is an **Expo SDK 58** project (React Native 0.88, TypeScript, React Navigation). In Phases 1–2 it runs in **Expo Go**, with no Android Studio, Gradle or emulator needed. From Phase 3, native features (background location, FCM, voice) need an Expo **development build**, created with EAS Build.

Backend and AI-engine setup are added in Phases 2 and 4.

## 1. Prerequisites

| Tool | Version |
|---|---|
| Node.js | ≥ 22.11 (tested with 24.14) |
| Android phone | Android 10+ with **Expo Go** from the Play Store |
| Network | Phone and PC on the **same Wi-Fi** |

## 2. Install

```powershell
cd AI-Guardian\mobile
npm install
copy .env.example .env
```

`.env`:

| Key | Value |
|---|---|
| `EXPO_PUBLIC_API_BASE_URL` | Phone: `http://<PC LAN IP>:5000/api` (find the IP with `ipconfig`). Emulator: `http://10.0.2.2:5000/api`. Production: an HTTPS URL. |

`EXPO_PUBLIC_*` values are bundled into the app, so never put secrets in them.

## 3. Run on your phone with Expo Go

```powershell
npx expo start --lan
```

1. Open **Expo Go** on the phone and tap **Scan QR code**.
2. Scan the QR code shown in the terminal, or enter `exp://<PC LAN IP>:8081` by hand.
3. The app loads. Shake the phone to open the developer menu (Reload, etc.).

If the phone can't connect (college/office Wi-Fi often blocks device-to-device traffic), use a tunnel:

```powershell
npx expo start --tunnel
```

Windows Firewall: allow **Node.js** on private networks when prompted, or the phone can't reach port 8081.

## 4. Quality checks

```powershell
npm run typecheck   # TypeScript
npm run lint        # expo lint (ESLint)
npm test            # Jest + React Native Testing Library
npm run doctor      # expo-doctor dependency/config checks
```

## 5. Phase 1 behaviour

| Area | What works now |
|---|---|
| Splash | Animated brand splash while preferences and the secure session load. |
| Onboarding | Three slides, Skip/Next. Shown once. |
| Login / Register | Zod validation, password strength meter, terms consent, API calls to `/api/auth/*`. With no backend yet, the app shows "Cannot reach the AI Guardian server". |
| Emergency (signed out) | "In danger? Call 112" on the login screen. |
| Dev preview | Development only: **Preview the app without an account** opens the dashboard, clearly labelled. |
| Home dashboard | Greeting, SOS → emergency sheet (dialer for 112 / police / ambulance / women helpline, country-configurable), status tiles, quick actions. |
| Profile | Light/dark/system theme, emergency region, sign out. |
| Later-phase features | A "coming in Phase N" screen. No fake data. |

## 6. Development builds (Phase 3+)

Expo Go can't run custom native code. When background location, Firebase push and voice SOS arrive, create a development build using EAS Build. Your PC needs no Android SDK:

```powershell
npm install -g eas-cli
eas login
eas build --profile development --platform android
```

Install the resulting APK on the phone, then run `npx expo start` and open it in that app instead of Expo Go.
