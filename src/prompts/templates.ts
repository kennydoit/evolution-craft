/**
 * templates.ts
 *
 * Template management system for evolution prompts.
 * Allows easy swapping between different prompt templates.
 */

import { basic6StageEvolutionTemplate } from "./basic_6_stage_evolution";

// ─── Type Definitions ─────────────────────────────────────────────────────

export type TemplateType = "basic_6_stage_evolution";

export interface TemplateVariables {
  stage_number: number;
  ingredient_list: string;
  biome_name: string;
  input_classifications?: string; // Optional: previously evolved organisms
}

// ─── Template Registry ────────────────────────────────────────────────────

const TEMPLATES: Record<TemplateType, string> = {
  basic_6_stage_evolution: basic6StageEvolutionTemplate,
};

// ─── Template Loader ─────────────────────────────────────────────────────

/**
 * Load a template by name
 */
export function loadTemplate(templateName: TemplateType): string {
  const template = TEMPLATES[templateName];
  if (!template) {
    throw new Error(
      `Template not found: ${templateName}. Available: ${Object.keys(TEMPLATES).join(", ")}`
    );
  }
  return template;
}

/**
 * Fill in template variables
 */
export function fillTemplate(
  template: string,
  variables: TemplateVariables
): string {
  let filled = template;

  // Replace all template variables
  filled = filled.replace(/\{stage_number\}/g, String(variables.stage_number));
  filled = filled.replace(
    /\{ingredient_list\}/g,
    variables.ingredient_list
  );
  filled = filled.replace(/\{biome_name\}/g, variables.biome_name);

  // Optional: include input classifications if provided
  if (variables.input_classifications) {
    filled = filled.replace(
      /\{input_classifications\}/g,
      variables.input_classifications
    );
  }

  return filled;
}

/**
 * Load and fill a template in one call
 */
export function getPrompt(
  templateName: TemplateType,
  variables: TemplateVariables
): string {
  const template = loadTemplate(templateName);
  return fillTemplate(template, variables);
}

/**
 * Get list of available templates
 */
export function listTemplates(): TemplateType[] {
  return Object.keys(TEMPLATES) as TemplateType[];
}
