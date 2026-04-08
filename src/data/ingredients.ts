import { Ingredient } from "../types";

export const INGREDIENTS: Ingredient[] = [
  // ── Biological ──────────────────────────────────────────────────────────────
  {
    id: 1,
    name: "Amino Acids",
    category: "Biological",
    description:
      "The building blocks of proteins, essential for catalytic and structural life processes.",
  },
  {
    id: 2,
    name: "Lipids",
    category: "Biological",
    description:
      "Fatty molecules that form cell membranes, store energy, and act as chemical messengers.",
  },
  {
    id: 3,
    name: "Nucleotides",
    category: "Biological",
    description:
      "Monomers of DNA and RNA, encoding hereditary information and driving cellular energy transfer.",
  },
  {
    id: 4,
    name: "Water",
    category: "Biological",
    description:
      "The universal solvent and medium for biochemical reactions, indispensable for life.",
  },
  {
    id: 12,
    name: "Minerals",
    category: "Biological",
    description:
      "Inorganic compounds like iron, zinc, and magnesium essential for enzyme function and structural support.",
  },
  {
    id: 13,
    name: "Salts",
    category: "Biological",
    description:
      "Ionic compounds that regulate osmotic balance, nerve transmission, and muscle contraction.",
  },
  {
    id: 14,
    name: "Sugars",
    category: "Biological",
    description:
      "Simple and complex carbohydrates that serve as primary energy sources and structural building blocks.",
  },

  // ── Environmental ────────────────────────────────────────────────────────────
  {
    id: 5,
    name: "Heat",
    category: "Environmental",
    description:
      "Thermal energy that drives chemical reactions and shapes the metabolic demands of organisms.",
  },
  {
    id: 6,
    name: "Light",
    category: "Environmental",
    description:
      "Electromagnetic energy enabling photosynthesis, vision, circadian rhythms, and signaling.",
  },
  {
    id: 7,
    name: "Oxygen",
    category: "Environmental",
    description:
      "A reactive gas that enables aerobic metabolism and shapes the oxidative chemistry of life.",
  },
  {
    id: 15,
    name: "Pressure",
    category: "Environmental",
    description:
      "Mechanical force from gravity, fluids, or tectonic activity that shapes body plans and habitat tolerance.",
  },
  {
    id: 16,
    name: "Cold",
    category: "Environmental",
    description:
      "Low temperatures that slow metabolism, crystallize fats, and select for cold-adapted biochemistry.",
  },
  {
    id: 17,
    name: "Acidity",
    category: "Environmental",
    description:
      "Low pH conditions that denature proteins, dissolve shells, and enable acid-loving extremophile metabolism.",
  },

  // ── Evolutionary ─────────────────────────────────────────────────────────────
  {
    id: 8,
    name: "Mutation",
    category: "Evolutionary",
    description:
      "Random changes in the genetic code that introduce variation — the raw material of evolution.",
  },
  {
    id: 9,
    name: "Nutrients",
    category: "Evolutionary",
    description:
      "Available minerals and organic compounds that determine which metabolic strategies succeed.",
  },
  {
    id: 10,
    name: "Predation Pressure",
    category: "Evolutionary",
    description:
      "The selective force exerted by predators that drives defence, speed, camouflage, and toxicity.",
  },
  {
    id: 11,
    name: "Genetic Drift",
    category: "Evolutionary",
    description:
      "Random fluctuations in allele frequency within small populations, independent of selection.",
  },
];
