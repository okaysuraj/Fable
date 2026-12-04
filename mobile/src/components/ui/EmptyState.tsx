import { StyleSheet, Text, View } from "react-native";
import type { ReactNode } from "react";
import { Typography } from "@/constants/theme";
import { useBrutalStyles, type BrutalPalette } from "@/hooks/use-brutal-theme";
import { AppIcon, type AppIconName } from "./AppIcon";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: AppIconName;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  const styles = useBrutalStyles(createStyles);
  return (
    <View style={styles.container}>
      <View style={styles.symbol}>
        <AppIcon name={icon} size={32} />
      </View>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <Text style={styles.description}>{description}</Text>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}
const createStyles = (colors: BrutalPalette) =>
  StyleSheet.create({
    container: {
      flexGrow: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 28,
      paddingVertical: 48,
      minHeight: 280,
    },
    symbol: {
      width: 76,
      height: 76,
      borderRadius: 25,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.selection,
      marginBottom: 22,
    },
    title: {
      ...Typography.title,
      color: colors.ink,
      textAlign: "center",
      maxWidth: 300,
    },
    description: {
      ...Typography.body,
      fontSize: 15,
      lineHeight: 22,
      color: colors.inkMuted,
      textAlign: "center",
      maxWidth: 300,
      marginTop: 9,
    },
    action: { marginTop: 24 },
  });
