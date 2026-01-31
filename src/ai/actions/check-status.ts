
'use server';

import { callOpenRouter } from '../lib/ai-provider';

/**
 * Performs a lightweight check to verify if the AI service is operational.
 * It uses a specific JSON prompt to satisfy the provider's format requirements.
 */
export async function checkAIServiceStatus(): Promise<{ success: boolean; message?: string }> {
  try {
    // We force a simple JSON response to verify the bridge is active and keys are valid
    const result = await callOpenRouter([
      { role: "user", content: "Respond with a JSON object: {\"status\": \"OK\"}" }
    ]);
    
    // Accept various formats the model might return within the JSON structure
    const isOk = result?.status === 'OK' || 
                 result?.answer?.toUpperCase().includes('OK') || 
                 result?.explanation?.toUpperCase().includes('OK');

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
      message: error.message || "Connection to AI gateway failed." 
    };
  }
}
