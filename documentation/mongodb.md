# MongoDB & MongoDB Compass Setup (Phase 2)

The `AI-Guardian/backend/` service uses **Mongoose** with **8 collections**:

| Collection | Model | Purpose |
|---|---|---|
| `users` | `User` | Registered user accounts (hashed passwords excluded from queries/JSON) |
| `refreshtokens` | `RefreshToken` | SHA-256 hashed rotating refresh tokens with TTL auto-cleanup |
| `trustedcontacts` | `TrustedContact` | Priority emergency contacts per user |
| `sosevents` | `SosEvent` | SOS triggers (`manual`, `voice`, `journey_overdue`) and GeoJSON coordinates |
| `alertdeliveries` | `AlertDelivery` | Per-contact SMS/push delivery status tracking |
| `locationsessions` | `LocationSession` | Consent-based live location sharing sessions |
| `safejourneys` | `SafeJourney` | Safe-journey timers and check-in states |
| `riskassessments` | `RiskAssessment` | Explainable AI risk scores and signals |

## 1. Configure `backend/.env`

```powershell
cd AI-Guardian\backend
copy .env.example .env
```

Generate two distinct strong secrets (at least 32 characters each) for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Set `MONGODB_URI` in `backend/.env`:
- **Local MongoDB Community Server:** `MONGODB_URI=mongodb://127.0.0.1:27017/ai-guardian`
- **MongoDB Atlas:** `MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/ai-guardian`

## 2. View Collections in MongoDB Compass

1. Ensure your local MongoDB service is running (or your Atlas cluster allows your IP).
2. Create all 8 collections and indexes immediately:
   ```powershell
   npm run sync-indexes
   ```
3. Open **MongoDB Compass**, paste the exact same `MONGODB_URI`, and click **Connect**.
4. Select the **`ai-guardian`** database to inspect all 8 collections and their indexes.

## 3. Start the Backend Server

```powershell
npm run dev
```

Verify it is running:
- `GET http://localhost:5000/api/health` returns `{"success":true,"data":{"status":"ok","database":"connected",...}}`.
