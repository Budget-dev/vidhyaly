'use server';

import { aiTutorFlow } from '../flows/ai-tutor-flow';
import type { AITutorInput, AITutorOutput } from '@/lib/types';

/**
 * Server Action for AI Tutor.
 * Returns an error object instead of throwing to prevent 500 status codes.
 */
export async function askAITutor(
  input: AITutorInput
): Promise<AITutorOutput> {
  try {
    const result = await aiTutorFlow(input);
    return result;
  } catch (error: any) {
    console.error("[AI-TUTOR] Action Error:", error.message);
    
    // Check for common error signatures
    const isAuthError = error.message.includes('API key') || error.message.includes('AUTH ERROR');
    
    return {
      answer: isAuthError 
        ? `Academic Node Connection Error: No AI provider credentials detected. Admin: Please verify the API key in the Admin Workspace (settings/ai).`
        : `Academic Node Error: ${error.message || "I encountered an unexpected issue. Please check your AI Workspace settings or try again."}`,
      mindmapData: undefined
    };
  }
}