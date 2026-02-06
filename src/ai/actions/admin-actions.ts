'use server';

import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc, serverTimestamp } from 'firebase/firestore';
import { neetBiologyFlashcards } from '@/lib/neet-biology-flashcards-seed';
import { neetBiologyMCQs } from '@/lib/neet-biology-mcqs-seed';

/**
 * Validates an OpenRouter API Key using a lightweight completion probe.
 * Uses credentials: 'omit' to prevent session cookie conflicts.
 */
async function validateKeyWithProbe(apiKey: string): Promise<boolean> {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey.trim().replace(/\s+/g, '')}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://vidhyaly.com",
        "X-Title": "Vidhyaly Validation"
      },
      credentials: 'omit', 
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
    throw new Error("Validation Failed: The key could not complete a test request. Please check your OpenRouter balance or permissions.");
  }
  return { success: true };
}

/**
 * Retrieves the masked AI config for the user.
 * Note: Use real-time hooks (useDoc) in components for better reactivity.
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
        rawKey: key 
      };
    }
    return { exists: false, maskedKey: 'Not configured', preferredModel: 'openai/gpt-4o-mini' };
  } catch (error) {
    return { exists: false, maskedKey: 'Access Denied', preferredModel: 'openai/gpt-4o-mini' };
  }
}

/**
 * Returns the raw seed data for client-side processing.
 */
export async function getSeedData() {
  return {
    flashcards: neetBiologyFlashcards,
    mcqs: neetBiologyMCQs,
  };
}