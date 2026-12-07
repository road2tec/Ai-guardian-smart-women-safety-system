# AI Guardian – Smart Women Safety System

An AI-assisted personal safety app for Android: one-tap SOS, trusted contacts, consent-based live location, safe-journey timers, and an explainable risk assistant.

| Part | Stack | Status |
|---|---|---|
| `mobile/` | Expo SDK 58 (React Native 0.88, New Architecture), TypeScript, React Navigation 7, Zustand, React Hook Form + Zod, Reanimated 4, React Native Paper, NativeWind, expo-secure-store | **Phase 1 complete** |
| `backend/` | Node.js, Express, TypeScript, Mongoose, Socket.IO, JWT | **Phase 2 complete** |
| `ai-engine/` | Python, FastAPI, scikit-learn | Phase 4 |
| `documentation/` | Architecture, install, API, security, deployment | Growing each phase |

See [documentation/architecture.md](documentation/architecture.md) for the architecture and the phased roadmap, [documentation/installation.md](documentation/installation.md) to run the mobile app, and [documentation/mongodb.md](documentation/mongodb.md) for MongoDB Compass setup.

## Safety principles

1. Manual SOS never waits for AI, GPS, or the network. The emergency dialer is always one tap away, even before sign-in.
2. The app never reports an alert as delivered unless the provider confirms it.
3. No secret tracking or recording. Location is shared only with consent, only with chosen contacts, and only while sharing is on.
4. The app never calls anyone silently. Calls go through the system dialer, so the user confirms each one.

## Quick start (backend)

```powershell
cd backend
npm install
copy .env.example .env   # set MONGODB_URI and two strong 32+ char JWT secrets
npm run sync-indexes     # creates all 8 MongoDB collections & indexes
npm run dev              # starts API + Socket.IO on http://localhost:5000
```

## Quick start (mobile)

```powershell
cd mobile
npm install
copy .env.example .env
 # scan the QR code with Expo Go on your phone
```

Quality checks:

```powershell
npm run typecheck
npm run lint
npm test
```
npx expo start --lan