'use server';

import { aiTutorFlow } from '../flows/ai-tutor-flow';
import type { AITutorInput, AITutorOutput } from '@/lib/types';

export async function askAITutor(
  input: AITutorInput
): Promise<AITutorOutput> {
  try {
    const result = await aiTutorFlow(input);
    return result;
  } catch (error: any) {
    console.error("askAITutor Action Error:", error.message);
    // Return a structured error that doesn't crash the server (500)
    return {
      answer: `Academic Node Error: ${error.message || "I encountered an unexpected issue while processing your request. Please check your AI Workspace settings or try again later."}`,
      mindmapData: undefined
    };
  }
}