/**
 * seedExpoDb
 *
 * Seeds the on-device SQLite database with the canonical biome and ingredient
 * data on the very first app install.
 *
 * Subsequent launches skip seeding because the count check returns > 0.
 * The underlying upserts are idempotent (ON CONFLICT DO UPDATE) so calling
 * this more than once is still safe — it just costs a couple of SELECT queries.
 */

import { ExpoDbAdapter } from "../database/expoAdapter";
import { BIOMES } from "../data/biomes";
import { INGREDIENTS } from "../data/ingredients";

export async function seedExpoDb(db: ExpoDbAdapter): Promise<void> {
  // Check if we need to seed: if ingredients are already present at full count, skip
  const existingIngredients = await db.getIngredients();
  if (existingIngredients.length >= INGREDIENTS.length) return;

  // Seed biomes
  const existingBiomes = await db.getBiomes();
  if (existingBiomes.length < BIOMES.length) {
    for (const biome of BIOMES) {
      await db.upsertBiome({ name: biome.name, description: biome.description });
    }
  }

  // Seed ingredients
  for (const ingredient of INGREDIENTS) {
    await db.upsertIngredient({
      name: ingredient.name,
      category: ingredient.category,
      description: ingredient.description,
    });
  }
}
