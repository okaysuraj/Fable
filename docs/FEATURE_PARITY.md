# Feature Scope & Parity

Fable deliberately splits platform responsibilities:

- **Mobile (`mobile/`, Expo SDK 58.1.4):** Full-fledged iOS and Android application.
- **Web (`frontend/`, React 19.3.1 + Vite 8.4.4):** Public marketing and capability showcase landing page only. No web login, chat, or calling app is shipped.

## Mobile Application Capabilities

| Feature | Status | Backend Endpoint(s) |
| --- | --- | --- |
| Firebase Email/Password sign-in, signup + mandatory email verification, password reset | Implemented | `/api/auth/session`, `/api/auth/me`, `/api/auth/logout` |
| Google Sign-In (`react-native-nitro-google-signin`) | Implemented (dev/release build) | `/api/auth/session` |
| Profile editing & photo upload/removal (`sharp` normalized) | Implemented | `PATCH /api/auth/profile`, `PUT/DELETE /api/auth/profile/photo` |
| Workspaces: create, rename, switch, leave, ownership transfer | Implemented | `/api/workspace`, `/api/workspace/:id/*` |
| Workspace members & invitations & audit log | Implemented | `/api/workspace/invitations`, `/api/workspace/:id/members/*`, `/api/workspace/audit` |
| Channels: public, private, group creation, direct messages, edit, delete, ownership transfer | Implemented | `/api/channels`, `/api/channels/direct`, `/api/channels/groups`, `/api/channels/:id/*` |
| Channel member management & candidates | Implemented | `/api/channels/:id/members`, `/api/channels/:id/member-candidates` |
| Messaging: send (idempotent), replies, edit, delete, pin, reactions | Implemented | `/api/messages`, `/api/messages/:id`, `/api/messages/:id/pin`, `/api/messages/:id/reactions` |
| History pagination & incremental change sync | Implemented | `GET /api/messages/:channelId`, `GET /api/messages/:channelId/changes`, `GET /api/channels/:id/pins` |
| Full-text message search & jump-to-message | Implemented | `GET /api/messages/search` |
| Typing indicator & read receipts/cursors | Implemented | `POST /api/channels/:id/typing`, `GET /api/channels/:id/presence`, `POST /api/channels/:id/read` |
| Private media upload, download, discard | Implemented | `POST /api/media/:channelId`, `GET/DELETE /api/media/:id` |
| Contact matching (phone book & exact email lookup) | Implemented | `POST /api/contacts/match`, `POST /api/contacts/lookup-email`, `POST /api/contacts/direct` |
| Team directory & profile batch resolution | Implemented | `GET /api/team/members`, `POST /api/team/profiles`, `GET /api/contacts/profiles` |
| 1:1 WebRTC voice & video calling with native CallKit/ConnectionService | Implemented (dev/release build) | `/api/calls/config`, `/api/calls/incoming`, `/api/calls`, `/api/calls/:id` |
| Group voice & video calling via Mediasoup SFU (live `available` check) | Implemented (dev/release build, SFU required) | `/api/group-calls/config`, `/api/group-calls/:channelId`, `/api/group-calls/:channelId/join`, `/api/group-calls/:id/media`, `/api/group-calls/:id/leave` |
| Push notifications (FCM/APNs), per-chat mute, tap-to-open | Implemented (dev/release build) | `/api/devices/config`, `PUT /api/devices`, `DELETE /api/devices/:id`, `GET/PUT /api/devices/conversation/:channelId` |
| Realtime WebSocket sync with reconnect cursor | Implemented | `WS /api/events` |
| User preferences (theme, audio/notification settings) | Implemented | `GET/PUT /api/settings` |

## Web Landing Page Scope (`frontend/`)

| Section | Status | Notes |
| --- | --- | --- |
| Brand masthead & anchor navigation | Implemented | Keyboard accessible, skip link |
| Hero & artwork (`conversation-sculpture.svg`) | Implemented | Original vector art |
| App Store & Google Play badges | Implemented | Driven by `VITE_APP_STORE_URL` / `VITE_PLAY_STORE_URL`; shows honest "Coming soon" when unset |
| Interactive capability tour (Conversations, Search, Pins) | Implemented | URL-synced tabs, arrow-key navigation, zero fictional live records |
| Circles & FAQ accordions & Footer | Implemented | Native `<details>` elements |

## Loose-End Audit Result

- **Zero stub files, mocks, or TODO placeholders** exist across `backend/src`, `mobile/src`, and `frontend/src`.
- Every mobile API call resolves to a mounted, authenticated Express 5 route.
- Legacy `POST /api/auth/register` and `POST /api/auth/login` intentionally return `410 Gone`.
- `GET /api/messages` remains as an authenticated summary endpoint.
