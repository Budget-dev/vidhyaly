'use server';

import { callGeminiV1 } from '../lib/gemini-v1';

/**
 * Performs a lightweight check to verify if the AI service is operational.
 * Returns true if successful, false otherwise.
 */
export async function checkAIServiceStatus(): Promise<boolean> {
  try {
    // A simple, low-token request to verify connectivity and API key validity.
    const result = await callGeminiV1("Respond with only the word 'OK' if you are operational.", []);
    // We check if we got any valid response back.
    return !!(result && (result.answer || result.explanation || result.status === 'OK'));
  } catch (error) {
    console.error("AI Status Check Failed:", error);
    return false;
  }
}
