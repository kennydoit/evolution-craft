import { Biome, Ingredient, Discovery, OutputClassification } from "../types";

/**
 * Platform-agnostic database interface.
 * Implemented by NodeDbAdapter (sql.js) for CLI scripts
 * and ExpoDbAdapter (expo-sqlite) for the React Native app.
 *
 * IMPORTANT: initialize() must be called exactly once per adapter instance.
 * All implementations guard against double-initialization internally.
 */
export interface DbAdapter {
  /** Run schema migrations / create tables.  Safe to call multiple times — idempotent. */
  initialize(): void | Promise<void>;

  // ── Biomes ────────────────────────────────────────────────────────────────

  upsertBiome(biome: Omit<Biome, "id">): void | Promise<void>;
  getBiomes(): Biome[] | Promise<Biome[]>;
  getBiomeByName(name: string): Biome | null | Promise<Biome | null>;

  // ── Ingredients ───────────────────────────────────────────────────────────

  upsertIngredient(ingredient: Omit<Ingredient, "id">): void | Promise<void>;
  getIngredients(): Ingredient[] | Promise<Ingredient[]>;
  getIngredientsByCategory(category: string): Ingredient[] | Promise<Ingredient[]>;

  // ── Output Classifications ─────────────────────────────────────────────────
  //
  // An OutputClassification is the deduplicated result of an evolution.
  // findOutputClassification checks before any write so that the same
  // organism name is never stored twice.

  findOutputClassification(
    name: string
  ): OutputClassification | null | Promise<OutputClassification | null>;

  saveOutputClassification(
    data: Omit<OutputClassification, "id" | "createdAt">
  ): OutputClassification | Promise<OutputClassification>;

  getOutputClassifications(): OutputClassification[] | Promise<OutputClassification[]>;

  // ── Discoveries ───────────────────────────────────────────────────────────
  //
  // A Discovery caches one unique (biome × inputs) → OutputClassification
  // mapping.  The engine checks this table first; OpenAI is never called for
  // a combination that has already been resolved.

  findDiscovery(
    combinationKey: string
  ): Discovery | null | Promise<Discovery | null>;

  saveDiscovery(
    discovery: Omit<Discovery, "id" | "createdAt">
  ): Discovery | Promise<Discovery>;

  getDiscoveries(): Discovery[] | Promise<Discovery[]>;
}
