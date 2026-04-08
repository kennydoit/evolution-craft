import { DbAdapter } from "../database/adapter";
import { buildCombinationKey, describeCombination } from "./combinationKey";
import { callEvolutionAI } from "./openaiClient";
import {
  EvolveInput,
  EvolveResult,
  Discovery,
  OutputClassification,
} from "../types";

/**
 * EvolutionEngine
 *
 * Orchestrates a full evolution cycle:
 *
 *  1. Build a deterministic combination key for biome + raw ingredients +
 *     any previously-evolved organisms used as Input Classifications.
 *  2. Check the discoveries table (cache).  On a hit, return immediately —
 *     the matched OutputClassification is looked up and returned with it.
 *  3. On a cache miss, call OpenAI GPT-4o.
 *  4. Check whether an OutputClassification with that name already exists.
 *     If it does, reuse it.  If not, create it (written once, never again).
 *  5. Save the new Discovery record referencing the OutputClassification.
 *
 * The engine is platform-agnostic: pass a NodeDbAdapter for CLI scripts
 * or an ExpoDbAdapter for the React Native app.
 */
export class EvolutionEngine {
  private db: DbAdapter;

  constructor(db: DbAdapter) {
    this.db = db;
  }

  async evolve(input: EvolveInput): Promise<EvolveResult> {
    const {
      biome,
      selectedIngredients,
      inputClassifications = [],
    } = input;

    if (selectedIngredients.length === 0 && inputClassifications.length === 0) {
      throw new Error(
        "Select at least one ingredient or evolved organism before evolving."
      );
    }

    // 1. Build combination key (includes input classifications)
    const combinationKey = buildCombinationKey(
      biome,
      selectedIngredients,
      inputClassifications
    );

    // 2. Cache lookup
    const cached = await this.db.findDiscovery(combinationKey);
    if (cached) {
      const outputClassification = await this.db.findOutputClassification(
        // look up by id — we need to fetch from the table
        await this.getOutputClassificationNameById(cached.outputClassificationId)
      );
      return {
        discovery: cached,
        outputClassification: outputClassification!,
        fromCache: true,
      };
    }

    // 3. Call OpenAI
    const aiResult = await callEvolutionAI(
      biome,
      selectedIngredients,
      inputClassifications
    );

    // 4. Find or create the OutputClassification (written exactly once per unique name)
    let outputClassification = await this.db.findOutputClassification(
      aiResult.resultName
    );

    if (!outputClassification) {
      outputClassification = await this.db.saveOutputClassification({
        name: aiResult.resultName,
        description: aiResult.resultDescription,
        category: aiResult.resultCategory,
        emoji: aiResult.emoji,
      });
    }

    // 5. Save the Discovery (cache the combination → output mapping)
    const discovery = await this.db.saveDiscovery({
      combinationKey,
      biomeName: biome.name,
      ingredients: JSON.stringify(selectedIngredients.map((i) => i.name)),
      inputClassificationIds: JSON.stringify(
        inputClassifications.map((oc) => oc.id)
      ),
      outputClassificationId: outputClassification.id,
    });

    return {
      discovery: { ...discovery, isNew: true },
      outputClassification,
      fromCache: false,
    };
  }

  /** Retrieve all past discoveries, most recent first. */
  async getDiscoveries(): Promise<Discovery[]> {
    return this.db.getDiscoveries();
  }

  /**
   * Retrieve all unique OutputClassifications ever produced.
   * These are the organisms available as Input Classifications for further evolution.
   */
  async getOutputClassifications(): Promise<OutputClassification[]> {
    return this.db.getOutputClassifications();
  }

  // ── Internal helpers ──────────────────────────────────────────────────────

  private async getOutputClassificationNameById(id: number): Promise<string> {
    const all = await this.db.getOutputClassifications();
    const match = all.find((oc) => oc.id === id);
    if (!match) throw new Error(`OutputClassification id=${id} not found.`);
    return match.name;
  }
}
