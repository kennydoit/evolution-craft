import { Biome, Ingredient, OutputClassification } from "../types";

/**
 * Generates a deterministic, order-independent key for a given
 * biome + ingredient selection + evolved-organism inputs so the same
 * logical combination always maps to the same cache entry.
 *
 * Format:
 *   `{BiomeName}::{sortedRawIngredients}[;;evolved::{sortedEvolvedNames}]`
 *
 * The `evolved::` segment is only appended when inputClassifications is
 * non-empty so that pure-ingredient combinations keep their original keys.
 */
export function buildCombinationKey(
  biome: Biome,
  ingredients: Ingredient[],
  inputClassifications: OutputClassification[] = []
): string {
  if (ingredients.length === 0 && inputClassifications.length === 0) {
    throw new Error("Select at least one ingredient or evolved organism before evolving.");
  }

  const sortedIngredients = ingredients
    .map((i) => i.name.trim())
    .sort((a, b) => a.localeCompare(b))
    .join(",");

  if (inputClassifications.length === 0) {
    return `${biome.name}::${sortedIngredients}`;
  }

  const sortedEvolved = inputClassifications
    .map((oc) => oc.name.trim())
    .sort((a, b) => a.localeCompare(b))
    .join(",");

  return `${biome.name}::${sortedIngredients};;evolved::${sortedEvolved}`;
}

/**
 * Returns a human-readable summary of a combination for logging / UI.
 */
export function describeCombination(
  biome: Biome,
  ingredients: Ingredient[],
  inputClassifications: OutputClassification[] = []
): string {
  const byCategory = ingredients.reduce<Record<string, string[]>>(
    (acc, ing) => {
      if (!acc[ing.category]) acc[ing.category] = [];
      acc[ing.category].push(ing.name);
      return acc;
    },
    {}
  );

  const parts = Object.entries(byCategory)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([cat, names]) => `${cat}: [${names.join(", ")}]`);

  if (inputClassifications.length > 0) {
    const evolvedNames = inputClassifications.map((oc) => oc.name).join(", ");
    parts.push(`Evolved Inputs: [${evolvedNames}]`);
  }

  return `Biome: ${biome.name} | ${parts.join(" | ")}`;
}
