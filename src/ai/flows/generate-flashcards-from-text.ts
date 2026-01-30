
/**
 * @fileOverview A flow that generates flashcards from text input.
 *
 * - generateFlashcardsFlow - The Genkit flow definition.
 */

import {ai} from '@/ai/genkit';
import { gemini15Flash } from '@genkit-ai/google-genai';
import {
  GenerateFlashcardsInputSchema,
  type GenerateFlashcardsInput,
  GenerateFlashcardsOutputSchema,
  type GenerateFlashcardsOutput,
} from '@/lib/types';

const prompt = ai.definePrompt({
  name: 'generateFlashcardsPrompt',
  input: {schema: GenerateFlashcardsInputSchema},
  output: {schema: GenerateFlashcardsOutputSchema},
  model: gemini15Flash,
  prompt: `You are a helpful AI assistant that generates flashcards from a given text.

  Given the following text:
  {{text}}

  Generate {{numberOfFlashcards}} flashcards from the text. Each flashcard should have a front and a back.
  `,
});

export const generateFlashcardsFlow = ai.defineFlow(
  {
    name: 'generateFlashcardsFlow',
    inputSchema: GenerateFlashcardsInputSchema,
    outputSchema: GenerateFlashcardsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
