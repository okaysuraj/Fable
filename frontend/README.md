# Fable Web Landing Page

Public marketing and capability showcase site for Fable. The web frontend does **not** host the messaging/calling application — the full Fable experience lives in [`mobile/`](../mobile/README.md).

## Stack

- React `19.3.1`
- Vite `8.4.4` (`@vitejs/plugin-react` `6.3.1`)
- TypeScript `7.1.2`
- Prettier `3.10.3`

## Configuration

Copy `.env.example` to `.env`:

```env
# Public HTTPS store URLs. When blank, badges render honestly as "Coming soon".
VITE_APP_STORE_URL=
VITE_PLAY_STORE_URL=
```

Only valid HTTPS `apps.apple.com/app/...` and `play.google.com/store/apps/details?id=...` links are activated.

## Commands

```bash
npm install
npm run dev         # Development server on http://localhost:3000
npm run typecheck   # Strict TypeScript check
npm run format      # Format src/ with Prettier
npm run build       # Production build -> dist/
npm run preview     # Preview built dist/ on http://localhost:3000
npm run check       # format:check + build
```

Deploy the static output in `dist/` to any HTTPS CDN or static host.
