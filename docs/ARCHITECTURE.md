# Fable Architecture

Current implemented architecture as of **20 December 2026**.

## System Overview

```text
Expo Mobile App (iOS & Android, SDK 58.1.4)
  ├── Firebase JS SDK 13.5.1 (Email/Password verification + reset)
  ├── Google Sign-In (react-native-nitro-google-signin 2.3.1)
  ├── HTTPS REST API (Authorization: Bearer <Firebase ID Token>)
  ├── WebSocket /api/events (invalidations only; no secrets or bodies)
  └── WebRTC / Mediasoup Client 3.29 (1:1 and group audio/video)
              │
              ▼
Express 5.3 API Server (backend/, Node.js >=22.13, TypeScript 7.1.2)
  ├── Firebase Admin SDK 14.7.0 (ID token + revocation verification)
  ├── Membership-scoped authorization (PostgreSQL is authoritative)
  ├── Prisma 7.10.1 + @prisma/adapter-pg (strict TLS Neon pool)
  ├── Direct PostgreSQL LISTEN/NOTIFY listener (fable_events)
  ├── Durable Push Worker (embedded locally, standalone in prod)
  ├── Media storage (private disk for single-host, S3-compatible for multi-host)
  └── Optional Mediasoup 3.34.1 SFU (/api/group-calls)
              │
              ▼
Neon Cloud PostgreSQL (schema: fable_development)
  ├── Pooled endpoint (-pooler) -> API queries via DATABASE_URL
  └── Direct endpoint -> Migrations (prisma.config.ts) & LISTEN/NOTIFY

React 19.3.1 + Vite 8.4.4 Web Frontend (frontend/)
  └── Static public marketing & capability landing page only
      (no runtime API dependency, no user authentication)
```

> Local Docker PostgreSQL is no longer used or configured. The backend uses Node.js/Express/Prisma directly against Neon Cloud PostgreSQL.

## Repository Layout

```text
README.md                 # Monorepo overview & quick start
backend/
  config/                 # Shared Neon TLS & calling config validators
  prisma/                 # schema.prisma + 16 reviewed SQL migrations
  prisma.config.ts        # Prisma 7 CLI datasource config (uses DIRECT_DATABASE_URL)
  scripts/                # db:check, prisma:deploy, db:roles:setup, calling setup/check
  src/
    app.ts                # Express 5 composition, Helmet 9, CORS, rate limits, error boundary
    index.ts              # Server bootstrap, WS attach, event listener, SFU, graceful shutdown
    worker.ts             # Standalone push/maintenance worker entry
    realtime.ts           # Authenticated WebSocket /api/events hub
    lib/                  # auth, access, config, prisma (PrismaPg), events, push, sfu, storage, ice
    routes/               # auth, workspace, channels, messages, media, contacts, team, calls, groupCalls, devices, settings, health
    workers/              # delivery, maintenance, runtime
frontend/
  src/                    # Static marketing landing page (LandingPage, LandingTour, StoreDownloads, Brand)
  public/                 # Brand SVGs, favicon, self-hosted fonts
mobile/
  src/app/                # Expo Router entry (_layout.tsx, index.tsx)
  src/components/         # Full messaging, directory, calling, workspace, profile, settings UI
  src/components/calling/ # 1:1 WebRTC + Mediasoup group calling providers & CallsView
  src/components/chat/    # Virtualized MobileChatView, MessageRow, media composer/preview
  src/components/ui/      # Accessible design primitives (MotionPressable, SearchField, TaskModal, etc.)
  src/hooks/              # Theme, interface preferences, phone contacts, email lookup
  src/services/           # api, session, request, realtime, notifications, groupCalls, nativeCalls, firebase, googleSignIn, photos
  modules/fable-voip/     # Local Expo native iOS VoIP PushKit module
  plugins/                # Android CallKeep foreground-service & Google Sign-In config plugins
```

## Security & Data Integrity

1. **Identity & Authorization:** Firebase verifies identity; PostgreSQL owns workspace/channel membership, roles (`owner`, `admin`, `member`), and resource access. Every protected endpoint uses `requireAuth` and explicit membership checks. Legacy `/api/auth/register` and `/api/auth/login` return `410 Gone`.
2. **Database Transport:** `backend/config/database.mjs` requires `.neon.tech` hosts, separates pooled (`DATABASE_URL`) and direct (`DIRECT_DATABASE_URL`) endpoints, validates matching schema, enforces `sslmode=require`, `sslaccept=strict`, `rejectUnauthorized: true`, and channel binding.
3. **Express 5 Boundary Hardening:** All path parameters are validated via `param(req, name)` in `backend/src/lib/http.ts`. Helmet 9, strict CORS origins, `express-rate-limit` (global + auth + authenticated limiters), and safe JSON error payloads prevent leaking stack traces or DB internals.
4. **Realtime Invalidation:** `UserEvent` rows are committed transactionally under advisory ordering lock; `pg_notify('fable_events', ...)` wakes subscribed WebSockets without sending message bodies or tokens over `NOTIFY`.
5. **Calling Security:** 1:1 SDP signaling is participant-scoped with SHA-256 offer hashes and expiry cleanup; group call media RPCs require an active `GroupCallParticipant` session bound to `req.auth.userId`. Active 1:1 conflict checks cover both ringing calls and active calls with fresh `calleeSeenAt`.
6. **Media Privacy:** Images are re-encoded/normalized with `sharp`. Downloads require authorized channel membership and return `Cache-Control: private, no-store`, `X-Content-Type-Options: nosniff`, and sandbox CSP headers.

## Database Schema Summary

16 reviewed Prisma migrations deployed to `fable_development` on Neon:
- Identity & Membership: `Account`, `User`, `Workspace`, `WorkspaceMember`, `Invitation`, `AuditEvent`
- Messaging & Media: `Channel`, `ChannelMember`, `Message`, `MessageChange`, `Reaction`, `MediaAsset`, `StorageObject`
- Realtime & Push: `DeviceInstallation`, `UserEvent`, `PushDelivery`, `ConversationNotification`
- Calling & Preferences: `Call`, `GroupCall`, `GroupCallParticipant`, `WorkspaceSetting`, `LegacyArchive`
