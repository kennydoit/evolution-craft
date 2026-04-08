/**
 * basic_6_stage_evolution.ts
 *
 * A six-stage evolution prompt template that guides creature generation
 * based on the number of ingredients and complexity rules.
 *
 * Template variables:
 * - {stage_number}: Current evolution stage (1-6)
 * - {ingredient_list}: Comma-separated list of selected ingredients
 * - {biome_name}: Name of the selected biome
 */

export const basic6StageEvolutionTemplate = `Generate a lifeform based on the following parameters.

Evolution Stage: {stage_number}
Ingredients: {ingredient_list}
Biome: {biome_name}

Evolution Rules:
- Stage 1: Pre-cellular forms. Simple chemical structures, vesicles, membranes, proto-cells. No organs or limbs.
- Stage 2: Single-cell organisms. Basic shapes, flagella, cilia, simple internal structures.
- Stage 3: Simple multicellular organisms. Soft clusters, tubes, colonies, minimal symmetry.
- Stage 4: Primitive organisms. Early tissues, simple appendages, basic sensory spots.
- Stage 5: Developing creatures. Clear body plans, simple limbs, early organs, basic mobility.
- Stage 6: Fully evolved creatures. Complex anatomy, biome-specific adaptations, recognizable creature silhouettes.

Ingredient Complexity Rules:
- 1–2 ingredients → Stage 1–2 visual simplicity.
- 3–4 ingredients → Stage 3–4 moderate complexity.
- 5+ ingredients → Stage 5–6 advanced complexity.
Do NOT exceed the evolution stage or ingredient complexity.

Biome Influence:
Reflect the biome subtly through color palette, textures, and environmental adaptations, but keep the creature the focus.

Art Direction:
- Mobile-friendly
- Simple shapes and clean silhouettes
- Stylized, minimal detail
- High contrast, readable at small sizes
- Avoid realism
- Avoid overly complex animals unless Stage 6

Output:
A single stylized illustration of the lifeform that matches the evolution stage, ingredients, and biome without jumping ahead in complexity.`;
