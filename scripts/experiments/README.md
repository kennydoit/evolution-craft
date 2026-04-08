# Experiments — Evolutionary Engine Testing

This folder contains scripts to test and analyze the generative engine at scale.

## Quick Start

### Step 1: Generate Combinations

Generate all ingredient combinations across all biomes:

```bash
npm run exp:generate
```

This creates `evolution-experiments.sqlite` with an empty `evolutionary_combinations` table populated with all possible ingredient combinations.

**Output:**
- `evolution-experiments.sqlite` — SQLite database with combinations

### Step 2: Populate with OpenAI Results

Call the OpenAI API to generate evolutionary outputs for each combination:

```bash
npm run exp:populate
```

This iterates through unpopulated combinations and calls GPT-4o to generate:
- Output name
- Description
- Category
- Emoji

**Options:**

```bash
# Process 10 at a time, 5 second delay between chunks
CHUNK_SIZE=10 DELAY_MS=5000 npm run exp:populate

# Resume last run (automatically skips already-populated rows)
npm run exp:populate
```

## Database Schema

### `evolutionary_combinations` table

| Column | Type | Notes |
|--------|------|-------|
| `id` | INTEGER | Primary key |
| `biome_name` | TEXT | One of the 8 biomes |
| `biological_ingredients` | TEXT | JSON array of ingredient names |
| `environmental_ingredients` | TEXT | JSON array of ingredient names |
| `evolutionary_ingredients` | TEXT | JSON array of ingredient names |
| `output_classification_name` | TEXT | Generated result name (NULL before population) |
| `output_description` | TEXT | Generated description |
| `output_category` | TEXT | Generated category |
| `output_emoji` | TEXT | Generated emoji |
| `openai_cost_usd` | REAL | Cost per call (reserved for future) |
| `created_at` | TEXT | Timestamp |
| `updated_at` | TEXT | Timestamp |

## Workflow

1. **Generate** — Creates all combinations (takes ~1 second)
2. **Populate** — Calls OpenAI for each unpopulated row (takes time, costs $)
3. **Analyze** — Open `evolution-experiments.sqlite` in your SQLite viewer to analyze results

## Cost Estimation

- Each OpenAI call ~$0.0002 with GPT-4o-mini
- 10-15 seconds per API call (with chunking delays)
- ~6000 combinations = ~$1.20 total

## Resuming Interrupted Runs

The populate script automatically skips rows where `output_classification_name IS NOT NULL`, so you can safely interrupt and re-run:

```bash
# Stop with Ctrl+C, then resume
npm run exp:populate
```

## Exporting Results

To export as CSV for analysis:

```bash
sqlite3 evolution-experiments.sqlite
.mode csv
.output results.csv
SELECT * FROM evolutionary_combinations WHERE output_classification_name IS NOT NULL;
.quit
```

Or use any SQLite viewer (e.g., DB Browser for SQLite, VS Code extension).
