import React, { createContext, useContext } from "react";
import { BrutalColors } from "@/constants/theme";
import type { ThemeMode } from "@/types/chat";

export type BrutalPalette = { [K in keyof typeof BrutalColors]: string };
const darkPalette: BrutalPalette = {
  ...BrutalColors,
  bgPaper: "#000000",
  bgCard: "#1C1C1E",
  bgCardAlt: "#2C2C2E",
  bgSidebar: "#0E0E10",
  bgInput: "#1C1C1E",
  chrome: "#141416",
  ink: "#F5F5F7",
  inkSecondary: "#D0D0D5",
  inkMuted: "#AAAAB2",
  inkFaint: "#93939C",
  border: "#38383A",
  controlBorder: "#777780",
  primary: "#82B9FF",
  primaryHover: "#A6CEFF",
  onPrimary: "#10243D",
  selection: "#162B48",
  selectionInk: "#D9EAFF",
  bubbleReceived: "#303034",
  chatBackground: "#000000",
  chatOutgoing: "#005CC8",
  chatReceived: "#262629",
  chatInk: "#F5F5F7",
  chatMuted: "#B0B0B8",
  chatAccent: "#82B9FF",
  chatHeader: "#141416",
  chatComposer: "#1C1C1E",
  sentInset: "#004A9F",
  dangerSurface: "#381B1B",
  dangerButton: "#D84038",
  codeBg: "#202023",
  accentYellow: "#E3EDFC",
  accentPink: "#FFABC4",
  accentBlue: "#80B9FF",
  accentGreen: "#87D9C7",
  accentOrange: "#E5B48A",
  accentPurple: "#80B9FF",
};
const ThemeContext = createContext<BrutalPalette>(BrutalColors);
export function BrutalThemeProvider({
  mode,
  children,
}: {
  mode: ThemeMode;
  children: React.ReactNode;
}) {
  return (
    <ThemeContext.Provider value={mode === "dark" ? darkPalette : BrutalColors}>
      {children}
    </ThemeContext.Provider>
  );
}
export function useBrutalTheme() {
  return useContext(ThemeContext);
}
// Style sheets are created once per palette, including for virtualized message rows.
const styleCache = new WeakMap<object, WeakMap<object, object>>();
export function useBrutalStyles<T extends object>(
  factory: (palette: BrutalPalette) => T,
): T {
  const palette = useBrutalTheme();
  let variants = styleCache.get(factory);
  if (!variants) {
    variants = new WeakMap();
    styleCache.set(factory, variants);
  }
  const existing = variants.get(palette);
  if (existing) return existing as T;
  const styles = factory(palette);
  variants.set(palette, styles);
  return styles;
}
