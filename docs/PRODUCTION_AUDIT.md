# Production Readiness Report

Updated: **20 December 2026** (post-upgrade verification against live Neon Cloud PostgreSQL).

## Verified Stack Versions

| Package | Key Versions | Verification |
| --- | --- | --- |
| `backend/` | Express `5.3.0`, Prisma `7.10.1` (`@prisma/adapter-pg`), TypeScript `7.1.2`, Firebase Admin `14.7.0`, Helmet `9.0.0`, Dotenv `18.0.10`, Zod `4.6.7`, Mediasoup `3.34.1`, Sharp `0.35.6`, `ws` `8.23.4` | `npm run check` passed; `npm run db:check` passed (16 migrations, `pg_notify` round-trip); live `/api/health/ready` returned HTTP 200 (`postgresql_connected`, `realtime: connected`, `calling: ready`); unauth `/api/channels` returned HTTP 401 |
| `mobile/` | Expo SDK **`58.1.4`**, Expo Router `58.1.1`, React Native `0.88.2`, React `19.3.0`, TypeScript `6.0.3`, RNGH `3.3.0`, Reanimated `4.7.1`, Worklets `0.13.3`, Firebase `13.5.1`, WebRTC `155.0.2`, Mediasoup Client `3.29.0` | `npm run check` (`format:check`, `typecheck`, `lint`) passed; `npx expo install --check` passed ("Dependencies are up to date"); `npx expo export --platform android --no-bytecode` bundled 2,099 modules (3.8 MB); `expo-doctor` 19/20 passed |
| `frontend/` | React `19.3.1`, Vite `8.4.4`, `@vitejs/plugin-react` `6.3.1`, TypeScript `7.1.2` | `npm run check` (`format:check`, `tsc && vite build` in 700ms); `0` npm audit vulnerabilities |

## Completed Hardening & Fixes

1. **Removed local Docker database setup:** Deleted root `.env`, `.env.example`, `backend/scripts/migrate-to-neon.mjs`, `db:migrate:neon`, and `LOCAL_DATABASE_*` keys. `backend/config/database.mjs` now strictly enforces Neon Cloud TLS endpoints only.
2. **Express 5 migration:** Added strict `param(req, name)` validation helper in `backend/src/lib/http.ts` and updated all routes for Express 5 path parameter typing.
3. **Prisma 7 migration:** Added `backend/prisma.config.ts` (direct Neon URL for migrations), removed `url`/`directUrl` from `schema.prisma`, and wired `PrismaPg` with our verified-TLS `pg.Pool` in `backend/src/lib/prisma.ts`.
4. **Calling correctness:** Fixed `groupCalls.ts` active-1:1-call conflict check (`calleeSeenAt` when `status: "active"`) and wired live `available` status from `/api/group-calls/config` into `MobileChatView.tsx`.
5. **Mobile performance & RN 0.88 polish:**
   - Avoided redundant React state re-renders in `MotionPressable` when `style` is not a function.
   - Memoized `CallsView` `keyExtractor`, `startCall`, `people`, and `renderItem`.
   - Throttled foreground notification refresh in `notifications.ts` to 5 minutes (while keeping token rotation and initial sync immediate).
   - Updated `StatusBar` (removed deprecated `backgroundColor`), `FlatList` `ListEmptyComponent` (`undefined` instead of `null`), and `ComponentRef<...>` refs for React Native 0.88 strict types.
6. **Zero stubs / loose ends:** Confirmed zero mock/stub/TODO code in `backend/src`, `mobile/src`, and `frontend/src`; verified every mobile API call maps to an authorized backend route.

## Remaining Operator / Store-Launch Requirements

These items require production infrastructure/accounts outside code edits:

1. **Dedicated production Neon branch & restricted runtime role:** Run `npm run prisma:deploy` and `npm run db:roles:setup` on your production Neon branch (`fable_production` or `public`).
2. **Production secrets & HTTPS hosting:** Set `NODE_ENV=production`, HTTPS `FRONTEND_URL`, `TRUST_PROXY_HOPS`, real Firebase Admin credentials, and `EXPO_PUBLIC_API_URL=https://...` in your deployment environment.
3. **Object storage for multi-host API:** Configure `MEDIA_STORAGE_DRIVER=s3` + `S3_*` credentials (or explicit single-host disk durability with off-host backups).
4. **Push & calling certificates:** Provide APNs `.p8` key + VoIP cert/token configuration (iOS), verified `google-services.json` + SHA-1 fingerprints (Android), and production `coturn` + public `SFU_ANNOUNCED_ADDRESS` if enabling cross-network / group calls.
5. **Native device QA & store listings:** Because this upgrade moves to Expo SDK `58.1.4` (React Native `0.88.2`, RNGH `3.3.0`), build fresh iOS/Android development and release binaries and manually test Google Sign-In, FCM/APNs push, CallKit/ConnectionService (`react-native-callkeep`), 1:1 WebRTC, and group SFU calls on physical devices. Populate `VITE_APP_STORE_URL` and `VITE_PLAY_STORE_URL` once published.
6. **Dependency advisories:** `backend` (`npm audit`) currently reports transitive advisories inside `prisma@7` (`effect`), `firebase-admin` (`gaxios`/`rimraf`/`glob`), and others; `mobile` has transitive advisories; `frontend` has `0`. Monitor upstream releases and review `allowScripts` (`mediasoup`, `prisma`, `@prisma/engines`, `esbuild`, `protobufjs`) when setting up clean CI/CD build machines.
7. **Automated tests:** Per repository preference, no test suites or `.github/workflows` are configured; verification relies on strict type checks, lint, Prettier, `prisma validate`, production builds, `db:check`, Metro bundling, and live health smoke checks.
