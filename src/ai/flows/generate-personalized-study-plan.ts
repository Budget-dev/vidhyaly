/**
 * @fileOverview Generates a personalized study plan via OpenRouter.
 */

import { ai } from '@/ai/genkit';
import {
  GeneratePersonalizedStudyPlanInputSchema,
  type GeneratePersonalizedStudyPlanInput,
  GeneratePersonalizedStudyPlanOutputSchema,
  type GeneratePersonalizedStudyPlanOutput,
} from '@/lib/types';
import { callOpenRouter } from '../lib/ai-provider';

export const generatePersonalizedStudyPlanFlow = ai.defineFlow(
  {
    name: 'generatePersonalizedStudyPlanFlow',
    inputSchema: GeneratePersonalizedStudyPlanInputSchema,
    outputSchema: GeneratePersonalizedStudyPlanOutputSchema,
  },
  async input => {
    const messages = [
      {
        role: "system",
        content: "You are an AI tutor. Create a detailed, personalized study plan based on the student's flashcards and learning goals. Respond in JSON format: {\"studyPlan\": \"...\"}"
      },
      {
        role: "user",
        content: `Flashcards: ${JSON.stringify(input.flashcards)}\nLearning Goals: ${input.learningGoals}`
      }
    ];

    const result = await callOpenRouter(messages, { userId: input.userId });
    return { studyPlan: result.studyPlan || "Could not generate a plan at this time." } as GeneratePersonalizedStudyPlanOutput;
  }
);
