'use server';
/**
 * @fileOverview Image analysis using OpenRouter vision models.
 */

import { ai } from '@/ai/genkit';
import {
  ExplainImageInputSchema,
  type ExplainImageInput,
  ExplainImageOutputSchema,
  type ExplainImageOutput,
} from '@/lib/types';
import { explainImageOpenRouter } from '../lib/ai-provider';

export const explainImageWithTextFlow = ai.defineFlow(
  {
    name: 'explainImageWithTextFlow',
    inputSchema: ExplainImageInputSchema,
    outputSchema: ExplainImageOutputSchema,
  },
  async (input: ExplainImageInput): Promise<ExplainImageOutput> => {
    const result = await explainImageOpenRouter(input.imageDataUri, input.question, input.userId);
    return { explanation: result.explanation };
  }
);
