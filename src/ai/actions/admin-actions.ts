'use server';

import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc } from 'firebase/firestore';
import { neetBiologyFlashcards } from '@/lib/neet-biology-flashcards-seed';
import { neetBiologyMCQs } from '@/lib/neet-biology-mcqs-seed';

/**
 * Performs a comprehensive connectivity diagnostic for an OpenRouter key.
 * Returns detailed response data for debugging.
 */
export async function testKeyDiagnostics(apiKey: string) {
  if (!apiKey || apiKey.length < 10) {
    return { success: false, error: "Key is too short to be valid.", status: 400 };
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey.trim()}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://vidhyaly.com",
        "X-Title": "Vidhyaly Diagnostic Probe"
      },
      credentials: 'omit',
      cache: 'no-store',
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [{ role: "user", content: "hi" }],
        max_tokens: 1
      })
    });

    const data = await response.json().catch(() => ({}));

    if (response.ok) {
      return { 
        success: true, 
        status: response.status, 
        model: data.model || 'Unknown',
        usage: data.usage || {}
      };
    }

    return { 
      success: false, 
      status: response.status, 
      error: data.error?.message || response.statusText || "Unknown Provider Error",
      raw: data
    };

  } catch (error: any) {
    return { 
      success: false, 
      status: 0, 
      error: error.message || "Network/Fetch failure during diagnostic probe." 
    };
  }
}

/**
 * Lightweight validation for save-time checks.
 */
export async function validateOpenRouterKey(apiKey: string) {
  const result = await testKeyDiagnostics(apiKey);
  if (!result.success) {
    // If it's a balance issue (402) or rate limit (429), we still consider the key "Valid" 
    // because it is authorized, even if unusable right now.
    if (result.status === 402 || result.status === 429) {
      return { success: true, warning: result.error };
    }
    throw new Error(result.error);
  }
  return { success: true };
}

/**
 * Fetches the current AI configuration for a user, including global fallback status.
 */
export async function getUserAIConfig(userId: string) {
  const { firestore } = getFirebaseServices();
  try {
    const snap = await getDoc(doc(firestore, 'users', userId));
    const globalSnap = await getDoc(doc(firestore, 'settings', 'ai'));
    
    const data = snap.exists() ? snap.data() : {};
    const globalData = globalSnap.exists() ? globalSnap.data() : {};
    
    // Support all common field variations for reading masked key
    const key = data.apiKey || data.geminiApiKey || data.openRouterKey || data.api_key || '';
    const hasGlobal = !!(globalData.apiKey || globalData.geminiApiKey || globalData.api_key);

    return {
      maskedKey: key.length > 10 
        ? `${key.substring(0, 6)}...${key.substring(key.length - 4)}` 
        : key ? '********' : 'Not configured',
      exists: !!key,
      isUsingGlobal: !key && hasGlobal,
      preferredModel: data.preferredModel || globalData.preferredModel || 'openai/gpt-4o-mini'
    };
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
