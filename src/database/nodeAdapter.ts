/**
 * NodeDbAdapter
 * Uses sql.js (pure WebAssembly SQLite) for cross-platform CLI scripts.
 * No C++ build tools required.
 *
 * Used only in CLI / test scripts — NOT bundled into the Expo app.
 */

import initSqlJs, { Database, SqlJsStatic } from "sql.js";
import fs from "fs";
import path from "path";
import { DbAdapter } from "./adapter";
import { ALL_DDL } from "./schema";
import { Biome, Ingredient, Discovery, OutputClassification } from "../types";

const DB_PATH = path.resolve(__dirname, "../../evolution-craft.sqlite");

// ── Singleton bootstrap ───────────────────────────────────────────────────────
//
// The database is initialised exactly once per process.
// Subsequent calls to initNodeDb() return the same adapter instance.

let _SQL: SqlJsStatic | null = null;
let _instance: NodeDbAdapter | null = null;

export async function initNodeDb(dbPath?: string): Promise<NodeDbAdapter> {
  if (_instance) return _instance;          // ← singleton: already created

  if (!_SQL) {
    _SQL = await initSqlJs();
  }

  _instance = new NodeDbAdapter(_SQL, dbPath ?? DB_PATH);
  _instance.initialize();                   // idempotent; creates tables once
  return _instance;
}

/** Tear down the singleton (used in tests that need a fresh DB). */
export function resetNodeDb(): void {
  _instance?.close();
  _instance = null;
}

// ── Adapter ──────────────────────────────────────────────────────────────────

export class NodeDbAdapter implements DbAdapter {
  private db: Database;
  private dbPath: string;
  private _initialized = false;             // guard: prevent re-running DDL

  constructor(SQL: SqlJsStatic, dbPath: string = DB_PATH) {
    this.dbPath = dbPath;
    if (fs.existsSync(dbPath)) {
      const fileBuffer = fs.readFileSync(dbPath);
      this.db = new SQL.Database(fileBuffer);
    } else {
      this.db = new SQL.Database();
    }
    this.db.run("PRAGMA journal_mode = WAL;");
    this.db.run("PRAGMA foreign_keys = ON;");
  }

  /** Persist the in-memory database to disk. */
  private persist(): void {
    const data = this.db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(this.dbPath, buffer);
  }

  // ── Schema ────────────────────────────────────────────────────────────────

  /**
   * Creates all tables using CREATE TABLE IF NOT EXISTS.
   * Safe to call multiple times — the _initialized guard ensures the DDL
   * block only executes once per adapter instance.
   */
  initialize(): void {
    if (this._initialized) return;
    for (const ddl of ALL_DDL) {
      this.db.run(ddl);
    }
    this.persist();
    this._initialized = true;
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  private runWithPersist(sql: string, params: Record<string, unknown>): void {
    this.db.run(sql, params as Record<string, string | number | null | Uint8Array>);
    this.persist();
  }

  private queryAll<T>(sql: string, params?: (string | number | null)[]): T[] {
    const stmt = this.db.prepare(sql);
    if (params) stmt.bind(params);
    const results: T[] = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject() as unknown as T);
    }
    stmt.free();
    return results;
  }

  private queryOne<T>(
    sql: string,
    params?: (string | number | null)[]
  ): T | null {
    const rows = this.queryAll<T>(sql, params);
    return rows[0] ?? null;
  }

  // ── Biomes ────────────────────────────────────────────────────────────────

  upsertBiome(biome: Omit<Biome, "id">): void {
    this.runWithPersist(
      `INSERT INTO biomes (name, description)
       VALUES (:name, :description)
       ON CONFLICT(name) DO UPDATE SET description = excluded.description`,
      { ":name": biome.name, ":description": biome.description }
    );
  }

  getBiomes(): Biome[] {
    return this.queryAll<Biome>(
      `SELECT id, name, description FROM biomes ORDER BY name`
    );
  }

  getBiomeByName(name: string): Biome | null {
    return this.queryOne<Biome>(
      `SELECT id, name, description FROM biomes WHERE name = ?`,
      [name]
    );
  }

  // ── Ingredients ───────────────────────────────────────────────────────────

  upsertIngredient(ingredient: Omit<Ingredient, "id">): void {
    this.runWithPersist(
      `INSERT INTO ingredients (name, category, description)
       VALUES (:name, :category, :description)
       ON CONFLICT(name) DO UPDATE SET
         category    = excluded.category,
         description = excluded.description`,
      {
        ":name": ingredient.name,
        ":category": ingredient.category,
        ":description": ingredient.description,
      }
    );
  }

  getIngredients(): Ingredient[] {
    return this.queryAll<Ingredient>(
      `SELECT id, name, category, description FROM ingredients ORDER BY category, name`
    );
  }

  getIngredientsByCategory(category: string): Ingredient[] {
    return this.queryAll<Ingredient>(
      `SELECT id, name, category, description FROM ingredients WHERE category = ? ORDER BY name`,
      [category]
    );
  }

  // ── Output Classifications ─────────────────────────────────────────────────
  //
  // Each unique evolutionary result is stored here exactly once.
  // The engine always calls findOutputClassification() before saving so the
  // same organism name is never duplicated.

  findOutputClassification(name: string): OutputClassification | null {
    const row = this.queryOne<Record<string, unknown>>(
      `SELECT id, name, description, category, emoji, created_at
         FROM output_classifications WHERE name = ?`,
      [name]
    );
    return row ? this.mapOutputClassification(row) : null;
  }

  saveOutputClassification(
    data: Omit<OutputClassification, "id" | "createdAt">
  ): OutputClassification {
    this.runWithPersist(
      `INSERT INTO output_classifications (name, description, category, emoji)
       VALUES (:name, :description, :category, :emoji)`,
      {
        ":name": data.name,
        ":description": data.description,
        ":category": data.category,
        ":emoji": data.emoji,
      }
    );
    return this.findOutputClassification(data.name) as OutputClassification;
  }

  getOutputClassifications(): OutputClassification[] {
    return this.queryAll<Record<string, unknown>>(
      `SELECT id, name, description, category, emoji, created_at
         FROM output_classifications ORDER BY name`
    ).map((r) => this.mapOutputClassification(r));
  }

  // ── Discoveries ───────────────────────────────────────────────────────────

  findDiscovery(combinationKey: string): Discovery | null {
    const row = this.queryOne<Record<string, unknown>>(
      `SELECT * FROM discoveries WHERE combination_key = ?`,
      [combinationKey]
    );
    return row ? this.mapDiscovery(row) : null;
  }

  saveDiscovery(discovery: Omit<Discovery, "id" | "createdAt">): Discovery {
    this.runWithPersist(
      `INSERT INTO discoveries
         (combination_key, biome_name, ingredients,
          input_classification_ids, output_classification_id)
       VALUES
         (:combinationKey, :biomeName, :ingredients,
          :inputClassificationIds, :outputClassificationId)`,
      {
        ":combinationKey": discovery.combinationKey,
        ":biomeName": discovery.biomeName,
        ":ingredients": discovery.ingredients,
        ":inputClassificationIds": discovery.inputClassificationIds,
        ":outputClassificationId": discovery.outputClassificationId,
      }
    );
    return this.findDiscovery(discovery.combinationKey) as Discovery;
  }

  getDiscoveries(): Discovery[] {
    return this.queryAll<Record<string, unknown>>(
      `SELECT * FROM discoveries ORDER BY created_at DESC`
    ).map((r) => this.mapDiscovery(r));
  }

  // ── Row mappers ───────────────────────────────────────────────────────────

  private mapOutputClassification(row: Record<string, unknown>): OutputClassification {
    return {
      id: row["id"] as number,
      name: row["name"] as string,
      description: row["description"] as string,
      category: row["category"] as string,
      emoji: row["emoji"] as string,
      createdAt: row["created_at"] as string,
    };
  }

  private mapDiscovery(row: Record<string, unknown>): Discovery {
    return {
      id: row["id"] as number,
      combinationKey: row["combination_key"] as string,
      biomeName: row["biome_name"] as string,
      ingredients: row["ingredients"] as string,
      inputClassificationIds: row["input_classification_ids"] as string,
      outputClassificationId: row["output_classification_id"] as number,
      createdAt: row["created_at"] as string,
    };
  }

  /** Flush and close. */
  close(): void {
    this.persist();
    this.db.close();
  }
}
