import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { AccessibilityInfo, Platform } from "react-native";

const InterfacePreferences = createContext({
  reduceTransparency: true,
  increasedContrast: false,
});

export function InterfacePreferencesProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [reduceTransparency, setReduceTransparency] = useState(true);
  const [increasedContrast, setIncreasedContrast] = useState(false);
  useEffect(() => {
    if (Platform.OS !== "ios" && Platform.OS !== "android") return;
    let active = true;
    const contrast =
      Platform.OS === "ios"
        ? AccessibilityInfo.isDarkerSystemColorsEnabled()
        : AccessibilityInfo.isHighTextContrastEnabled();
    void contrast
      .then((value) => {
        if (active) setIncreasedContrast(value);
      })
      .catch(() => {
        if (active) setIncreasedContrast(true);
      });
    const contrastSubscription = AccessibilityInfo.addEventListener(
      Platform.OS === "ios"
        ? "darkerSystemColorsChanged"
        : "highTextContrastChanged",
      setIncreasedContrast,
    );
    const transparencySubscription =
      Platform.OS === "ios"
        ? AccessibilityInfo.addEventListener(
            "reduceTransparencyChanged",
            setReduceTransparency,
          )
        : null;
    if (Platform.OS === "ios")
      void AccessibilityInfo.isReduceTransparencyEnabled()
        .then((value) => {
          if (active) setReduceTransparency(value);
        })
        .catch(() => {
          /* Solid is the accessible default. */
        });
    return () => {
      active = false;
      contrastSubscription.remove();
      transparencySubscription?.remove();
    };
  }, []);
  return (
    <InterfacePreferences.Provider
      value={{ reduceTransparency, increasedContrast }}
    >
      {children}
    </InterfacePreferences.Provider>
  );
}
export const useInterfacePreferences = () => useContext(InterfacePreferences);
