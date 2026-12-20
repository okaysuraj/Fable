# Backend Audit Summary

Updated: **20 December 2026**.

## Current Stack & Verification

- **Express `5.3.0` + Prisma `7.10.1` (`@prisma/adapter-pg`) + TypeScript `7.1.2` + Helmet `9.0.0` + Zod `4.6.7` + Firebase Admin `14.7.0` + Mediasoup `3.34.1`**.
- **Neon Cloud PostgreSQL** directly (no local Docker DB): pooled `DATABASE_URL`, direct `DIRECT_DATABASE_URL` (`prisma.config.ts`), strict TLS verification (`rejectUnauthorized: true`, `sslmode=require`, `sslaccept=strict`, channel binding).
- `npm run check`: **Passed** (`prettier --check`, `prisma validate`, `tsc`).
- `npm run db:check`: **Passed** (`pooledQueries: connected`, `directRealtime: connected`, `schema: fable_development`, `reviewedMigrations: 16`, `realtimeRoundTrip: received`).
- Live smoke test: `GET /api/health/live` -> `200`, `GET /api/health/ready` -> `200` (`postgresql_connected`, `realtime: connected`, `calling: ready`), unauthenticated `GET /api/channels` -> `401`.

## Key Hardening Controls

- Express 5 path parameters validated via `param(req, name)` (`src/lib/http.ts`).
- `requireAuth` verifies Firebase ID tokens and revocation; workspace/channel authorization enforced inside PostgreSQL transactions.
- Group-call join checks active 1:1 call conflicts using both `ringing` and `active` (`calleeSeenAt` freshness).
- Legacy `/api/auth/register` and `/api/auth/login` return `410 Gone`.
- Safe public error handling prevents exposing database errors or stack traces.
- See [docs/PRODUCTION_AUDIT.md](../docs/PRODUCTION_AUDIT.md) for remaining deployment-side requirements and transitive `npm audit` notes.
