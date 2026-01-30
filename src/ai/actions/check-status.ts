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
    return result && (result.answer?.includes('OK') || result.answer?.length > 0);
  } catch (error) {
    console.error("AI Status Check Failed:", error);
    return false;
  }
}
