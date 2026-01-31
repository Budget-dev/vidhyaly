'use server';

import { callOpenRouter } from '../lib/ai-provider';

/**
 * Performs a lightweight check to verify if the AI service is operational.
 * It uses the active context (User Key or System Key) to ensure accuracy.
 */
export async function checkAIServiceStatus(userId?: string): Promise<{ success: boolean; message?: string }> {
  try {
    // We request a simple JSON to satisfy the provider's format requirements.
    // By passing the userId, we ensure we are testing the key actually being used by the student.
    const result = await callOpenRouter([
      { role: "user", content: "Respond with a JSON object: {\"status\": \"OK\"}" }
    ], { userId });
    
    // If the provider bridge successfully returns a result without throwing,
    // the configuration (Key + Model) is valid and the service is "Active".
    return { success: true };
  } catch (error: any) {
    console.error("AI Status Check Failed:", error.message);
    return { 
      success: false, 
      message: error.message || "Connection to AI gateway failed." 
    };
  }
}
