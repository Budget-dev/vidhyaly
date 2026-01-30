
'use server';
/**
 * @fileOverview An AI agent that generates a text explanation from an image and a question.
 *
 * - explainImageWithTextFlow - The Genkit flow definition.
 */

import {ai} from '@/ai/genkit';
import { gemini15Flash } from '@genkit-ai/google-genai';
import {
  ExplainImageInputSchema,
  type ExplainImageInput,
  ExplainImageOutputSchema,
  type ExplainImageOutput,
} from '@/lib/types';

const prompt = ai.definePrompt({
  name: 'explainImageWithTextPrompt',
  input: {schema: ExplainImageInputSchema},
  output: {schema: ExplainImageOutputSchema},
  model: gemini15Flash,
  prompt: `You are an expert educational assistant. Your task is to analyze an image and a user's question, and then generate a clear, concise text explanation for the concept.

  Keep the explanation focused and easy to understand.

  User's Question: {{{question}}}
  Image: {{media url=imageDataUri}}

  Provide the explanation now.
  `,
});

export const explainImageWithTextFlow = ai.defineFlow(
  {
    name: 'explainImageWithTextFlow',
    inputSchema: ExplainImageInputSchema,
    outputSchema: ExplainImageOutputSchema,
  },
  async (input: ExplainImageInput): Promise<ExplainImageOutput> => {
    const {output} = await prompt(input);
    return output!;
  }
);
