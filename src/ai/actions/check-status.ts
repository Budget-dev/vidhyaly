'use server';

import { callGeminiV1 } from '../lib/gemini-v1';

/**
 * Performs a lightweight check to verify if the AI service is operational.
 * Returns true if successful, false otherwise.
 */
export async function checkAIServiceStatus(): Promise<boolean> {
  try {
    // Simple handshake probe
    const result = await callGeminiV1("Respond with only the word 'OK' if you are operational.", []);
    
    // Check various possible locations for the 'OK' confirmation
    // This handles both JSON-wrapped and plain-text responses
    const responseText = (result.answer || result.explanation || result.status || "").toUpperCase();
    
    return responseText.includes('OK');
  } catch (error) {
    console.error("AI Status Check Failed:", error);
    return false;
  }
}
