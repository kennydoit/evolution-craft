# Evolution Prompt Templates

This folder contains reusable prompt templates for the evolution engine. Templates define the rules, complexity levels, and art direction for creature generation.

## Quick Start

To use a different template, edit `src/engine/openaiClient.ts` and change the `ACTIVE_TEMPLATE` variable:

```typescript
const ACTIVE_TEMPLATE: TemplateType = "basic_6_stage_evolution";
// Change to:
const ACTIVE_TEMPLATE: TemplateType = "your_new_template";
```

## Available Templates

### `basic_6_stage_evolution`
A six-stage evolutionary progression system that adjusts complexity based on ingredient count.

- **Stages**: 1-6 (pre-cellular → fully evolved creatures)
- **Complexity mapping**: 1-2 ingredients → Stage 1-2, 3-4 → Stage 3-4, 5+ → Stage 5-6
- **Features**:
  - Clear evolution rules for each stage
  - Biome-aware coloring and adaptations
  - Mobile-friendly art direction
  - Minimal, stylized aesthetic

---

## Adding a New Template

### Step 1: Create Template File

Create a new file in this folder (e.g., `my_template.ts`):

```typescript
/**
 * my_template.ts
 * Description of your template
 */

export const myTemplatePrompt = `Your prompt text with variables:

Evolution Stage: {stage_number}
Ingredients: {ingredient_list}
Biome: {biome_name}

... rest of your prompt ...`;
```

### Step 2: Register Template

Edit `templates.ts` and add your template to the registry:

```typescript
import { myTemplatePrompt } from "./my_template";

const TEMPLATES: Record<TemplateType, string> = {
  basic_6_stage_evolution: basic6StageEvolutionTemplate,
  my_template: myTemplatePrompt,  // ← Add this
};
```

Also update the `TemplateType`:

```typescript
export type TemplateType = "basic_6_stage_evolution" | "my_template";
```

### Step 3: Activate Template

In `src/engine/openaiClient.ts`, update `ACTIVE_TEMPLATE`:

```typescript
const ACTIVE_TEMPLATE: TemplateType = "my_template";
```

---

## Template Variables

The template system automatically fills these variables:

| Variable | Type | Example |
|----------|------|---------|
| `{stage_number}` | number (1-6) | `3` |
| `{ingredient_list}` | string | `"Water, Heat, Oxygen"` |
| `{biome_name}` | string | `"Deep Ocean"` |
| `{input_classifications}` | string (optional) | `"Bioluminescent Fern, Thermal Worm"` |

---

## Template Design Tips

✓ **Do:**
- Keep descriptions clear and actionable
- Define stage/complexity rules explicitly
- Include art direction for consistency
- Use natural language that GPT understands
- Reference biome in flavor, not forced mechanics

✗ **Avoid:**
- Overly complex or vague rules
- Contradicting rule sets
- Asking for multiple creatures (always one per evolution)
- Assuming anything about player intent
- Hardcoding specific creatures

---

## Template Performance

Shorter templates (~300-400 tokens) run faster and are cheaper. Test and iterate:

```bash
# After updating a template, restart Expo:
npm run exp:start
```

Then test evolution in the app and observe:
- Response creativity and variety
- Stage/complexity adherence
- Biome flavor integration
- API cost (in CloudFlare logs)

---

## Future Template Ideas

- **"Narrative Evolution"** — Story-driven creature generation with lore
- **"Painter's Canvas"** — Art-focused with specific visual styles (pixel art, watercolor, etc.)
- **"Realistic Biology"** — Hard-sci biology-focused creatures
- **"Elemental Focus"** — Emphasize specific element/ingredient dominance
- **"Fast Mode"** — Minimal rules for speed (cheaper API calls)
