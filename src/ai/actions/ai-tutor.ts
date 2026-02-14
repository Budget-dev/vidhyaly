'use server';

import { aiTutorFlow } from '../flows/ai-tutor-flow';
import type { AITutorInput, AITutorOutput } from '@/lib/types';

/**
 * Server Action for AI Tutor.
 * Returns a conversational error object instead of throwing to prevent 500 status codes.
 */
export async function askAITutor(
  input: AITutorInput
): Promise<AITutorOutput> {
  try {
    const result = await aiTutorFlow(input);
    return result;
  } catch (error: any) {
    console.error("[AI-TUTOR] Action Error:", error.message);
    
    // Surface the actual bridge error to the user for transparent debugging
    const isBridgeError = error.message.includes('AI SERVICES UNAVAILABLE') || error.message.includes('REJECTED KEY');
    
    return {
      answer: isBridgeError 
        ? `Academic Node Configuration Alert: ${error.message}. Admin: Please verify the key in settings/ai.`
        : `Academic Node Error: ${error.message || "I encountered an unexpected issue. Please try again."}`,
      mindmapData: undefined
    };
  }
}
