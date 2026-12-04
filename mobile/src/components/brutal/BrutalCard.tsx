/** A presentation-only surface using the active palette and platform shadow support. */
import {
  useBrutalTheme,
  useBrutalStyles,
  type BrutalPalette,
} from "@/hooks/use-brutal-theme";
import React from "react";
import { View, ViewStyle, StyleProp, StyleSheet } from "react-native";

interface BrutalCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  alt?: boolean;
  accentColor?: string;
}

export const BrutalCard: React.FC<BrutalCardProps> = ({
  children,
  style,
  alt = false,
  accentColor,
}) => {
  const BrutalColors = useBrutalTheme();
  const styles = useBrutalStyles(createStyles);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor:
            accentColor || (alt ? BrutalColors.bgCardAlt : BrutalColors.bgCard),
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const createStyles = (BrutalColors: BrutalPalette) =>
  StyleSheet.create({
    card: {
      borderWidth: 0,
      borderColor: BrutalColors.border,
      borderRadius: 20,
      padding: 20,
    },
  });
