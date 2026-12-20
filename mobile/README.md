# Fable Mobile

Full-fledged iOS and Android client for Fable, built with **Expo SDK `58.1.4`** and React Native `0.88.2`.

## Stack

- **Framework:** Expo SDK `58.1.4`, Expo Router `58.1.1` (typed routes + React Compiler enabled)
- **Runtime:** React `19.3.0`, React Native `0.88.2`, React Native Web `0.21.4`
- **Motion & Gestures:** `react-native-reanimated` `4.7.1`, `react-native-worklets` `0.13.3`, `react-native-gesture-handler` `3.3.0`
- **Auth & Identity:** Firebase `13.5.1` (Email/Password with verification + password reset) and `react-native-nitro-google-signin` `2.3.1`
- **Calling & Realtime:** `react-native-webrtc` `155.0.2`, `mediasoup-client` `3.29.0`, `react-native-callkeep` `4.6.1`, local iOS VoIP module (`modules/fable-voip`), WebSocket realtime client
- **Tooling:** TypeScript `6.0.3` (pinned below `6.1.0` to satisfy `@typescript-eslint/parser`), ESLint `9` + `eslint-config-expo` `58.0.4`, Prettier `3.10.3`

## Configuration

Copy `.env.example` to `.env` and populate your Firebase Web app keys, Google OAuth client IDs, `GOOGLE_SERVICES_JSON`, `EAS_PROJECT_ID`, and (for release builds or physical devices outside Expo host auto-detection) `EXPO_PUBLIC_API_URL`.

Signed release builds require an explicit **HTTPS** `EXPO_PUBLIC_API_URL`.

## Commands

```bash
npm install
npm start               # Start Expo Metro dev server
npm run android         # Start on Android
npm run ios             # Start on iOS
npm run web             # Start web preview
npm run typecheck       # Strict TypeScript check
npm run lint            # Expo ESLint check
npm run format:check    # Prettier check
npm run check           # format:check + typecheck + lint
npx expo install --check
npx expo-doctor
```

## Native Builds

Google Sign-In, push notifications (FCM/APNs), CallKit/ConnectionService, WebRTC, and Mediasoup group calling require a **development or release native build** (`expo-dev-client` / EAS Build) — Expo Go does not include those native modules.

When upgrading native dependencies or Expo SDK, always rebuild native binaries; OTA updates cannot carry native module changes.

## Known Tooling Notes

- `expo-doctor` passes **19/20** checks on Expo SDK `58.1.4`. The single warning comes from React Native Directory metadata (`react-native-callkeep` listed as untested on New Architecture; `@react-native-vector-icons/ionicons` and local `fable-voip` have no directory metadata). Validate calling behavior on physical iOS and Android development/release builds before store submission.
- `NavigationDrawer.tsx` currently uses `Gesture.Pan()` compatibility syntax from Gesture Handler 3.3.0 because it uses `onTouchesDown(..., manager.fail())` for edge-swipe gating.
- `npm run check` verifies formatting, strict TypeScript types, and lint rules without leaving test harnesses in the repository.
