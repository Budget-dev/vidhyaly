'use server';

import { callGeminiV1 } from '../lib/gemini-v1';

/**
 * Performs a lightweight check to verify if the AI service is operational.
 * Returns an object with status and potential error message.
 */
export async function checkAIServiceStatus(): Promise<{ success: boolean; message?: string }> {
  try {
    // Simple handshake probe
    const result = await callGeminiV1("Respond with only the word 'OK' if you are operational.", []);
    
    // Check various possible locations for the 'OK' confirmation
    const responseText = (result.answer || result.explanation || result.status || "").toUpperCase();
    
    if (responseText.includes('OK')) {
      return { success: true };
    }
    
    return { 
      success: false, 
      message: "AI responded but did not return the expected handshake. Response: " + responseText.substring(0, 50) 
    };
  } catch (error: any) {
    console.error("AI Status Check Failed:", error.message);
    return { 
      success: false, 
      message: error.message || "An unknown network error occurred." 
    };
  }
}
