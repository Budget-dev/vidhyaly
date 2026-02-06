'use server';
/**
 * @fileOverview AI Tutor flow utilizing OpenRouter.
 */

import { ai } from '@/ai/genkit';
import { AITutorInputSchema, AITutorOutputSchema, type AITutorOutput } from '@/lib/types';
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
        content: `You are Vidhyaly Tutor, an expert for NEET (Biology, Physics, Chemistry). 
        You MUST respond in JSON format with exactly two fields:
        1. "answer": A clear, conversational explanation.
        2. "mindmapData": A structured object with:
           - "central": The main concept name.
           - "branches": An array of objects, each with "title" (branch name) and "nodes" (array of detail strings).
        
        Keep explanations focused on high-yield NEET concepts.`
      },
      ...(input.history || []).map(h => ({
        role: h.role === 'user' ? 'user' : 'assistant',
        content: h.content
      })),
      { role: "user", content: input.question }
    ];

    // Crucial: The userId is passed here to ensure the bridge uses the correct key
    const result = await callOpenRouter(messages, { userId: input.userId });
    
    return {
      answer: result.answer || result.explanation || "I've processed your request but couldn't format the text perfectly.",
      mindmapData: result.mindmapData
    } as AITutorOutput;
  }
);
