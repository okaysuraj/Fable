import { BlurView } from "expo-blur";
import { Platform, StyleSheet, View, type ViewProps } from "react-native";
import { useBrutalTheme } from "@/hooks/use-brutal-theme";
import { useInterfacePreferences } from "@/hooks/use-interface-preferences";

/** iOS system chrome; Android and accessibility preferences receive a solid surface. */
export function MaterialSurface({ children, style, ...props }: ViewProps) {
  const colors = useBrutalTheme();
  const { reduceTransparency, increasedContrast } = useInterfacePreferences();
  const blurred =
    Platform.OS === "ios" && !reduceTransparency && !increasedContrast;
  return (
    <View
      {...props}
      style={[
        style,
        {
          overflow: "hidden",
          backgroundColor: blurred ? "transparent" : colors.chrome,
        },
        increasedContrast && { borderWidth: 1, borderColor: colors.inkMuted },
      ]}
    >
      {blurred ? (
        <BlurView
          pointerEvents="none"
          intensity={80}
          tint={
            colors.bgPaper === "#FFFFFF"
              ? "systemChromeMaterialLight"
              : "systemChromeMaterialDark"
          }
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {children}
    </View>
  );
}
