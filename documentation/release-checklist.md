# Phase 5: Security Audit & Android Release Checklist

## 1. Security Verification
- [x] Rotating refresh tokens stored as SHA-256 hashes with `familyId` reuse detection.
- [x] JWTs stored exclusively in `expo-secure-store` (never `AsyncStorage`).
- [x] Helmet, CORS allowlist, `100kb` JSON limit, and auth/API rate limiters enabled.
- [x] Pino redacts `authorization`, `password`, `newPassword`, `otp`, `token`, `accessToken`, and `refreshToken`.
- [x] `.env` files excluded in `.gitignore`.

## 2. Physical Android Device QA Matrix
- [ ] **Offline SOS (Airplane Mode):** Open `EmergencySheet` from Login, Onboarding, and Home; confirm `112`/`100`/`108`/`181` opens system dialer in `< 150ms`.
- [ ] **Consent-Based Live Location:** Verify consent modal appears, Android foreground notification stays visible while sharing, and **Stop Sharing** ends tracking immediately.
- [ ] **Safe Journey Escalation:** Start a short journey, verify check-in / `+10 Min` / `Arrived Safely`.
- [ ] **Light / Dark / System Themes:** Verify contrast across all screens.

## 3. Android Release Builds (EAS)
- **QA APK:** `npx eas-cli build --profile preview --platform android`
- **Play Store AAB:** `npx eas-cli build --profile production --platform android`
