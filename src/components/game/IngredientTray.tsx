import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Ingredient, IngredientCategory, EvolveResult, OutputClassification } from "../../types";
import IngredientChip from "./IngredientChip";

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES: IngredientCategory[] = [
  "Biological",
  "Environmental",
  "Evolutionary",
];

const TAB_COLORS: Record<IngredientCategory, string> = {
  Biological: "#66bb6a",
  Environmental: "#ffa726",
  Evolutionary: "#ab47bc",
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface IngredientTrayProps {
  ingredients: Ingredient[];
  selectedIngredients: Ingredient[];
  onToggle: (ingredient: Ingredient) => void;
  /** Accent colour forwarded from the active biome theme (optional styling). */
  accentColor?: string;
  /** Discovered organisms to display in the Organisms tab */
  discoveredOrganisms?: EvolveResult[];
  /** Whether the tray is currently expanded */
  isExpanded?: boolean;
  /** Callback to toggle tray expansion */
  onExpandToggle?: (expanded: boolean) => void;
  /** Callback when organisms are selected for further evolution */
  onOrganismsSelected?: (organisms: OutputClassification[]) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function IngredientTray({
  ingredients,
  selectedIngredients,
  onToggle,
  discoveredOrganisms = [],
  isExpanded = false,
  onExpandToggle,
  onOrganismsSelected,
}: IngredientTrayProps) {
  const [activeCategory, setActiveCategory] =
    useState<IngredientCategory>("Biological");
  const [activeTab, setActiveTab] = useState<"Ingredients" | "Organisms">(
    "Ingredients"
  );
  const [selectedOrganisms, setSelectedOrganisms] = useState<OutputClassification[]>([]);

  const filtered = ingredients.filter(
    (ing) => ing.category === activeCategory
  );

  const selectedIds = new Set(selectedIngredients.map((i) => i.id));
  const selectedOrganismIds = new Set(
    selectedOrganisms.map((o) => o.id)
  );

  const handleSelectOrganism = (organism: OutputClassification) => {
    const isSelected = selectedOrganismIds.has(organism.id);
    const updated = isSelected
      ? selectedOrganisms.filter((o) => o.id !== organism.id)
      : [...selectedOrganisms, organism];
    setSelectedOrganisms(updated);
    if (onOrganismsSelected) {
      onOrganismsSelected(updated);
    }
  };

  return (
    <View style={styles.container}>
      {/* ── Main tabs (Ingredients / Organisms) ── */}
      <View style={styles.mainTabBar}>
        {["Ingredients", "Organisms"].map((tab) => {
          const isActive = tab === activeTab;
          return (
            <TouchableOpacity
              key={tab}
              style={[
                styles.mainTab,
                isActive && { borderBottomColor: "#4caf50", borderBottomWidth: 2 },
              ]}
              onPress={() => {
                setActiveTab(tab as "Ingredients" | "Organisms");
                // Expand when clicking Organisms, collapse for Ingredients
                if (onExpandToggle) {
                  onExpandToggle(tab === "Organisms");
                }
              }}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  styles.mainTabLabel,
                  { color: isActive ? "#4caf50" : "#888" },
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── Ingredients content ── */}
      {activeTab === "Ingredients" && (
        <>
          {/* Category tabs */}
          <View style={styles.tabBar}>
            {CATEGORIES.map((cat) => {
              const isActive = cat === activeCategory;
              const color = TAB_COLORS[cat];
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.tab,
                    isActive && { borderBottomColor: color, borderBottomWidth: 2 },
                  ]}
                  onPress={() => setActiveCategory(cat)}
                  activeOpacity={0.75}
                >
                  <Text
                    style={[
                      styles.tabLabel,
                      { color: isActive ? color : "#888" },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Chip grid */}
          <ScrollView
            contentContainerStyle={styles.chipGrid}
            showsVerticalScrollIndicator={false}
          >
            {filtered.map((ing) => (
              <IngredientChip
                key={ing.id}
                ingredient={ing}
                selected={selectedIds.has(ing.id)}
                onPress={() => onToggle(ing)}
                variant="tray"
              />
            ))}
            {filtered.length === 0 && (
              <Text style={styles.empty}>No {activeCategory} ingredients.</Text>
            )}
          </ScrollView>
        </>
      )}

      {/* ── Organisms content ── */}
      {activeTab === "Organisms" && (
        <ScrollView
          contentContainerStyle={styles.chipGrid}
          showsVerticalScrollIndicator={false}
        >
          {discoveredOrganisms.length === 0 ? (
            <Text style={styles.empty}>No organisms discovered yet.</Text>
          ) : (
            discoveredOrganisms.map((organism, idx) => {
              const isSelected = selectedOrganismIds.has(
                organism.outputClassification.id
              );
              return (
                <TouchableOpacity
                  key={idx}
                  onPress={() => handleSelectOrganism(organism.outputClassification)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.organismCard,
                      isSelected && styles.organismCardSelected,
                    ]}
                  >
                    <Text style={styles.organismName}>
                      {organism.outputClassification.emoji}{" "}
                      {organism.outputClassification.name}
                    </Text>
                    <Text style={styles.organismCategory}>
                      {organism.outputClassification.category}
                    </Text>
                    <Text style={styles.organismDescription} numberOfLines={2}>
                      {organism.outputClassification.description}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#111",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 6,
    // height controlled by parent flex
  },
  mainTabBar: {
    flexDirection: "row",
    borderBottomWidth: 2,
    borderBottomColor: "#2a2a2a",
  },
  mainTab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
  },
  mainTabLabel: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  tabBar: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#2a2a2a",
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 10,
  },
  empty: {
    color: "#555",
    fontSize: 13,
    padding: 8,
  },
  organismCard: {
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    padding: 12,
    margin: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#4caf50",
    flex: 1,
    minWidth: "45%",
  },
  organismCardSelected: {
    backgroundColor: "#2a3a2a",
    borderLeftColor: "#66bb6a",
    borderLeftWidth: 6,
  },
  organismName: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },
  organismCategory: {
    color: "#4caf50",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 4,
  },
  organismDescription: {
    color: "#aaa",
    fontSize: 11,
    lineHeight: 15,
  },
});
