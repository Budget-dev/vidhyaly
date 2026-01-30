'use server';
/**
 * @fileOverview An AI agent that generates a text explanation from an image and a question using the stable v1 API.
 */

import { ai } from '@/ai/genkit';
import {
  ExplainImageInputSchema,
  type ExplainImageInput,
  ExplainImageOutputSchema,
  type ExplainImageOutput,
} from '@/lib/types';
import { explainImageV1 } from '../lib/gemini-v1';

export const explainImageWithTextFlow = ai.defineFlow(
  {
    name: 'explainImageWithTextFlow',
    inputSchema: ExplainImageInputSchema,
    outputSchema: ExplainImageOutputSchema,
  },
  async (input: ExplainImageInput): Promise<ExplainImageOutput> => {
    const result = await explainImageV1(input.imageDataUri, input.question);
    return { explanation: result.explanation };
  }
);
