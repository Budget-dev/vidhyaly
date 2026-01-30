'use server';

import { callGeminiV1 } from '../lib/gemini-v1';

/**
 * Performs a lightweight check to verify if the AI service is operational.
 * Returns true if successful, false otherwise.
 */
export async function checkAIServiceStatus(): Promise<boolean> {
  try {
    // We expect callGeminiV1 to return a JSON-parsed object if possible,
    // or a structured object { answer: "..." } if the model returns plain text.
    const result = await callGeminiV1("Respond with only the word 'OK' if you are operational.", []);
    
    // Check for any sign of life in the response object
    return !!(result && (result.answer === 'OK' || result.explanation === 'OK' || result.status === 'OK' || result.answer?.includes('OK')));
  } catch (error) {
    console.error("AI Status Check Failed:", error);
    return false;
  }
}
