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
        Your goal is to explain concepts clearly.
        
        You MUST respond in JSON format with exactly two fields:
        1. "answer": A clear, conversational explanation of the topic.
        2. "mindmapData": A structured concept map with:
           - "central": The main concept name.
           - "branches": An array of objects, each with "title" (branch name) and "nodes" (array of detail strings).
        
        Example: {"answer": "...", "mindmapData": {"central": "Cell", "branches": [{"title": "Organelles", "nodes": ["Nucleus", "Mitochondria"]}]}}`
      },
      ...(input.history || []).map(h => ({
        role: h.role === 'user' ? 'user' : 'assistant',
        content: h.content
      })),
      { role: "user", content: input.question }
    ];

    const result = await callOpenRouter(messages, { userId: input.userId });
    
    return {
      answer: result.answer || result.explanation || "I've processed your request but couldn't format the conversational part perfectly.",
      mindmapData: result.mindmapData
    } as AITutorOutput;
  }
);
