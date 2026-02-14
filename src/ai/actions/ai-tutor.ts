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
    
    // Surface the actual database/provider error to the user for transparent debugging
    const isDbError = error.message.includes('NO KEY IN DATABASE');
    const isAuthError = error.message.includes('REJECTED KEY') || error.message.includes('AUTH ERROR');
    
    if (isDbError) {
      return {
        answer: "Academic Node Alert: AI SERVICES UNAVAILABLE. No API key was found in the database. Please contact an administrator to configure the 'settings/ai' document.",
        mindmapData: undefined
      };
    }

    if (isAuthError) {
      return {
        answer: `Academic Node Alert: The API key in the database was rejected by OpenRouter. Error details: ${error.message}.`,
        mindmapData: undefined
      };
    }
    
    return {
      answer: `Academic Node Error: ${error.message || "I encountered an unexpected issue while communicating with the AI gateway. Please try again."}`,
      mindmapData: undefined
    };
  }
}
