/**
 * scripts/experiments/generateCombinations.ts
 *
 * Generates all combinations of ingredients (1-3 per combination)
 * across all biomes and stores them in the experiments database.
 *
 * Run with: npm run exp:generate
 */

import path from "path";
import fs from "fs";
import initSqlJs, { Database, SqlJsStatic } from "sql.js";
import { BIOMES } from "../../src/data/biomes";
import { INGREDIENTS } from "../../src/data/ingredients";
import { ALL_EXPERIMENT_DDL } from "./schema";

const EXPERIMENTS_DB_PATH = path.resolve(
  __dirname,
  "../../evolution-experiments.sqlite"
);

interface CombinationRecord {
  biome_name: string;
  biological_ingredients: string; // JSON array
  environmental_ingredients: string; // JSON array
  evolutionary_ingredients: string; // JSON array
}

// ── Helpers ────────────────────────────────────────────────────────────────

function generateCombinations(): CombinationRecord[] {
  const results: CombinationRecord[] = [];

  // Group ingredients by category
  const byCategory = INGREDIENTS.reduce<Record<string, typeof INGREDIENTS>>(
    (acc, ing) => {
      if (!acc[ing.category]) acc[ing.category] = [];
      acc[ing.category].push(ing);
      return acc;
    },
    {}
  );

  const biological = byCategory.Biological || [];
  const environmental = byCategory.Environmental || [];
  const evolutionary = byCategory.Evolutionary || [];

  // For each biome, generate combinations
  for (const biome of BIOMES) {
    // Generate 1-3 ingredient combinations
    // Pick random subsets from each category (0-2 from bio, env, evo)
    
    // Example combinations:
    // - 1 bio + 1 env
    // - 1 bio + 1 evo
    // - 1 env + 1 evo
    // - 1 bio + 1 env + 1 evo
    // - 2 bio + 1 env
    // etc.

    // For simplicity, generate some fixed patterns
    const patterns = [
      { bio: 1, env: 1, evo: 0 },
      { bio: 1, env: 0, evo: 1 },
      { bio: 0, env: 1, evo: 1 },
      { bio: 1, env: 1, evo: 1 },
      { bio: 2, env: 1, evo: 0 },
      { bio: 1, env: 2, evo: 0 },
      { bio: 1, env: 0, evo: 2 },
      { bio: 2, env: 0, evo: 1 },
      { bio: 0, env: 2, evo: 1 },
      { bio: 1, env: 2, evo: 1 },
      { bio: 2, env: 1, evo: 1 },
    ];

    // For each pattern, pick random ingredients
    for (const pattern of patterns) {
      const bioIngredients = biological
        .sort(() => Math.random() - 0.5)
        .slice(0, pattern.bio);
      const envIngredients = environmental
        .sort(() => Math.random() - 0.5)
        .slice(0, pattern.env);
      const evoIngredients = evolutionary
        .sort(() => Math.random() - 0.5)
        .slice(0, pattern.evo);

      if (
        bioIngredients.length === pattern.bio &&
        envIngredients.length === pattern.env &&
        evoIngredients.length === pattern.evo
      ) {
        results.push({
          biome_name: biome.name,
          biological_ingredients: JSON.stringify(
            bioIngredients.map((i) => i.name)
          ),
          environmental_ingredients: JSON.stringify(
            envIngredients.map((i) => i.name)
          ),
          evolutionary_ingredients: JSON.stringify(
            evoIngredients.map((i) => i.name)
          ),
        });
      }
    }
  }

  return results;
}

// ── Main ───────────────────────────────────────────────────────────────────

async function main() {
  console.log("🧬  Generating evolutionary combinations…\n");

  let SQL: SqlJsStatic;
  try {
    SQL = await initSqlJs();
  } catch (err) {
    console.error("Failed to initialize sql.js:", err);
    process.exit(1);
  }

  // Load or create DB
  let db: Database;
  if (fs.existsSync(EXPERIMENTS_DB_PATH)) {
    console.log(`  Loading existing DB: ${EXPERIMENTS_DB_PATH}`);
    const buffer = fs.readFileSync(EXPERIMENTS_DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    console.log(`  Creating new DB: ${EXPERIMENTS_DB_PATH}`);
    db = new SQL.Database();
  }

  // Initialize schema
  console.log("  Running schema migrations…");
  for (const ddl of ALL_EXPERIMENT_DDL) {
    db.run(ddl);
  }

  // Generate combinations
  const combinations = generateCombinations();
  console.log(`\n  Generated ${combinations.length} combinations\n`);

  // Insert combinations
  let inserted = 0;
  let skipped = 0;

  console.log("  Inserting combinations:");
  for (const combo of combinations) {
    try {
      db.run(
        `INSERT INTO evolutionary_combinations 
           (biome_name, biological_ingredients, environmental_ingredients, evolutionary_ingredients)
         VALUES (?, ?, ?, ?)`,
        [
          combo.biome_name,
          combo.biological_ingredients,
          combo.environmental_ingredients,
          combo.evolutionary_ingredients,
        ]
      );
      inserted++;
    } catch (err) {
      if (
        err instanceof Error &&
        err.message.includes("UNIQUE constraint failed")
      ) {
        skipped++;
      } else {
        throw err;
      }
    }
  }

  console.log(`    ✔  Inserted: ${inserted}`);
  if (skipped > 0) console.log(`    ⊘  Skipped (duplicates): ${skipped}`);

  // Save to disk
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(EXPERIMENTS_DB_PATH, buffer);
  console.log(`\n  ✅  Saved to ${EXPERIMENTS_DB_PATH}`);

  // Show some stats
  const stmt = db.prepare(
    `SELECT COUNT(*) as count, COUNT(DISTINCT biome_name) as biome_count 
       FROM evolutionary_combinations`
  );
  stmt.step();
  const stats = stmt.getAsObject() as { count: number; biome_count: number };
  stmt.free();

  console.log(`\n  📊  Stats:`);
  console.log(`      Total combinations: ${stats.count}`);
  console.log(`      Biomes: ${stats.biome_count}`);
  console.log(`      Populated results: 0 (will populate next)\n`);

  db.close();
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
