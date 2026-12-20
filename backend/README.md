# Fable Backend

Express 5 + Prisma 7 API server, WebSocket realtime hub, durable notification worker, private media pipeline, WebRTC signaling, and optional Mediasoup SFU for group calls.

## Stack

- **Runtime:** Node.js `>=22.13` (ESM)
- **Framework:** Express `5.3.0`, Helmet `9.0.0`, CORS `2.8.6`, `express-rate-limit` `8.7.6`
- **Database:** **Neon Cloud PostgreSQL** via Prisma `7.10.1` (`prisma.config.ts`) and `@prisma/adapter-pg` with a strict TLS `pg.Pool`
- **Validation & Auth:** Zod `4.6.7`, Firebase Admin SDK `14.7.0`
- **Realtime & Media:** `ws` `8.23.4` + PostgreSQL `LISTEN/NOTIFY`, `sharp` `0.35.6`, `@aws-sdk/client-s3` `3.1194.0`
- **Calling:** WebRTC signaling (`/api/calls`), Mediasoup `3.34.1` SFU (`/api/group-calls`), optional coturn TURN configuration
- **Tooling:** TypeScript `7.1.2`, `tsx` `4.23.16`, Prettier `3.10.3`

## Neon Database Configuration

Local Docker PostgreSQL is not used. Configure `backend/.env` directly from `backend/.env.example`:

- `DATABASE_URL` — Neon **pooled** (`-pooler`) URL for API queries.
- `DIRECT_DATABASE_URL` — Neon **direct** (non-pooled) URL for Prisma CLI migrations (`prisma.config.ts`).
- `EVENT_DATABASE_URL` — Optional dedicated realtime role on the direct Neon endpoint for `LISTEN fable_events`.
- `DATABASE_SCHEMA` — Schema name (currently `fable_development`; must match URL `?schema=`).
- `DATABASE_RUNTIME_ROLE` — Optional restricted PostgreSQL role created with `npm run db:roles:setup`.

All Neon connections enforce `sslmode=require`, `sslaccept=strict`, `rejectUnauthorized: true`, and channel binding in `config/database.mjs`.

## Common Commands

```bash
npm run prisma:validate   # Validate prisma/schema.prisma via prisma.config.ts
npm run prisma:generate   # Generate Prisma Client v7
npm run prisma:deploy     # Deploy reviewed migrations over DIRECT_DATABASE_URL
npm run db:check          # Verify Neon pooled queries, direct realtime, migrations, and NOTIFY round-trip
npm run db:roles:setup    # Create restricted app/realtime role in Neon
npm run dev               # Start API in watch mode (port 5000)
npm run build             # Compile TypeScript -> dist/
npm start                 # Run compiled production API (node dist/index.js)
npm run worker            # Run standalone delivery/maintenance worker (when WORKER_EMBEDDED=false)
npm run media:migrate     # Migrate inline DB media bytes to configured storage driver
npm run check             # format:check + prisma:validate + build
```

## API Surface

All feature routes require a verified Firebase ID token (`Authorization: Bearer <token>`). Legacy `/api/auth/register` and `/api/auth/login` intentionally return `410 Gone`.

- `/api/health` — `GET /live`, `GET /ready`, `GET /` (DB, realtime listener, and SFU status)
- `/api/auth` — `POST /session`, `GET /me`, `PATCH /profile`, `GET/PUT/DELETE /profile/photo`, `POST /logout`
- `/api/workspace` — Workspace CRUD, member roles, ownership transfer, leave, invitations, join, audit log
- `/api/channels` — Channel/group/direct CRUD, membership, candidates, ownership transfer, pins, read cursor, typing, presence
- `/api/messages` — Search, cursor history, incremental `/changes`, send, edit, delete, pin, reactions
- `/api/media` — Upload, authorized private download, delete unsent attachments
- `/api/contacts` — Profile batch lookup, photo proxy, email/phone matching, direct chat creation
- `/api/team` — Paginated workspace directory, profile batch lookup, photo proxy
- `/api/calls` — ICE config, incoming call polling, call details, create & signaling state transitions
- `/api/group-calls` — SFU config (`enabled` + live `available`), active call summary, join, media RPC, leave
- `/api/devices` — Push config (`apns`/`fcm`), installation register/delete, per-conversation mute preference
- `/api/settings` — Authenticated user preferences
- `/api/events` — Authenticated WebSocket invalidation stream

## Calling Infrastructure (Optional)

Run `npm run selfhost:help` for coturn TURN and Linux systemd bundle generation (`npm run selfhost:prepare`). Local development calling tests can optionally use `npm run calls:setup`, `npm run calls:relay` (coturn container only — never a database container), and `npm run calls:check`.

## Production Notes

- Never commit `backend/.env`, `backend/credentials/`, or `backend/ops/generated/`.
- Production requires `NODE_ENV=production`, HTTPS `FRONTEND_URL`, real `FIREBASE_PROJECT_ID` and Admin credentials, `MEDIA_STORAGE_DRIVER=s3` (or explicit `MEDIA_STORAGE_DURABILITY=single-host` with persistent off-host backups), and `TRUST_PROXY_HOPS` set accurately behind a reverse proxy.
- Run `npm run worker` as a separate process with `WORKER_EMBEDDED=false` in multi-process deployments.
