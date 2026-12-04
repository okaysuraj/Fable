/** Native semantic colors and type. The serif face belongs to the Fable wordmark. */
import { Platform } from "react-native";

export const BrutalColors = {
  bgPaper: "#FFFFFF",
  bgCard: "#FFFFFF",
  bgCardAlt: "#F2F2F7",
  bgSidebar: "#F2F2F7",
  bgInput: "#F2F2F7",
  chrome: "#FAFAFC",

  ink: "#1C1C1E",
  inkSecondary: "#48484A",
  inkMuted: "#636366",
  inkFaint: "#76767A",

  border: "#DCDCE1",
  controlBorder: "#B7B7BF",
  primary: "#0064D9",
  primaryHover: "#0055BE",
  onPrimary: "#FFFFFF",
  selection: "#EAF2FF",
  selectionInk: "#005BC5",
  bubbleSent: "#0064D9",
  bubbleReceived: "#E9E9EB",
  chatBackground: "#FFFFFF",
  chatOutgoing: "#0064D9",
  chatReceived: "#E9E9EB",
  chatInk: "#1C1C1E",
  chatMuted: "#636366",
  chatAccent: "#0064D9",
  chatHeader: "#FAFAFC",
  chatComposer: "#F2F2F7",
  onSent: "#FFFFFF",
  onSentMuted: "#E1EDFF",
  sentInset: "#0056BD",
  dangerSurface: "#FFF0EF",
  dangerButton: "#C42B24",
  callBackground: "#101C30",
  callSurface: "#24334B",
  codeBg: "#F2F2F4",

  accentYellow: "#E3EDFC",
  accentPink: "#B43E61",
  accentBlue: "#0067DD",
  accentGreen: "#21816E",
  accentOrange: "#9A5A37",
  accentPurple: "#0067DD",
} as const;

export const Fonts = {
  editorial: "InstrumentSerif-Regular",
  sans: Platform.select({
    ios: "System",
    android: "sans-serif",
    default: "system-ui",
  }),
  medium: Platform.select({
    ios: "System",
    android: "sans-serif-medium",
    default: "system-ui",
  }),
  semibold: Platform.select({
    ios: "System",
    android: "sans-serif-medium",
    default: "system-ui",
  }),
  display: Platform.select({
    ios: "System",
    android: "sans-serif",
    default: "system-ui",
  }),
  mono: Platform.select({
    ios: "Menlo",
    android: "monospace",
    web: "Consolas, monospace",
    default: "monospace",
  }),
};

export const Typography = {
  largeTitle: {
    fontFamily: Fonts.sans,
    fontWeight: "700" as const,
    fontSize: 34,
    lineHeight: 41,
    letterSpacing: -0.9,
  },
  title: {
    fontFamily: Fonts.sans,
    fontWeight: "600" as const,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.4,
  },
  headline: {
    fontFamily: Fonts.sans,
    fontWeight: "600" as const,
    fontSize: 17,
    lineHeight: 23,
    letterSpacing: -0.25,
  },
  body: { fontFamily: Fonts.sans, fontSize: 17, lineHeight: 24 },
  footnote: { fontFamily: Fonts.sans, fontSize: 13, lineHeight: 19 },
};
