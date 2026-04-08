/**
 * scripts/seedDatabase.ts
 *
 * Initialises the SQLite database and populates the biomes and
 * ingredients tables with the canonical seed data.
 *
 * Run with:  npm run engine:seed
 */

import { initNodeDb, NodeDbAdapter } from "../src/database/nodeAdapter";
import { BIOMES } from "../src/data/biomes";
import { INGREDIENTS } from "../src/data/ingredients";

async function seed(): Promise<void> {
  console.log("🌱  Seeding evolution-craft.sqlite …\n");

  const db = await initNodeDb();

  // --- Biomes ---
  console.log(`  Upserting ${BIOMES.length} biomes:`);
  for (const biome of BIOMES) {
    db.upsertBiome({ name: biome.name, description: biome.description });
    console.log(`    ✔  ${biome.name}`);
  }

  // --- Ingredients ---
  const byCategory = INGREDIENTS.reduce<Record<string, typeof INGREDIENTS>>(
    (acc, ing) => {
      if (!acc[ing.category]) acc[ing.category] = [];
      acc[ing.category].push(ing);
      return acc;
    },
    {}
  );

  console.log(`\n  Upserting ${INGREDIENTS.length} ingredients:`);
  for (const [category, items] of Object.entries(byCategory)) {
    console.log(`    [${category}]`);
    for (const ing of items) {
      db.upsertIngredient({
        name: ing.name,
        category: ing.category,
        description: ing.description,
      });
      console.log(`      ✔  ${ing.name}`);
    }
  }

  // --- Summary ---
  const biomeCount = db.getBiomes().length;
  const ingredientCount = db.getIngredients().length;
  console.log(
    `\n✅  Seed complete.  Biomes: ${biomeCount}  |  Ingredients: ${ingredientCount}\n`
  );

  db.close();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
