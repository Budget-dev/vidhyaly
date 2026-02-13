/**
 * @fileOverview A flow that generates flashcards from text input via OpenRouter.
 */

import { ai } from '@/ai/genkit';
import {
  GenerateFlashcardsInputSchema,
  type GenerateFlashcardsInput,
  GenerateFlashcardsOutputSchema,
  type GenerateFlashcardsOutput,
} from '@/lib/types';
import { callOpenRouter } from '../lib/ai-provider';

export const generateFlashcardsFlow = ai.defineFlow(
  {
    name: 'generateFlashcardsFlow',
    inputSchema: GenerateFlashcardsInputSchema,
    outputSchema: GenerateFlashcardsOutputSchema,
  },
  async input => {
    const messages = [
      {
        role: "system",
        content: `You are an expert educator. Generate ${input.numberOfFlashcards} flashcards from the text provided. 
        Each flashcard must have a "front" (question) and a "back" (answer).
        Respond ONLY with a JSON object: {"flashcards": [{"front": "...", "back": "..."}]}`
      },
      {
        role: "user",
        content: `Text: ${input.text}`
      }
    ];

    const result = await callOpenRouter(messages, { userId: input.userId });
    return { flashcards: result.flashcards || [] } as GenerateFlashcardsOutput;
  }
);
