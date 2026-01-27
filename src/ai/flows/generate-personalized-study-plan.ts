// src/ai/flows/generate-personalized-study-plan.ts
'use server';
/**
 * @fileOverview Generates a personalized study plan based on user flashcards and learning goals.
 *
 * - generatePersonalizedStudyPlan - A function that generates a personalized study plan.
 */

import {ai} from '@/ai/genkit';
import {
  GeneratePersonalizedStudyPlanInputSchema,
  type GeneratePersonalizedStudyPlanInput,
  GeneratePersonalizedStudyPlanOutputSchema,
  type GeneratePersonalizedStudyPlanOutput,
} from '@/lib/types';

export async function generatePersonalizedStudyPlan(input: GeneratePersonalizedStudyPlanInput): Promise<GeneratePersonalizedStudyPlanOutput> {
  return generatePersonalizedStudyPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePersonalizedStudyPlanPrompt',
  input: {schema: GeneratePersonalizedStudyPlanInputSchema},
  output: {schema: GeneratePersonalizedStudyPlanOutputSchema},
  prompt: `You are an AI tutor designed to create personalized study plans for students.

  Based on the provided flashcards and learning goals, create a detailed study plan that will help the student achieve their desired outcome.

  Flashcards: {{{flashcards}}}
  Learning Goals: {{{learningGoals}}}

  Study Plan:
  `,
});

const generatePersonalizedStudyPlanFlow = ai.defineFlow(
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
