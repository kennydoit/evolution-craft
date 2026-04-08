/**
 * scripts/experiments/populateEvolutions.ts
 *
 * Reads combinations from the experiments database and populates them
 * with OpenAI API results. Processes in configurable chunks with delays
 * to respect API rate limits.
 *
 * Run with: npm run exp:populate [--chunk-size=5] [--delay=2000]
 */

import path from "path";
import fs from "fs";
import initSqlJs, { Database, SqlJsStatic } from "sql.js";
import { callEvolutionAI } from "../../src/engine/openaiClient";
import { BIOMES } from "../../src/data/biomes";
import { INGREDIENTS } from "../../src/data/ingredients";

const EXPERIMENTS_DB_PATH = path.resolve(
  __dirname,
  "../../evolution-experiments.sqlite"
);

// ── Config ─────────────────────────────────────────────────────────────────

const CHUNK_SIZE = parseInt(process.env.CHUNK_SIZE || "5");
const DELAY_MS = parseInt(process.env.DELAY_MS || "2000");

// ── Types ──────────────────────────────────────────────────────────────────

interface CombinationRow {
  id: number;
  biome_name: string;
  biological_ingredients: string;
  environmental_ingredients: string;
  evolutionary_ingredients: string;
  output_classification_name: string | null;
  output_description: string | null;
  output_category: string | null;
  output_emoji: string | null;
}

// ── Helpers ────────────────────────────────────────────────────────────────

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getBiomeByName(name: string) {
  const b = BIOMES.find((biome) => biome.name === name);
  if (!b) throw new Error(`Unknown biome: ${name}`);
  return b;
}

function getIngredientByName(name: string) {
  const i = INGREDIENTS.find((ing) => ing.name === name);
  if (!i) throw new Error(`Unknown ingredient: ${name}`);
  return i;
}

// ── Main ───────────────────────────────────────────────────────────────────

async function main() {
  console.log(`🧬  Populating evolution combinations\n`);
  console.log(`    Chunk size: ${CHUNK_SIZE}`);
  console.log(`    Delay between chunks: ${DELAY_MS}ms\n`);

  if (!fs.existsSync(EXPERIMENTS_DB_PATH)) {
    console.error(
      `❌  Experiments DB not found: ${EXPERIMENTS_DB_PATH}`
    );
    console.error(`    Run: npm run exp:generate`);
    process.exit(1);
  }

  let SQL: SqlJsStatic;
  try {
    SQL = await initSqlJs();
  } catch (err) {
    console.error("Failed to initialize sql.js:", err);
    process.exit(1);
  }

  const buffer = fs.readFileSync(EXPERIMENTS_DB_PATH);
  const db = new SQL.Database(buffer);

  // Fetch unpopulated combinations (where output_classification_name is NULL)
  const stmt = db.prepare(
    `SELECT * FROM evolutionary_combinations 
       WHERE output_classification_name IS NULL 
       ORDER BY ROWID ASC`
  );

  const unpopulated: CombinationRow[] = [];
  while (stmt.step()) {
    unpopulated.push(stmt.getAsObject() as unknown as CombinationRow);
  }
  stmt.free();

  if (unpopulated.length === 0) {
    console.log("  ✅  All combinations already populated!\n");
    db.close();
    return;
  }

  console.log(`  Found ${unpopulated.length} unpopulated combinations\n`);

  let processed = 0;
  let errors = 0;

  // Process in chunks
  for (let i = 0; i < unpopulated.length; i += CHUNK_SIZE) {
    const chunk = unpopulated.slice(i, i + CHUNK_SIZE);
    console.log(`\n  Processing chunk ${Math.floor(i / CHUNK_SIZE) + 1}/${Math.ceil(unpopulated.length / CHUNK_SIZE)}:`);

    for (const row of chunk) {
      const biome = getBiomeByName(row.biome_name);
      const bioIngredients = JSON.parse(
        row.biological_ingredients
      ).map(getIngredientByName);
      const envIngredients = JSON.parse(
        row.environmental_ingredients
      ).map(getIngredientByName);
      const evoIngredients = JSON.parse(
        row.evolutionary_ingredients
      ).map(getIngredientByName);

      const allIngredients = [
        ...bioIngredients,
        ...envIngredients,
        ...evoIngredients,
      ];

      try {
        console.log(`    • ${row.biome_name} + ${allIngredients.map((i) => i.name).join(", ")}`);

        const result = await callEvolutionAI(biome, allIngredients);

        // Update the row
        db.run(
          `UPDATE evolutionary_combinations 
             SET output_classification_name = ?,
                 output_description = ?,
                 output_category = ?,
                 output_emoji = ?,
                 updated_at = datetime('now')
             WHERE id = ?`,
          [
            result.resultName,
            result.resultDescription,
            result.resultCategory,
            result.emoji,
            row.id,
          ]
        );

        processed++;
        console.log(`      ✔  ${result.emoji} ${result.resultName}`);
      } catch (err) {
        errors++;
        const message =
          err instanceof Error ? err.message : String(err);
        console.error(`      ❌  ${message}`);
      }
    }

    // Delay before next chunk (except on last chunk)
    if (i + CHUNK_SIZE < unpopulated.length) {
      console.log(`    Waiting ${DELAY_MS}ms before next chunk…`);
      await sleep(DELAY_MS);
    }
  }

  // Save to disk
  const data = db.export();
  const fileBuffer = Buffer.from(data);
  fs.writeFileSync(EXPERIMENTS_DB_PATH, fileBuffer);

  // Final stats
  const countStmt = db.prepare(
    `SELECT COUNT(*) as total, 
            COUNT(CASE WHEN output_classification_name IS NOT NULL THEN 1 END) as populated
       FROM evolutionary_combinations`
  );
  countStmt.step();
  const stats = countStmt.getAsObject() as {
    total: number;
    populated: number;
  };
  countStmt.free();

  db.close();

  console.log(`\n${"═".repeat(60)}`);
  console.log(`  ✅  Complete!`);
  console.log(`  Processed: ${processed}`);
  console.log(`  Errors: ${errors}`);
  console.log(`  Total populated: ${stats.populated}/${stats.total}`);
  console.log(`  Saved to: ${EXPERIMENTS_DB_PATH}`);
  console.log(`${"═".repeat(60)}\n`);
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
