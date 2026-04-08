/**
 * scripts/experiments/exportCSV.ts
 * 
 * Exports evolutionary_combinations table to CSV
 * 
 * Run with: npm run exp:export
 */

import path from "path";
import fs from "fs";
import initSqlJs, { Database, SqlJsStatic } from "sql.js";

const EXPERIMENTS_DB_PATH = path.resolve(
  __dirname,
  "../../evolution-experiments.sqlite"
);
const OUTPUT_PATH = path.resolve(__dirname, "../../evolutionary_results.csv");

async function main() {
  console.log("📊  Exporting evolutionary combinations to CSV…\n");

  if (!fs.existsSync(EXPERIMENTS_DB_PATH)) {
    console.error(`❌  Database not found: ${EXPERIMENTS_DB_PATH}`);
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

  // Fetch all rows
  const stmt = db.prepare(
    `SELECT * FROM evolutionary_combinations ORDER BY biome_name, id`
  );

  const rows: Record<string, unknown>[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as unknown as Record<string, unknown>);
  }
  stmt.free();

  if (rows.length === 0) {
    console.error("❌  No data found in database");
    db.close();
    process.exit(1);
  }

  // Build CSV
  const headers = Object.keys(rows[0]);
  const csvLines: string[] = [headers.map(escapeCSV).join(",")];

  for (const row of rows) {
    const values = headers.map((header) => {
      const value = row[header];
      if (value === null || value === undefined) return '""';
      
      // Parse JSON arrays for readability
      if (typeof value === "string" && value.startsWith("[")) {
        try {
          const parsed = JSON.parse(value);
          return escapeCSV(Array.isArray(parsed) ? parsed.join("; ") : value);
        } catch {
          return escapeCSV(String(value));
        }
      }
      return escapeCSV(String(value));
    });
    csvLines.push(values.join(","));
  }

  const csv = csvLines.join("\n");
  fs.writeFileSync(OUTPUT_PATH, csv, "utf-8");

  console.log(`✅  Exported ${rows.length} rows to CSV`);
  console.log(`📁  File: ${OUTPUT_PATH}\n`);

  // Show preview
  console.log("Preview (first 5 rows):");
  console.log(csvLines.slice(0, 6).join("\n"));
  console.log("...\n");

  db.close();
}

function escapeCSV(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
