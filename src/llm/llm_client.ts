import OpenAI from 'openai';

// Initialize openAI with fallback for CI environment
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'dummy_key_for_tests'
});

export interface LLMReviewResult {
  risks_explanation: string;
  refactor_roadmap: string[];
  suggested_folder_restructuring: string;
  migration_strategy: string;
}

export async function generateArchitectureReview(prompt: string): Promise<LLMReviewResult | null> {
  if (!process.env.OPENAI_API_KEY) {
    console.warn('⚠️ OPENAI_API_KEY is not set. Skipping LLM review generation.');
    return null;
  }

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o', // Or gpt-4-turbo
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.2
    });

    const content = response.choices[0]?.message?.content;
    if (!content) return null;

    return JSON.parse(content) as LLMReviewResult;
  } catch (error) {
    console.error('Error calling LLM:', error);
    return null;
  }
}
