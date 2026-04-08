import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from "react-native";
import { Ingredient, IngredientCategory } from "../../types";

// ─── Category accent colours ──────────────────────────────────────────────────

const CATEGORY_COLORS: Record<IngredientCategory, string> = {
  Biological: "#66bb6a",
  Environmental: "#ffa726",
  Evolutionary: "#ab47bc",
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface IngredientChipProps {
  ingredient: Ingredient;
  selected: boolean;
  onPress: () => void;
  /**
   * "tray"  – standard chip inside the ingredient tray (category-coloured border)
   * "biome" – smaller chip floating inside the biome view (accent-bordered)
   */
  variant?: "tray" | "biome";
  /** Accent colour forwarded from the active biome theme (used in biome variant). */
  accentColor?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function IngredientChip({
  ingredient,
  selected,
  onPress,
  variant = "tray",
  accentColor = "#4caf50",
}: IngredientChipProps) {
  const categoryColor = CATEGORY_COLORS[ingredient.category];
  const borderColor = variant === "biome" ? accentColor : categoryColor;

  const containerStyle: ViewStyle[] = [
    styles.chip,
    variant === "biome" ? styles.chipBiome : styles.chipTray,
    { borderColor },
    ...(selected ? [{ backgroundColor: borderColor + "33" }] : []), // 20% fill
  ];

  const labelStyle: TextStyle[] = [
    styles.label,
    variant === "biome" ? styles.labelBiome : styles.labelTray,
    { color: selected ? borderColor : "#ccc" },
  ];

  return (
    <TouchableOpacity
      style={containerStyle}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={labelStyle}>{ingredient.name}</Text>
    </TouchableOpacity>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1.5,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  chipTray: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    margin: 4,
  },
  chipBiome: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    margin: 3,
  },
  label: {
    fontWeight: "600",
  },
  labelTray: {
    fontSize: 13,
  },
  labelBiome: {
    fontSize: 11,
  },
});
