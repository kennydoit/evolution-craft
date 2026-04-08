/**
 * Biome visual themes — background color, accent, and ambient emoji
 * used across the game screen to give each biome a distinct feel.
 */

export interface BiomeTheme {
  background: string;   // dark base fill for the biome panel
  surface: string;      // slightly lighter card/chip surface
  accent: string;       // highlight colour for borders and active elements
  text: string;         // primary text colour
  ambient: string;      // large decorative emoji rendered in the background
}

const THEMES: Record<string, BiomeTheme> = {
  Forest: {
    background: "#0d2b0d",
    surface: "#1a3a1a",
    accent: "#4caf50",
    text: "#a5d6a7",
    ambient: "🌲",
  },
  Tundra: {
    background: "#0d1f2d",
    surface: "#152636",
    accent: "#7ec8e3",
    text: "#b0d9ec",
    ambient: "❄️",
  },
  Swamp: {
    background: "#1a2b0d",
    surface: "#243d12",
    accent: "#8bc34a",
    text: "#c5e1a5",
    ambient: "🌿",
  },
  Mountains: {
    background: "#1a1f2e",
    surface: "#252b3d",
    accent: "#90a4ae",
    text: "#cfd8dc",
    ambient: "⛰️",
  },
  Volcanic: {
    background: "#2b0d00",
    surface: "#3d1200",
    accent: "#ff5722",
    text: "#ffccbc",
    ambient: "🌋",
  },
  "Ocean Floor": {
    background: "#000d1a",
    surface: "#001226",
    accent: "#0288d1",
    text: "#b3e5fc",
    ambient: "🌊",
  },
  River: {
    background: "#0d1f2b",
    surface: "#12293a",
    accent: "#29b6f6",
    text: "#b3e5fc",
    ambient: "🏞️",
  },
  Desert: {
    background: "#2b1a00",
    surface: "#3d2600",
    accent: "#ffa000",
    text: "#ffe082",
    ambient: "🏜️",
  },
};

const FALLBACK: BiomeTheme = {
  background: "#1a1a2e",
  surface: "#252540",
  accent: "#7c4dff",
  text: "#e0e0e0",
  ambient: "🌍",
};

export function getBiomeTheme(biomeName: string): BiomeTheme {
  return THEMES[biomeName] ?? FALLBACK;
}
