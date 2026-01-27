'use server';
/**
 * @fileOverview A flow that generates flashcards from text input.
 *
 * - generateFlashcards - A function that generates flashcards from text.
 */

import {ai} from '@/ai/genkit';
import {
  GenerateFlashcardsInputSchema,
  type GenerateFlashcardsInput,
  GenerateFlashcardsOutputSchema,
  type GenerateFlashcardsOutput,
} from '@/lib/types';

export async function generateFlashcards(input: GenerateFlashcardsInput): Promise<GenerateFlashcardsOutput> {
  return generateFlashcardsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFlashcardsPrompt',
  input: {schema: GenerateFlashcardsInputSchema},
  output: {schema: GenerateFlashcardsOutputSchema},
  prompt: `You are a helpful AI assistant that generates flashcards from a given text.

  Given the following text:
  {{text}}

  Generate {{numberOfFlashcards}} flashcards from the text. Each flashcard should have a front and a back.
  `,
});

const generateFlashcardsFlow = ai.defineFlow(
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
