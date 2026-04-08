/**
 * Test OpenAI API credentials and list available models
 * 
 * Run with: npm run test:openai
 */

import OpenAI from "openai";
import { OPENAI_API_KEY } from "../src/config/env";

async function main() {
  console.log("🔑  Testing OpenAI API credentials…\n");

  if (!OPENAI_API_KEY) {
    console.error("❌  OPENAI_API_KEY is not set!");
    console.error("    Add OPENAI_API_KEY=sk-... to .env file");
    process.exit(1);
  }

  console.log("✓  API Key found (first 20 chars):", OPENAI_API_KEY.substring(0, 20) + "...\n");

  const client = new OpenAI({ apiKey: OPENAI_API_KEY });

  try {
    // Test 1: List available models
    console.log("📋  Fetching available models…\n");
    const models = await client.models.list();
    
    const modelNames = models.data
      .map((m) => m.id)
      .filter((id) => id.includes("gpt")) // Show only GPT models
      .slice(0, 20); // Show first 20

    console.log("Available GPT models:");
    modelNames.forEach((name) => {
      console.log(`  • ${name}`);
    });

    // Test 2: Try a simple completion
    console.log("\n🧪  Testing API with simple completion…\n");
    
    const testModel = "gpt-4-mini"; // Try the one you're using
    
    console.log(`Attempting model: ${testModel}`);
    
    try {
      const response = await client.chat.completions.create({
        model: testModel,
        messages: [
          {
            role: "user",
            content: "Say 'Hello, Evolution Craft!' in one sentence.",
          },
        ],
        max_tokens: 50,
      });

      console.log("✅  Success!");
      console.log(`    Response: ${response.choices[0]?.message?.content}`);
    } catch (modelErr) {
      console.error(`❌  Model '${testModel}' failed:`);
      if (modelErr instanceof Error) {
        console.error(`    ${modelErr.message}`);
      }

      // Try fallback model
      console.log("\n🔄  Trying fallback model: gpt-3.5-turbo…\n");
      try {
        const fallbackResponse = await client.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "user",
              content: "Say 'Hello, Evolution Craft!' in one sentence.",
            },
          ],
          max_tokens: 50,
        });

        console.log("✅  Fallback success!");
        console.log(
          `    Response: ${fallbackResponse.choices[0]?.message?.content}`
        );
        console.log(
          "\n💡  Recommendation: Update openaiClient.ts to use 'gpt-3.5-turbo'"
        );
      } catch (fallbackErr) {
        console.error("❌  Fallback also failed");
        if (fallbackErr instanceof Error) {
          console.error(`    ${fallbackErr.message}`);
        }
      }
    }
  } catch (err) {
    console.error("❌  API Error:");
    if (err instanceof Error) {
      console.error(`    ${err.message}`);
    }
    process.exit(1);
  }

  console.log("\n✅  Test complete!\n");
}

main();
