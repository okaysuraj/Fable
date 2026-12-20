# Fable

Fable is a mobile-first group messaging and calling platform backed by an Express + Prisma API connected directly to **Neon PostgreSQL**. The web frontend is a public marketing and capability showcase landing page; the **Expo mobile app** is the full-featured client.

## Architecture

| Package | Role | Stack |
| --- | --- | --- |
| [`backend/`](backend/README.md) | REST API, WebSocket realtime, durable push worker, media storage, WebRTC signaling & Mediasoup SFU | Node.js `>=22.13`, Express `5.3`, Prisma `7.10` (`@prisma/adapter-pg`), TypeScript `7.1`, PostgreSQL (**Neon Cloud**), Firebase Admin `14.7`, Mediasoup `3.34`, Zod `4.6`, Helmet `9.0` |
| [`mobile/`](mobile/README.md) | Full-fledged iOS & Android application | **Expo SDK `58.1.4`**, Expo Router `58.1`, React Native `0.88.2`, React `19.3.0`, TypeScript `6.0.3`, Reanimated `4.7.1`, Gesture Handler `3.3.0`, Firebase `13.5`, WebRTC `155.0.2`, Mediasoup Client `3.29` |
| [`frontend/`](frontend/README.md) | Public marketing & capability landing page only | React `19.3.1`, Vite `8.4.4`, TypeScript `7.1` |

> **Database note:** Local Docker PostgreSQL is not used. Fable connects directly to **Neon Cloud PostgreSQL** with strict TLS verification (`sslmode=require`, `sslaccept=strict`). Both pooled (`DATABASE_URL`) and direct (`DIRECT_DATABASE_URL`) Neon URLs are configured in `backend/.env`.
>
> **Backend note:** The repository uses Node.js/Express/Prisma (not Python/FastAPI).

## Key Capabilities (Mobile App)

- **Identity & Auth:** Firebase Email/Password with mandatory email verification, password reset, and Google Sign-In (`react-native-nitro-google-signin`), backed by server-verified Firebase ID tokens and PostgreSQL membership authorization.
- **Workspaces & Channels:** Multi-workspace switching, public and private group channels, direct messages, contact discovery by email or phone number, invitations, role management, ownership transfer, and audit events.
- **Messaging & Media:** Real-time WebSocket updates backed by PostgreSQL `LISTEN/NOTIFY`, cursor-paginated history, full-text message search, replies, reactions, edits, deletes, pins, typing indicators, read cursors, private image/document attachments (`sharp` normalization + disk or S3-compatible object storage), and idempotent mutations.
- **Voice & Video Calling:** 1:1 WebRTC calls with native CallKit / ConnectionService integration (`react-native-callkeep` + local `fable-voip` iOS module) and optional group audio/video calls via Mediasoup SFU (up to 12 participants) with operator-owned coturn TURN configuration.
- **Push Notifications:** Durable push delivery worker supporting FCM (Android) and APNs (iOS), per-conversation muting, and tap-to-open navigation.

## Quick Start

### 1. Backend API (connected to Neon Cloud)

```bash
cd backend
npm install
# Configure backend/.env from backend/.env.example with your Neon URLs and Firebase Admin credentials
npm run prisma:generate
npm run db:check        # Verifies Neon pooled, direct, and LISTEN/NOTIFY round-trip
npm run dev             # Starts API on http://localhost:5000 (with embedded worker by default)
```

### 2. Mobile App (full application)

```bash
cd mobile
npm install
# Configure mobile/.env from mobile/.env.example with Firebase Web/OAuth settings and API URL
npx expo start          # Use a development build for Google Sign-In, push, and WebRTC calls
```

### 3. Web Landing Page (marketing showcase)

```bash
cd frontend
npm install
# Optionally set VITE_APP_STORE_URL and VITE_PLAY_STORE_URL in frontend/.env
npm run dev             # Starts landing page on http://localhost:3000
```

## Verification Commands

Run these before shipping:

```bash
# Backend
cd backend && npm run check && npm run db:check

# Mobile
cd mobile && npm run check && npx expo install --check

# Frontend
cd frontend && npm run check
```

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — System boundaries, data model, security, realtime, and calling architecture.
- [docs/FEATURE_PARITY.md](docs/FEATURE_PARITY.md) — Platform scope (mobile app vs. marketing web landing page) and API coverage.
- [docs/DESIGN.md](docs/DESIGN.md) — Visual language, typography, themes, motion, and accessibility principles.
- [docs/PRODUCTION_AUDIT.md](docs/PRODUCTION_AUDIT.md) — Current production readiness status, verification evidence, and remaining operator requirements.
