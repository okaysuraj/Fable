import type { ReactNode } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { Typography } from "@/constants/theme";
import {
  useBrutalTheme,
  useBrutalStyles,
  type BrutalPalette,
} from "@/hooks/use-brutal-theme";
import { AppIcon } from "./AppIcon";
import { MotionPressable } from "./MotionPressable";

/** A consistent escape route for focused tasks, with room for a real primary action. */
export function SheetHeader({
  title,
  subtitle,
  onClose,
  busy = false,
  action,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  busy?: boolean;
  action?: ReactNode;
}) {
  const colors = useBrutalTheme();
  const styles = useBrutalStyles(createStyles);
  return (
    <View style={styles.header}>
      <View style={styles.titles}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {action}
      <MotionPressable
        accessibilityRole="button"
        accessibilityLabel={`Close ${title.toLowerCase()}`}
        accessibilityState={{ disabled: busy }}
        disabled={busy}
        onPress={onClose}
        style={[styles.close, busy && styles.disabled]}
      >
        {busy ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <AppIcon name="close" color={colors.inkSecondary} size={21} />
        )}
      </MotionPressable>
    </View>
  );
}
const createStyles = (colors: BrutalPalette) =>
  StyleSheet.create({
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 20,
      paddingTop: 18,
      paddingBottom: 18,
      backgroundColor: colors.bgSidebar,
    },
    titles: { flex: 1, minWidth: 0 },
    title: { ...Typography.title, color: colors.ink },
    subtitle: { ...Typography.footnote, color: colors.inkMuted, marginTop: 3 },
    close: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.bgCardAlt,
      alignItems: "center",
      justifyContent: "center",
    },
    disabled: { opacity: 0.5 },
  });
