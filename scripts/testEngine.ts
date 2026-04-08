/**
 * scripts/testEngine.ts
 *
 * End-to-end test of the evolutionary engine.
 * Phase 1 — runs several raw-ingredient combinations.
 * Phase 2 — takes a discovered organism and feeds it back in as an
 *            Input Classification to demonstrate chained evolution.
 *
 * Run with:  npm run engine:test
 * Requires:  OPENAI_API_KEY in .env
 */

import { initNodeDb } from "../src/database/nodeAdapter";
import { EvolutionEngine } from "../src/engine/evolutionEngine";
import { BIOMES } from "../src/data/biomes";
import { INGREDIENTS } from "../src/data/ingredients";
import { describeCombination } from "../src/engine/combinationKey";
import { EvolveResult, Ingredient, OutputClassification } from "../src/types";

// ── Helpers ────────────────────────────────────────────────────────────────

function getBiome(name: string) {
  const b = BIOMES.find((b: { name: string }) => b.name === name);
  if (!b) throw new Error(`Unknown biome: ${name}`);
  return b;
}

function getIngredient(name: string): Ingredient {
  const i = INGREDIENTS.find((i: { name: string }) => i.name === name);
  if (!i) throw new Error(`Unknown ingredient: ${name}`);
  return i;
}

function printResult(combo: string, result: EvolveResult) {
  const { fromCache, outputClassification: oc, discovery } = result;
  const tag = fromCache ? "[CACHED]" : "[NEW ✨]";
  const sep = "─".repeat(62);
  console.log(`\n${sep}`);
  console.log(`📍  ${combo}  ${tag}`);
  console.log(`\n  ${oc.emoji}  ${oc.name}  (${oc.category})`);
  console.log(`  ${oc.description}`);
  if (!fromCache) {
    console.log(`  OutputClassification id: ${oc.id}  |  Discovery id: ${discovery.id}`);
  }
}

// ── Phase 1 test cases ─────────────────────────────────────────────────────

const PHASE_1: Array<{ biome: string; ingredients: string[] }> = [
  { biome: "Forest",    ingredients: ["Amino Acids", "Light", "Mutation"] },
  { biome: "Ocean Floor", ingredients: ["Lipids", "Heat", "Predation Pressure"] },
  { biome: "Volcanic",  ingredients: ["Nucleotides", "Oxygen", "Genetic Drift"] },
  { biome: "Desert",    ingredients: ["Water", "Heat", "Nutrients"] },
  // Re-run Forest combo → should hit cache
  { biome: "Forest",    ingredients: ["Amino Acids", "Light", "Mutation"] },
];

// ── Main ───────────────────────────────────────────────────────────────────

async function main() {
  console.log("🧬  Evolution Craft — Engine Test");
  console.log("   Initialising database (singleton) …");

  // initNodeDb() returns the same instance on every call — DB is initialised once
  const db = await initNodeDb();

  if (db.getBiomes().length === 0) {
    console.error("\n⚠️  Database is empty. Run `npm run engine:seed` first.\n");
    db.close();
    process.exit(1);
  }

  const engine = new EvolutionEngine(db);
  let passed = 0;
  let failed = 0;

  // ─── Phase 1: Raw ingredient combinations ────────────────────────────────

  console.log(`\n══ Phase 1: Raw Ingredient Combinations (${PHASE_1.length} runs) ══\n`);

  let firstResult: EvolveResult | null = null;

  for (const tc of PHASE_1) {
    const biome = getBiome(tc.biome);
    const ingredients = tc.ingredients.map(getIngredient);
    const combo = describeCombination(biome, ingredients);

    try {
      const result = await engine.evolve({ biome, selectedIngredients: ingredients });
      if (!firstResult) firstResult = result;
      printResult(combo, result);
      passed++;
    } catch (err) {
      console.error(`\n❌  FAILED: ${combo}`);
      console.error(`   ${(err as Error).message}`);
      failed++;
    }
  }

  // ─── Phase 2: Chained evolution (Input Classification) ───────────────────
  //
  // Take the first discovered organism and feed it back in as an
  // InputClassification alongside new raw ingredients.  This is how the player
  // "evolves an organism further" in the app.

  if (firstResult) {
    const evolvedOrganism: OutputClassification = firstResult.outputClassification;

    console.log(`\n══ Phase 2: Chained Evolution (Input Classification) ══\n`);
    console.log(
      `   Using "${evolvedOrganism.emoji} ${evolvedOrganism.name}" as Input Classification …`
    );

    const biome2 = getBiome("Swamp");
    const extraIngredients = [
      getIngredient("Water"),
      getIngredient("Nutrients"),
      getIngredient("Predation Pressure"),
    ];
    const combo2 = describeCombination(biome2, extraIngredients, [evolvedOrganism]);

    try {
      const result2 = await engine.evolve({
        biome: biome2,
        selectedIngredients: extraIngredients,
        inputClassifications: [evolvedOrganism],
      });
      printResult(combo2, result2);
      passed++;
    } catch (err) {
      console.error(`\n❌  FAILED: ${combo2}`);
      console.error(`   ${(err as Error).message}`);
      failed++;
    }

    // Re-run the chained combo — should be cached
    console.log("\n   Re-running chained combo to verify cache …");
    try {
      const cached = await engine.evolve({
        biome: biome2,
        selectedIngredients: extraIngredients,
        inputClassifications: [evolvedOrganism],
      });
      printResult(combo2, cached);
      passed++;
    } catch (err) {
      console.error(`\n❌  FAILED (cache check): ${(err as Error).message}`);
      failed++;
    }
  }

  // ─── Summary ─────────────────────────────────────────────────────────────

  const allDiscoveries = db.getDiscoveries();
  const allOutputs = db.getOutputClassifications();

  const sep = "═".repeat(62);
  console.log(`\n${sep}`);
  console.log(`📚  Output Classifications (unique organisms): ${allOutputs.length}`);
  allOutputs.forEach((oc) =>
    console.log(`     ${oc.emoji}  ${oc.name}  (${oc.category})  id=${oc.id}`)
  );
  console.log(`\n🔍  Discoveries (cached combinations): ${allDiscoveries.length}`);
  console.log(`\n   ✅  Passed: ${passed}   ❌  Failed: ${failed}`);
  console.log(`${sep}\n`);

  db.close();
}

main().catch((err) => {
  console.error("Test runner crashed:", err);
  process.exit(1);
});
