# Mobile Performance & Quality Audit

Updated: **20 December 2026** (post Expo SDK `58.1.4` upgrade).

## Current Stack & Verification

- **Expo SDK `58.1.4`**, Expo Router `58.1.1` (typed routes + React Compiler enabled), React Native `0.88.2`, React `19.3.0`, TypeScript `6.0.3`.
- Motion & Gestures: `react-native-reanimated` `4.7.1`, `react-native-worklets` `0.13.3`, `react-native-gesture-handler` `3.3.0`.
- Calling & Auth: `react-native-webrtc` `155.0.2`, `mediasoup-client` `3.29.0`, `react-native-callkeep` `4.6.1`, `firebase` `13.5.1`, `react-native-nitro-google-signin` `2.3.1`.
- `npm run check`: **Passed** (`prettier --check`, `tsc --noEmit`, `expo lint`).
- `npx expo install --check`: **Dependencies are up to date**.
- `npx expo export --platform android --no-bytecode`: **Bundled 2,099 modules (3.8 MB)** with zero errors.
- `npx expo-doctor`: **19/20 passed** (only React Native Directory metadata warning for `react-native-callkeep`, `@react-native-vector-icons/ionicons`, and local `fable-voip`).

## Optimizations Verified & Applied

1. **List virtualization & memoization:**
   - `MobileChatView.tsx`: Inverted `FlatList` (`initialNumToRender=16`, `maxToRenderPerBatch=10`, `windowSize=7`), memoized `reversedMessages`, memoized `profiles` Map, ref-backed `openActions` callback, `MessageRow` wrapped in `memo`, `useBrutalStyles` WeakMap style cache per palette.
   - `CallsView.tsx`: Extracted `callKeyExtractor`, memoized `startCall`, `people`, and `renderPerson` to prevent needless row re-renders.
   - `SidebarDrawer.tsx`: `useCallback` `renderItem`, debounced realtime refreshes (200ms), `AppState`-gated 30s fallback polling.
2. **Interaction responsiveness:**
   - `MotionPressable.tsx`: Skips React `setPressed`/`setHovered` state updates when `style` is static so UI-thread press scale animations cause zero React re-renders.
   - `NavigationDrawer.tsx`: 1:1 UI-thread drag progress with damped spring settle and `ReduceMotion.System` support.
3. **Network & battery efficiency:**
   - `notifications.ts`: Throttles automatic foreground token refreshes to every 5 minutes (while keeping initial sync, token rotation, and explicit Settings enables immediate).
   - `realtime.ts`: Closes WebSocket when app leaves `"active"` state; exponential backoff + jitter on reconnect.
4. **Backend connectivity & RN 0.88 correctness:**
   - `MobileChatView.tsx` checks live `available ?? enabled` from `/api/group-calls/config`.
   - Removed deprecated `StatusBar` `backgroundColor` prop, replaced `null` `ListEmptyComponent` with `undefined`, updated component refs to `ComponentRef<...>`.

## Device Verification Still Recommended

Because SDK `58.1.4` updates React Native to `0.88.2`, rebuild native development/release clients and manually verify scrolling, keyboard insets, push delivery, CallKit/ConnectionService, Google Sign-In, 1:1 WebRTC, and group SFU calls on physical iOS and Android devices.
