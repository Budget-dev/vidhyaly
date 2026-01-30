
/**
 * @fileOverview Generates a personalized study plan based on user flashcards and learning goals.
 *
 * - generatePersonalizedStudyPlanFlow - The Genkit flow definition.
 */

import {ai} from '@/ai/genkit';
import { gemini15Flash } from '@genkit-ai/google-genai';
import {
  GeneratePersonalizedStudyPlanInputSchema,
  type GeneratePersonalizedStudyPlanInput,
  GeneratePersonalizedStudyPlanOutputSchema,
  type GeneratePersonalizedStudyPlanOutput,
} from '@/lib/types';

const prompt = ai.definePrompt({
  name: 'generatePersonalizedStudyPlanPrompt',
  input: {schema: GeneratePersonalizedStudyPlanInputSchema},
  output: {schema: GeneratePersonalizedStudyPlanOutputSchema},
  model: gemini15Flash,
  prompt: `You are an AI tutor designed to create personalized study plans for students.

  Based on the provided flashcards and learning goals, create a detailed study plan that will help the student achieve their desired outcome.

  Flashcards: {{{flashcards}}}
  Learning Goals: {{{learningGoals}}}

  Study Plan:
  `,
});

export const generatePersonalizedStudyPlanFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedStudyPlanFlow',
    inputSchema: GeneratePersonalizedStudyPlanInputSchema,
    outputSchema: GeneratePersonalizedStudyPlanOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
