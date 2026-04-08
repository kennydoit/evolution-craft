/**
 * Environment configuration
 * Reads OPENAI_API_KEY from:
 * 1. app.json extra section via Expo Constants (native)
 * 2. process.env.OPENAI_API_KEY (web via babel-plugin-dotenv)
 */

import Constants from "expo-constants";

let apiKey = "";

// Try Constants first (native/Expo Go)
try {
  apiKey = Constants.expoConfig?.extra?.OPENAI_API_KEY || "";
} catch {
  // Constants may not work in web, that's ok we'll try process.env
}

// Fall back to process.env (web)
if (!apiKey && typeof process !== "undefined" && process.env) {
  apiKey = process.env.OPENAI_API_KEY || "";
}

export const OPENAI_API_KEY = typeof apiKey === "string" ? apiKey : "";

if (!OPENAI_API_KEY) {
  console.error(
    "❌  OPENAI_API_KEY is not configured. " +
      "Add it to app.json under 'extra' section or .env file."
  );
}
