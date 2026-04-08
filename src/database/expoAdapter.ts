/**
 * ExpoDbAdapter
 * Uses expo-sqlite (^15) for async SQLite access inside the React Native app.
 * Fully async — every method returns a Promise.
 *
 * Used only in the Expo app — NOT in Node.js CLI scripts.
 */

import * as SQLite from "expo-sqlite";
import { DbAdapter } from "./adapter";
import { ALL_DDL } from "./schema";
import { Biome, Ingredient, Discovery, OutputClassification } from "../types";

const DB_NAME = "evolution-craft.db";

// ── Singleton bootstrap ───────────────────────────────────────────────────────
//
// The database is opened and initialised exactly once per app session.
// Subsequent calls to initExpoDb() return the already-created instance.

let _instance: ExpoDbAdapter | null = null;

export async function initExpoDb(): Promise<ExpoDbAdapter> {
  if (_instance) return _instance;           // ← singleton: already created

  const sqliteDb = await SQLite.openDatabaseAsync(DB_NAME);
  _instance = new ExpoDbAdapter(sqliteDb);
  await _instance.initialize();              // idempotent; creates tables once
  return _instance;
}

/** Tear down the singleton (useful during development / testing). */
export function resetExpoDb(): void {
  _instance = null;
}

// ── Adapter ──────────────────────────────────────────────────────────────────

export class ExpoDbAdapter implements DbAdapter {
  private db: SQLite.SQLiteDatabase;
  private _initialized = false;              // guard: prevent re-running DDL

  constructor(db: SQLite.SQLiteDatabase) {
    this.db = db;
  }

  // ── Schema ────────────────────────────────────────────────────────────────

  /**
   * Creates all tables using CREATE TABLE IF NOT EXISTS.
   * Safe to call multiple times — the _initialized guard ensures the DDL
   * runs exactly once per adapter instance.
   */
  async initialize(): Promise<void> {
    if (this._initialized) return;

    await this.db.withTransactionAsync(async () => {
      for (const ddl of ALL_DDL) {
        await this.db.execAsync(ddl);
      }
    });

    // Enable FK enforcement for every subsequent connection
    await this.db.execAsync("PRAGMA foreign_keys = ON;");
    this._initialized = true;
  }

  // ── Biomes ────────────────────────────────────────────────────────────────

  async upsertBiome(biome: Omit<Biome, "id">): Promise<void> {
    await this.db.runAsync(
      `INSERT INTO biomes (name, description)
       VALUES (?, ?)
       ON CONFLICT(name) DO UPDATE SET description = excluded.description`,
      [biome.name, biome.description]
    );
  }

  async getBiomes(): Promise<Biome[]> {
    return this.db.getAllAsync<Biome>(
      `SELECT id, name, description FROM biomes ORDER BY name`
    );
  }

  async getBiomeByName(name: string): Promise<Biome | null> {
    return (
      (await this.db.getFirstAsync<Biome>(
        `SELECT id, name, description FROM biomes WHERE name = ?`,
        [name]
      )) ?? null
    );
  }

  // ── Ingredients ───────────────────────────────────────────────────────────

  async upsertIngredient(ingredient: Omit<Ingredient, "id">): Promise<void> {
    await this.db.runAsync(
      `INSERT INTO ingredients (name, category, description)
       VALUES (?, ?, ?)
       ON CONFLICT(name) DO UPDATE SET
         category    = excluded.category,
         description = excluded.description`,
      [ingredient.name, ingredient.category, ingredient.description]
    );
  }

  async getIngredients(): Promise<Ingredient[]> {
    return this.db.getAllAsync<Ingredient>(
      `SELECT id, name, category, description
         FROM ingredients ORDER BY category, name`
    );
  }

  async getIngredientsByCategory(category: string): Promise<Ingredient[]> {
    return this.db.getAllAsync<Ingredient>(
      `SELECT id, name, category, description
         FROM ingredients WHERE category = ? ORDER BY name`,
      [category]
    );
  }

  // ── Output Classifications ─────────────────────────────────────────────────
  //
  // Each unique evolutionary result is stored here exactly once.
  // findOutputClassification() is always called before saving, so the same
  // organism name is never duplicated.

  async findOutputClassification(
    name: string
  ): Promise<OutputClassification | null> {
    const row = await this.db.getFirstAsync<DbOutputClassificationRow>(
      `SELECT id, name, description, category, emoji, created_at
         FROM output_classifications WHERE name = ?`,
      [name]
    );
    return row ? mapOutputClassification(row) : null;
  }

  async saveOutputClassification(
    data: Omit<OutputClassification, "id" | "createdAt">
  ): Promise<OutputClassification> {
    await this.db.runAsync(
      `INSERT INTO output_classifications (name, description, category, emoji)
       VALUES (?, ?, ?, ?)`,
      [data.name, data.description, data.category, data.emoji]
    );
    return (await this.findOutputClassification(data.name)) as OutputClassification;
  }

  async getOutputClassifications(): Promise<OutputClassification[]> {
    const rows = await this.db.getAllAsync<DbOutputClassificationRow>(
      `SELECT id, name, description, category, emoji, created_at
         FROM output_classifications ORDER BY name`
    );
    return rows.map(mapOutputClassification);
  }

  // ── Discoveries ───────────────────────────────────────────────────────────

  async findDiscovery(combinationKey: string): Promise<Discovery | null> {
    const row = await this.db.getFirstAsync<DbDiscoveryRow>(
      `SELECT * FROM discoveries WHERE combination_key = ?`,
      [combinationKey]
    );
    return row ? mapDiscovery(row) : null;
  }

  async saveDiscovery(
    discovery: Omit<Discovery, "id" | "createdAt">
  ): Promise<Discovery> {
    await this.db.runAsync(
      `INSERT INTO discoveries
         (combination_key, biome_name, ingredients,
          input_classification_ids, output_classification_id)
       VALUES (?, ?, ?, ?, ?)`,
      [
        discovery.combinationKey,
        discovery.biomeName,
        discovery.ingredients,
        discovery.inputClassificationIds,
        discovery.outputClassificationId,
      ]
    );
    return (await this.findDiscovery(discovery.combinationKey)) as Discovery;
  }

  async getDiscoveries(): Promise<Discovery[]> {
    const rows = await this.db.getAllAsync<DbDiscoveryRow>(
      `SELECT * FROM discoveries ORDER BY created_at DESC`
    );
    return rows.map(mapDiscovery);
  }
}

// ── Raw DB row shapes (column_name style) ─────────────────────────────────────

interface DbOutputClassificationRow {
  id: number;
  name: string;
  description: string;
  category: string;
  emoji: string;
  created_at: string;
}

interface DbDiscoveryRow {
  id: number;
  combination_key: string;
  biome_name: string;
  ingredients: string;
  input_classification_ids: string;
  output_classification_id: number;
  created_at: string;
}

// ── Row mappers ───────────────────────────────────────────────────────────────

function mapOutputClassification(row: DbOutputClassificationRow): OutputClassification {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    emoji: row.emoji,
    createdAt: row.created_at,
  };
}

function mapDiscovery(row: DbDiscoveryRow): Discovery {
  return {
    id: row.id,
    combinationKey: row.combination_key,
    biomeName: row.biome_name,
    ingredients: row.ingredients,
    inputClassificationIds: row.input_classification_ids,
    outputClassificationId: row.output_classification_id,
    createdAt: row.created_at,
  };
}
