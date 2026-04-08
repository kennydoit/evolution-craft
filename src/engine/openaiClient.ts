import OpenAI from "openai";
import { Biome, Ingredient, OutputClassification, EvolutionResponse } from "../types";
import { OPENAI_API_KEY } from "../config/env";
import { getPrompt, TemplateType } from "../prompts/templates";

let _client: OpenAI | null = null;

// ─── Configuration ────────────────────────────────────────────────────────────

/**
 * Which prompt template to use for evolution.
 * Change this to swap between different prompt styles.
 */
const ACTIVE_TEMPLATE: TemplateType = "basic_6_stage_evolution";

function getClient(): OpenAI {
  if (!_client) {
    const apiKey = OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "OPENAI_API_KEY is not set. " +
          "Add OPENAI_API_KEY=sk-... to your .env file."
      );
    }
    _client = new OpenAI({ apiKey });
  }
  return _client;
}

// ─── System Prompt ────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are the evolutionary engine for a mobile game called Evolution Craft.

The player selects a biome, a mix of biological, environmental, and evolutionary ingredients, and optionally previously-discovered organisms (Input Classifications) to further evolve. Then they click Evolve.
Your job is to imagine what organism, entity, or phenomenon might arise from that specific combination and return structured JSON.

Rules:
- Be creative and scientifically inspired, but allow for fantasy and wonder.
- The result should feel like a natural (or fantastical) consequence of the inputs in that biome.
- When Input Classifications (previously evolved organisms) are provided, the result should feel like a further progression or fusion of those organisms influenced by the new ingredients.
- Vary the results — don't always produce mammals or plants.
- The resultCategory should be a concise type label (e.g. "Microorganism", "Plant", "Insect", "Fungi", "Fish", "Reptile", "Bird", "Mammal", "Mineral Entity", "Energy Being", "Ancient Organism", etc.).
- The emoji should be a single emoji that best represents the result.
- The resultDescription should be 2-3 sentences, evocative and flavour-text style.
- Keep resultName to 1-4 words, title-cased.

Always respond with ONLY valid JSON matching this exact shape, no markdown, no extra text:
{
  "resultName": "string",
  "resultDescription": "string",
  "resultCategory": "string",
  "emoji": "string"
}`;

// ─── User Prompt Builder ──────────────────────────────────────────────────────

function calculateEvolutionStage(ingredientCount: number): number {
  // Map ingredient count to evolution stage (1-6)
  if (ingredientCount <= 0) return 1;
  if (ingredientCount === 1) return 1;
  if (ingredientCount === 2) return 2;
  if (ingredientCount === 3) return 3;
  if (ingredientCount === 4) return 4;
  if (ingredientCount === 5) return 5;
  return 6; // 6+ ingredients = stage 6
}

function buildUserPrompt(
  biome: Biome,
  ingredients: Ingredient[],
  inputClassifications: OutputClassification[] = []
): string {
  const stageNumber = calculateEvolutionStage(ingredients.length);
  const ingredientList = ingredients.map((ing) => ing.name).join(", ") || "(none)";
  
  let prompt = getPrompt(ACTIVE_TEMPLATE, {
    stage_number: stageNumber,
    ingredient_list: ingredientList,
    biome_name: biome.name,
  });

  // Add input classifications context if present
  if (inputClassifications.length > 0) {
    const evolvedContext = inputClassifications
      .map((oc) => `${oc.emoji} ${oc.name} (${oc.category}): ${oc.description}`)
      .join("\n  ");
    prompt += `\n\nPreviously evolved organisms to build upon:\n  ${evolvedContext}`;
  }

  return prompt;
}

// ─── Main Call ────────────────────────────────────────────────────────────────

export async function callEvolutionAI(
  biome: Biome,
  ingredients: Ingredient[],
  inputClassifications: OutputClassification[] = []
): Promise<EvolutionResponse> {
  const client = getClient();

  const response = await client.chat.completions.create({
    model: "gpt-3.5-turbo",
    temperature: 0.9,
    max_tokens: 300,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildUserPrompt(biome, ingredients, inputClassifications) },
    ],
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) {
    throw new Error("OpenAI returned an empty response.");
  }

  let parsed: EvolutionResponse;
  try {
    parsed = JSON.parse(raw) as EvolutionResponse;
  } catch {
    throw new Error(`Failed to parse OpenAI JSON response: ${raw}`);
  }

  // Basic validation
  const required: (keyof EvolutionResponse)[] = [
    "resultName",
    "resultDescription",
    "resultCategory",
    "emoji",
  ];
  for (const key of required) {
    if (!parsed[key]) {
      throw new Error(`OpenAI response missing field: ${key}. Raw: ${raw}`);
    }
  }

  return parsed;
}

// Environment variables should be set before app initialization (e.g., in .env file)
console.log("OpenAI client will be initialized on first use.");

