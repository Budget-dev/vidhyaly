'use server';

import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc } from 'firebase/firestore';
import { neetBiologyFlashcards } from '@/lib/neet-biology-flashcards-seed';
import { neetBiologyMCQs } from '@/lib/neet-biology-mcqs-seed';

/**
 * Validates an OpenRouter API Key using a tiered diagnostic approach.
 */
export async function validateOpenRouterKey(apiKey: string) {
  if (!apiKey || apiKey.length < 10) {
    throw new Error("Invalid Format: API key is too short.");
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey.trim()}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://vidhyaly.com",
        "X-Title": "Vidhyaly Validation"
      },
      credentials: 'omit', 
      cache: 'no-store',
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [{ role: "user", content: "hi" }],
        max_tokens: 1
      })
    });

    if (response.status === 401) {
      throw new Error("Authentication Failed: This API key is invalid or has been revoked by OpenRouter.");
    }

    // We accept 402 (Payment Required) or 429 (Rate Limit) as "Valid Keys" 
    // because the key itself is authorized, even if the account is currently restricted.
    if (response.ok || response.status === 402 || response.status === 429) {
      return { 
        success: true, 
        warning: response.status === 402 ? "Key is valid but has 0 balance." : null 
      };
    }

    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Provider Error (${response.status})`);

  } catch (error: any) {
    console.error("Validation probe failed:", error.message);
    throw new Error(error.message || "Network error during validation.");
  }
}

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
        preferredModel: data.preferredModel || 'openai/gpt-4o-mini'
      };
    }
    return { exists: false, maskedKey: 'Not configured', preferredModel: 'openai/gpt-4o-mini' };
  } catch (error) {
    return { exists: false, maskedKey: 'Access Denied', preferredModel: 'openai/gpt-4o-mini' };
  }
}

export async function getSeedData() {
  return {
    flashcards: neetBiologyFlashcards,
    mcqs: neetBiologyMCQs,
  };
}