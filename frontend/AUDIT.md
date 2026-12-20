# Frontend Audit Summary

Updated: **20 December 2026**.

## Scope

`frontend/` is strictly the **public marketing and capability landing page** for Fable. The full messaging and calling app lives in `mobile/`.

## Current Stack & Verification

- React `19.3.1`, React DOM `19.3.1`, Vite `8.4.4`, `@vitejs/plugin-react` `6.3.1`, TypeScript `7.1.2`, Prettier `3.10.3`.
- `npm run check`: **Passed** (`prettier --check src`, `tsc && vite build` in 700ms).
- `npm audit`: **0 vulnerabilities**.

## Key Properties

- Zero fictional users, chats, metrics, or live activity.
- Keyboard-accessible capability tour (`LandingTour.tsx`) with URL query sync and skip-to-content link.
- Honest store badges (`StoreDownloads.tsx`): links activate only for valid HTTPS App Store / Google Play URLs; blank values render "Coming soon".
- Zero runtime dependency on backend APIs or authentication credentials.
