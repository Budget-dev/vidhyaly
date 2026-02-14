'use server';

import { aiTutorFlow } from '../flows/ai-tutor-flow';
import type { AITutorInput, AITutorOutput } from '@/lib/types';

/**
 * Server Action for AI Tutor.
 * Surfaces specific configuration errors to the student for easier troubleshooting.
 */
export async function askAITutor(
  input: AITutorInput
): Promise<AITutorOutput> {
  try {
    const result = await aiTutorFlow(input);
    return result;
  } catch (error: any) {
    console.error("[AI-TUTOR] Action Level Error:", error.message);
    
    // Categorize errors for helpful user feedback
    const isDbMissing = error.message.includes('NO KEY IN DATABASE');
    const isProviderRejected = error.message.includes('REJECTED KEY') || error.message.includes('AUTH ERROR');
    
    if (isDbMissing) {
      return {
        answer: "Academic Node Config Alert: No API key found in the database. Admin: Please save an OpenRouter key in the Admin Workspace.",
        mindmapData: undefined
      };
    }

    if (isProviderRejected) {
      return {
        answer: `Academic Node Auth Alert: The saved API key was rejected by OpenRouter. Details: ${error.message}.`,
        mindmapData: undefined
      };
    }
    
    return {
      answer: `Academic Node Error: ${error.message || "I encountered an unexpected connection issue with the AI gateway."}`,
      mindmapData: undefined
    };
  }
}
