/** SQL DDL shared between the Node test adapter and the Expo SQLite adapter. */

export const CREATE_BIOMES = `
CREATE TABLE IF NOT EXISTS biomes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL UNIQUE,
  description TEXT    NOT NULL DEFAULT ''
);`;

export const CREATE_INGREDIENTS = `
CREATE TABLE IF NOT EXISTS ingredients (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL UNIQUE,
  category    TEXT    NOT NULL CHECK(category IN ('Biological','Environmental','Evolutionary')),
  description TEXT    NOT NULL DEFAULT ''
);`;

/**
 * output_classifications
 *
 * Stores every unique evolutionary output exactly ONCE.
 * Keyed by name — if GPT-4o produces "Bioluminescent Fern" it is written here
 * on first occurrence and simply looked up on every subsequent occurrence.
 *
 * These records also become the pool of available "Input Classifications":
 * a previously evolved organism can be dragged back into the biome to drive
 * further evolution.
 */
export const CREATE_OUTPUT_CLASSIFICATIONS = `
CREATE TABLE IF NOT EXISTS output_classifications (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT    NOT NULL UNIQUE,
  description TEXT    NOT NULL,
  category    TEXT    NOT NULL,
  emoji       TEXT    NOT NULL DEFAULT '🧬',
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);`;

/**
 * discoveries
 *
 * Caches each unique evolution event: one row per unique
 * (biome × raw-ingredients × input-classifications) combination.
 *
 * output_classification_id → FK to output_classifications (the result).
 * input_classification_ids → JSON number[] of output_classification IDs
 *   that were fed back in as evolved-organism inputs (may be empty).
 * ingredients              → JSON string[] of raw ingredient names.
 *
 * All lookups go to this table first; OpenAI is only called on a cache miss.
 */
export const CREATE_DISCOVERIES = `
CREATE TABLE IF NOT EXISTS discoveries (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  combination_key          TEXT    NOT NULL UNIQUE,
  biome_name               TEXT    NOT NULL,
  ingredients              TEXT    NOT NULL DEFAULT '[]',
  input_classification_ids TEXT    NOT NULL DEFAULT '[]',
  output_classification_id INTEGER NOT NULL
    REFERENCES output_classifications(id),
  created_at               TEXT    NOT NULL DEFAULT (datetime('now'))
);`;

/**
 * Order matters: output_classifications must exist before discoveries
 * because discoveries carries a FK into it.
 */
export const ALL_DDL = [
  CREATE_BIOMES,
  CREATE_INGREDIENTS,
  CREATE_OUTPUT_CLASSIFICATIONS,
  CREATE_DISCOVERIES,
];
