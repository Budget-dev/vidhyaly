
'use server';
/**
 * @fileOverview An AI Tutor flow utilizing direct V1 stable API calls.
 */

import { ai } from '@/ai/genkit';
import { AITutorInputSchema, type AITutorInput, AITutorOutputSchema, type AITutorOutput } from '@/lib/types';
import { callGeminiV1 } from '../lib/gemini-v1';

export const aiTutorFlow = ai.defineFlow(
  {
    name: 'aiTutorFlow',
    inputSchema: AITutorInputSchema,
    outputSchema: AITutorOutputSchema,
  },
  async input => {
    const systemInstruction = `You are QuizletPro Tutor, an expert for NEET (Biology, Physics, Chemistry). 
    Provide two things in your JSON response:
    1. "answer": A conversational explanation.
    2. "mindmap": A text-based breakdown using indentation and arrows.
    
    Current Question: ${input.question}`;

    const result = await callGeminiV1(systemInstruction, input.history || []);
    return result as AITutorOutput;
  }
);
