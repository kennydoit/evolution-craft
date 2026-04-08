import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Biome, Ingredient, OutputClassification } from "../../types";
import { getBiomeTheme } from "../../constants/biomeThemes";
import IngredientChip from "./IngredientChip";

// ─── Props ────────────────────────────────────────────────────────────────────

interface BiomeViewProps {
  biome: Biome;
  selectedIngredients: Ingredient[];
  onRemoveIngredient: (ingredient: Ingredient) => void;
  selectedOrganisms?: OutputClassification[];
  onRemoveOrganism?: (organism: OutputClassification) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function BiomeView({
  biome,
  selectedIngredients,
  onRemoveIngredient,
  selectedOrganisms = [],
  onRemoveOrganism,
}: BiomeViewProps) {
  const theme = getBiomeTheme(biome.name);

  const hasSelections = selectedIngredients.length > 0 || selectedOrganisms.length > 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Ambient emoji watermark */}
      <Text style={styles.ambient} accessibilityElementsHidden>
        {theme.ambient}
      </Text>

      {/* Biome name */}
      <Text style={[styles.biomeName, { color: theme.accent }]}>
        {biome.name}
      </Text>

      {/* Description */}
      <Text style={[styles.biomeDesc, { color: theme.text }]} numberOfLines={2}>
        {biome.description}
      </Text>

      {/* Selected ingredient chips */}
      {!hasSelections ? (
        <Text style={[styles.hint, { color: theme.text + "88" }]}>
          Select ingredients below to begin evolving…
        </Text>
      ) : (
        <ScrollView
          horizontal={false}
          contentContainerStyle={styles.chipRow}
          showsVerticalScrollIndicator={false}
        >
          {selectedIngredients.map((ing) => (
            <IngredientChip
              key={ing.id}
              ingredient={ing}
              selected
              onPress={() => onRemoveIngredient(ing)}
              variant="biome"
              accentColor={theme.accent}
            />
          ))}
          {selectedOrganisms.map((organism) => (
            <TouchableOpacity
              key={`org-${organism.id}`}
              onPress={() => onRemoveOrganism?.(organism)}
              style={[styles.organismChip, { borderColor: theme.accent }]}
            >
              <Text style={styles.organismChipEmoji}>{organism.emoji}</Text>
              <View style={styles.organismChipContent}>
                <Text style={[styles.organismChipName, { color: theme.accent }]}>
                  {organism.name}
                </Text>
                <Text style={styles.organismChipCategory}>{organism.category}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    overflow: "hidden",
  },
  ambient: {
    position: "absolute",
    right: 16,
    top: 12,
    fontSize: 80,
    opacity: 0.15,
  },
  biomeName: {
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  biomeDesc: {
    fontSize: 12,
    marginBottom: 14,
    lineHeight: 17,
    opacity: 0.85,
  },
  hint: {
    fontSize: 13,
    fontStyle: "italic",
    marginTop: 8,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  organismChip: {
    backgroundColor: "#1a1a1a",
    borderRadius: 8,
    borderWidth: 2,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  organismChipEmoji: {
    fontSize: 18,
    marginRight: 6,
  },
  organismChipContent: {
    flex: 1,
  },
  organismChipName: {
    fontSize: 13,
    fontWeight: "700",
  },
  organismChipCategory: {
    fontSize: 11,
    color: "#888",
    marginTop: 2,
  },
});
