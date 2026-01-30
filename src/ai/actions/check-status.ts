
'use server';

import { callOpenRouter } from '../lib/ai-provider';

/**
 * Performs a lightweight check to verify if the AI service is operational.
 * It uses the same 'probe' logic to ensure the current active key is working.
 */
export async function checkAIServiceStatus(): Promise<{ success: boolean; message?: string }> {
  try {
    // We send a very cheap request to verify end-to-end connectivity
    const result = await callOpenRouter([
      { role: "user", content: "Respond with only the word 'OK'." }
    ]);
    
    // Accept JSON or plain text responses
    const isOk = result.status === 'OK' || 
                 result.answer?.toUpperCase().includes('OK') || 
                 result.explanation?.toUpperCase().includes('OK');

    if (isOk) {
      return { success: true };
    }
    
    return { 
      success: false, 
      message: "AI responded but the validation handshake failed." 
    };
  } catch (error: any) {
    console.error("AI Status Check Failed:", error.message);
    return { 
      success: false, 
      message: error.message || "Connection to OpenRouter gateway failed." 
    };
  }
}
