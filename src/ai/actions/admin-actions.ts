'use server';

import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc } from 'firebase/firestore';

/**
 * Validates an OpenRouter API Key using a lightweight completion probe.
 */
async function validateKeyWithProbe(apiKey: string): Promise<boolean> {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey.trim()}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://quizpro.ai",
        "X-Title": "QuizPro Validation"
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [{ role: "user", content: "ok" }],
        max_tokens: 1
      })
    });

    return response.ok;
  } catch (error) {
    console.error("Key probe failed:", error);
    return false;
  }
}

/**
 * Validates an OpenRouter API Key.
 */
export async function validateOpenRouterKey(apiKey: string) {
  const isValid = await validateKeyWithProbe(apiKey.trim());
  if (!isValid) {
    throw new Error("Validation Failed: The OpenRouter key could not complete a test request. Please check your balance or key permissions.");
  }
  return { success: true };
}

/**
 * Retrieves the masked AI config for the user.
 */
export async function getUserAIConfig(userId: string) {
  const { firestore } = getFirebaseServices();
  try {
    const snap = await getDoc(doc(firestore, 'users', userId));
    if (snap.exists()) {
      const data = snap.data();
      const key = data.geminiApiKey || '';
      return {
        maskedKey: key.length > 10 
          ? `${key.substring(0, 6)}...${key.substring(key.length - 4)}` 
          : key ? '********' : 'Not configured',
        exists: !!key,
        preferredModel: data.preferredModel || 'openai/gpt-4o-mini',
        rawKey: key // Included for client-side testing purposes in the admin panel
      };
    }
    return { exists: false };
  } catch (error) {
    return { exists: false };
  }
}