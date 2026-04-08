/**
 * GameScreen.tsx
 *
 * Main gameplay view.
 * Layout (top → bottom):
 *   • BiomeView        (~55% flex) — themed biome backdrop + selected ingredient chips
 *   • EvolveButton     (fixed)     — disabled until at least one ingredient chosen
 *   • IngredientTray   (~35% flex) — tabbed category grid for selecting ingredients
 *   • DiscoveryModal               — overlay showing the evolution result
 *
 * State lives here and is passed down as props.
 */
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Biome, Ingredient, EvolveResult, OutputClassification } from "../types";
import { BIOMES } from "../data/biomes";
import { getBiomeTheme } from "../constants/biomeThemes";
import { useDatabase } from "../context/DatabaseContext";

import BiomeView from "../components/game/BiomeView";
import EvolveButton from "../components/game/EvolveButton";
import IngredientTray from "../components/game/IngredientTray";
import DiscoveryModal from "../components/game/DiscoveryModal";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function useBiomePicker(initial: Biome) {
  const [biome, setBiome] = useState<Biome>(initial);
  return { biome, setBiome };
}

/**
 * Check if ingredients span at least 2 different categories.
 * Categories: Biological, Environmental, Evolutionary
 */
function validateIngredientCategories(ingredients: Ingredient[]): boolean {
  const categories = new Set(ingredients.map((ing) => ing.category));
  return categories.size >= 2;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function GameScreen() {
  const { engine, db } = useDatabase();

  // ── Biome ──
  const { biome, setBiome } = useBiomePicker(BIOMES[0]);
  const theme = getBiomeTheme(biome.name);

  // ── Ingredient selection ──
  const [allIngredients, setAllIngredients] = React.useState<Ingredient[]>([]);
  const [selectedIngredients, setSelectedIngredients] = useState<Ingredient[]>(
    []
  );

  // ── Evolution state ──
  const [isEvolving, setIsEvolving] = useState(false);
  const [discoveryResult, setDiscoveryResult] = useState<EvolveResult | null>(
    null
  );

  // ── Discovered organisms ──
  const [discoveredOrganisms, setDiscoveredOrganisms] = useState<EvolveResult[]>(
    []
  );

  // ── Selected organisms for evolution ──
  const [selectedOrganisms, setSelectedOrganisms] = useState<
    OutputClassification[]
  >([]);

  // ── Tray expansion ──
  const [isTrayExpanded, setIsTrayExpanded] = useState(false);

  // Load ingredients from DB on first render
  React.useEffect(() => {
    if (!db) return;
    db.getIngredients().then((ings) => setAllIngredients(ings));
  }, [db]);

  // ── Ingredient toggle ──
  const handleToggle = useCallback((ing: Ingredient) => {
    setSelectedIngredients((prev) => {
      const exists = prev.some((i) => i.id === ing.id);
      return exists ? prev.filter((i) => i.id !== ing.id) : [...prev, ing];
    });
  }, []);

  // ── Remove chip from biome view ──
  const handleRemove = useCallback((ing: Ingredient) => {
    setSelectedIngredients((prev) => prev.filter((i) => i.id !== ing.id));
  }, []);

  // ── Remove organism from biome view ──
  const handleRemoveOrganism = useCallback((organism: OutputClassification) => {
    setSelectedOrganisms((prev) => prev.filter((o) => o.id !== organism.id));
  }, []);

  // ── Evolve ──
  const handleEvolve = useCallback(async () => {
    if (!engine || selectedIngredients.length === 0) return;

    // Validate: must have at least 2 different ingredient categories
    if (!validateIngredientCategories(selectedIngredients)) {
      Alert.alert(
        "Invalid combination",
        "Please select ingredients from at least 2 different categories (e.g., Biological + Environmental)."
      );
      return;
    }

    setIsEvolving(true);
    try {
      const result = await engine.evolve({
        biome,
        selectedIngredients,
        inputClassifications:
          selectedOrganisms.length > 0 ? selectedOrganisms : undefined,
      });
      setDiscoveryResult(result);
      setDiscoveredOrganisms((prev) => [result, ...prev]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      Alert.alert("Evolution failed", message);
    } finally {
      setIsEvolving(false);
    }
  }, [engine, biome, selectedIngredients, selectedOrganisms]);

  // ── Close modal ──
  const handleCloseModal = useCallback(() => {
    setDiscoveryResult(null);
    setSelectedIngredients([]);
  }, []);

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
    >
      {/* ── Biome picker bar ── */}
      <View style={[styles.biomePicker, { backgroundColor: "#00000033" }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.biomePickerContent}
        >
          {BIOMES.map((b) => {
            const t = getBiomeTheme(b.name);
            const isActive = b.id === biome.id;
            return (
              <TouchableOpacity
                key={b.id}
                style={[
                  styles.biomeTab,
                  {
                    borderBottomColor: isActive ? t.accent : "transparent",
                    borderBottomWidth: 2,
                  },
                ]}
                onPress={() => {
                  setBiome(b);
                  setSelectedIngredients([]);
                }}
                activeOpacity={0.75}
              >
                <Text
                  style={[
                    styles.biomeTabLabel,
                    { color: isActive ? t.accent : "#777" },
                  ]}
                >
                  {t.ambient} {b.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── Biome view ── */}
      <View style={styles.biomeArea}>
        <BiomeView
          biome={biome}
          selectedIngredients={selectedIngredients}
          onRemoveIngredient={handleRemove}
          selectedOrganisms={selectedOrganisms}
          onRemoveOrganism={handleRemoveOrganism}
        />
      </View>

      {/* ── Evolve button ── */}
      <EvolveButton
        onPress={handleEvolve}
        disabled={
          selectedIngredients.length === 0 ||
          !validateIngredientCategories(selectedIngredients)
        }
        isEvolving={isEvolving}
        accentColor={theme.accent}
      />

      {/* ── Ingredient tray ── */}
      <View style={[styles.trayArea, isTrayExpanded && styles.trayAreaExpanded]}>
        <IngredientTray
          ingredients={allIngredients}
          selectedIngredients={selectedIngredients}
          onToggle={handleToggle}
          accentColor={theme.accent}
          discoveredOrganisms={discoveredOrganisms}
          isExpanded={isTrayExpanded}
          onExpandToggle={setIsTrayExpanded}
          onOrganismsSelected={setSelectedOrganisms}
        />
      </View>

      {/* ── Discovery result modal ── */}
      <DiscoveryModal
        result={discoveryResult}
        onClose={handleCloseModal}
        accentColor={theme.accent}
      />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  biomePicker: {
    height: 44,
    justifyContent: "center",
  },
  biomePickerContent: {
    paddingHorizontal: 4,
    alignItems: "center",
  },
  biomeTab: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 2,
  },
  biomeTabLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  biomeArea: {
    flex: 5, // ~55% of remaining space
  },
  trayArea: {
    flex: 3, // ~35% of remaining space
    maxHeight: 300,
  },
  trayAreaExpanded: {
    flex: 5, // ~50% of remaining space when expanded
    maxHeight: undefined,
  },
});
