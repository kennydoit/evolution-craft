/**
 * Experiments schema — SQLite DDL for the evolutionary table
 *
 * This schema stores combinations of ingredients and their outputs
 * for testing and analysis of the generative engine.
 */

export const CREATE_EVOLUTIONARY_COMBINATIONS = `
CREATE TABLE IF NOT EXISTS evolutionary_combinations (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  biome_name               TEXT    NOT NULL,
  biological_ingredients   TEXT    NOT NULL DEFAULT '[]',
  environmental_ingredients TEXT   NOT NULL DEFAULT '[]',
  evolutionary_ingredients TEXT    NOT NULL DEFAULT '[]',
  output_classification_name TEXT,
  output_description       TEXT,
  output_category          TEXT,
  output_emoji             TEXT,
  openai_cost_usd          REAL,
  created_at               TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at               TEXT    NOT NULL DEFAULT (datetime('now'))
);`;

/**
 * Optional: index for faster lookups
 */
export const CREATE_COMBINATIONS_INDEX = `
CREATE INDEX IF NOT EXISTS idx_combinations_biome 
  ON evolutionary_combinations(biome_name);`;

export const ALL_EXPERIMENT_DDL = [
  CREATE_EVOLUTIONARY_COMBINATIONS,
  CREATE_COMBINATIONS_INDEX,
];
