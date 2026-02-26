export function buildFlutterArchitecturePrompt(jsonReport: string): string {
  return `Based on the following structured Flutter architecture analysis:

${jsonReport}

Generate:
1. Clear explanation of risks
2. Refactor roadmap
3. Suggested folder restructuring
4. Migration strategy

Return structured JSON ONLY with the following schema:
{
  "risks_explanation": "string",
  "refactor_roadmap": ["string"],
  "suggested_folder_restructuring": "string",
  "migration_strategy": "string"
}
Do not include markdown backticks or any other text outside the JSON.`;
}

export function buildGenericArchitecturePrompt(jsonReport: string): string {
  return `Based on the following high-level project structure data:

${jsonReport}

Generate a short, standardized architecture review. Assume general software engineering best practices for the detected language/framework.

Generate:
1. Clear explanation of risks based on the structure (e.g. monolithic root folder vs layered)
2. Refactor roadmap
3. Suggested folder restructuring
4. Migration strategy

Return structured JSON ONLY with the following schema:
{
  "risks_explanation": "string",
  "refactor_roadmap": ["string"],
  "suggested_folder_restructuring": "string",
  "migration_strategy": "string"
}
Do not include markdown backticks or any other text outside the JSON.`;
}
