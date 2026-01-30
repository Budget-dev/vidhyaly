'use server';
/**
 * @fileOverview AI Tutor flow utilizing OpenRouter.
 */

import { ai } from '@/ai/genkit';
import { AITutorInputSchema, type AITutorInput, AITutorOutputSchema, type AITutorOutput } from '@/lib/types';
import { callOpenRouter } from '../lib/ai-provider';

export const aiTutorFlow = ai.defineFlow(
  {
    name: 'aiTutorFlow',
    inputSchema: AITutorInputSchema,
    outputSchema: AITutorOutputSchema,
  },
  async input => {
    const messages = [
      { 
        role: "system", 
        content: `You are QuizletPro Tutor, an expert for NEET (Biology, Physics, Chemistry). 
        You MUST respond in JSON format with exactly two fields:
        1. "answer": A clear, conversational explanation.
        2. "mindmap": A text-based breakdown using indentation and arrows.`
      },
      ...(input.history || []).map(h => ({
        role: h.role === 'user' ? 'user' : 'assistant',
        content: h.content
      })),
      { role: "user", content: input.question }
    ];

    const result = await callOpenRouter(messages, { userId: input.userId });
    return result as AITutorOutput;
  }
);
