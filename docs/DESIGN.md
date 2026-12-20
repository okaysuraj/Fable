# Fable Design System

## Direction

Fable uses a clean, editorial-minimal visual language centered on quiet typography, crisp surface separation, generous tap targets, and restrained blue accents.

- **Wordmark:** `Instrument Serif` is reserved for the `Fable` brand mark.
- **UI Typography:** Native system sans (`System` / `sans-serif`) on mobile with optical scale tokens (`largeTitle` 34/41, `title` 22/28, `headline` 17/23, `body` 17/24, `footnote` 13/19); matching editorial hierarchy on the landing page.
- **Light & Dark Palettes:** High-contrast semantic tokens in `mobile/src/constants/theme.ts` and `mobile/src/hooks/use-brutal-theme.tsx`:
  - Light: `#FFFFFF` background, `#F2F2F7` secondary surface, `#1C1C1E` primary ink, `#0064D9` primary accent.
  - Dark: `#000000` background, `#1C1C1E` elevated surface, `#F5F5F7` primary ink, `#82B9FF` primary accent.
- **Motion:**
  - `MotionPressable` applies a fast 65ms press compression (`feedbackScale = 0.97`) and damped spring return on the UI thread via Reanimated 4.7.1, skipping React state updates when `style` is static.
  - `ScreenTransition` performs a subtle 160ms cubic ease fade.
  - `NavigationDrawer` tracks finger position 1:1 on the UI thread and respects `ReduceMotion.System`.
- **Accessibility:**
  - Minimum 44–48pt touch targets, explicit `accessibilityRole` / `accessibilityLabel` / `accessibilityState`, screen-reader `accessibilityActions` for message long-press and reply, keyboard-accessible landing page tour tabs, and skip-to-content navigation.
  - Edge-to-edge safe areas managed with `react-native-safe-area-context` (`StatusBar` uses `barStyle` only on RN 0.88).
