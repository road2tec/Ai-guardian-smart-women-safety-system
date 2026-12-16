# AI Guardian – Smart Women Safety System

An AI-assisted personal safety app for Android: one-tap zero-delay SOS, trusted contacts, consent-based live location, safe-journey timers, and an explainable risk assistant.

## Project Components

| Part | Stack | Status |
|---|---|---|
| `mobile/` | Expo SDK 58 (React Native 0.88), TypeScript, React Navigation 7, Zustand, React Hook Form + Zod, Reanimated 4, React Native Paper, `expo-secure-store`, `expo-location`, `expo-sms`, `socket.io-client` | **Phases 1, 3B, 4 & 5 config complete** |
| `backend/` | Node.js, Express, TypeScript, Mongoose (8 MongoDB collections), Socket.IO, JWT, Zod, Helmet, Pino | **Phases 2, 3A & 4 proxy complete** |
| `ai-engine/` | Python, FastAPI, Pydantic v2, pytest | **Phase 4 complete** |
| `documentation/` | PRD, Features, Architecture, Installation, MongoDB Compass setup, Release checklist | **Complete** |

See [documentation/prd.md](documentation/prd.md), [documentation/features.md](documentation/features.md), [documentation/architecture.md](documentation/architecture.md), [documentation/installation.md](documentation/installation.md), [documentation/mongodb.md](documentation/mongodb.md), and [documentation/release-checklist.md](documentation/release-checklist.md).

## Safety Principles

1. **Zero-delay SOS:** Manual SOS never waits for AI, GPS, or the network. The emergency dialer (`112`/`100`/`108`/`181` in India + 7 countries) is always one tap away, even before sign-in.
2. **Honest delivery:** The app never reports an alert as delivered unless the provider confirms it.
3. **Consent-based privacy:** No secret tracking or recording. Location is shared only with explicit consent, only with chosen contacts, and only while sharing is active.
4. **User-confirmed calls:** The app never calls anyone silently; calls open the system dialer for confirmation.

## Run Everything in One Command (Windows PowerShell)

From the `AI-Guardian` folder:

```powershell
# Phone Hotspot / Wi-Fi mode
.\start-all.ps1

# USB cable mode (runs adb reverse for ports 8081 and 5000)
.\start-all.ps1 -Mode localhost
```

## Manual Setup & Quick Start

### 1. Backend (`backend/`)

```powershell
cd backend
npm install
copy .env.example .env   # set MONGODB_URI and two strong 32+ char JWT secrets
npm run sync-indexes     # creates all 8 MongoDB collections & indexes for MongoDB Compass
npm run dev              # starts API + Socket.IO on http://localhost:5000
```

### 2. AI Engine (`ai-engine/`, optional — Node backend includes a fallback)

```powershell
cd ai-engine
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### 3. Mobile App (`mobile/`)

```powershell
cd mobile
npm install
copy .env.example .env   # set EXPO_PUBLIC_API_BASE_URL to your PC IP or 127.0.0.1 (with adb reverse)
npx expo start --go --lan --clear
```

## Quality Checks

```powershell
# Backend
cd backend; npm run typecheck; npm run lint; npm test

# Mobile
cd mobile; npm run typecheck; npm run lint; npm test

# AI Engine
cd ai-engine; pytest -q
```
