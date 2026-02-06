'use server';

import { explainImageWithTextFlow } from '../flows/explain-image-with-text-flow';
import type {
  ExplainImageInput,
  ExplainImageOutput,
} from '@/lib/types';

export async function explainImageWithText(
  input: ExplainImageInput
): Promise<ExplainImageOutput> {
  try {
    const result = await explainImageWithTextFlow(input);
    return result;
  } catch (error: any) {
    console.error("explainImageWithText Action Error:", error.message);
    return {
      explanation: `Analysis Failure: ${error.message || "The vision model could not process this image. Please ensure your API key has access to vision models like Gemini 1.5 or GPT-4o."}`
    };
  }
}