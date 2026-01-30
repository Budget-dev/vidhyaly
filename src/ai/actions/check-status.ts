
'use server';

import { callOpenRouter } from '../lib/ai-provider';

/**
 * Performs a lightweight check to verify if the AI service is operational.
 */
export async function checkAIServiceStatus(): Promise<{ success: boolean; message?: string }> {
  try {
    const result = await callOpenRouter([
      { role: "user", content: "Respond with only the word 'OK' in a JSON object: {\"status\": \"OK\"}" }
    ]);
    
    if (result.status === 'OK' || result.answer?.includes('OK')) {
      return { success: true };
    }
    
    return { 
      success: false, 
      message: "AI responded but format was unexpected." 
    };
  } catch (error: any) {
    console.error("AI Status Check Failed:", error.message);
    return { 
      success: false, 
      message: error.message || "Connection to OpenRouter failed." 
    };
  }
}
