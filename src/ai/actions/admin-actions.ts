
'use server';

import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';

/**
 * Validates an OpenRouter API Key and saves it to the user's profile.
 */
export async function saveUserAIConfig(userId: string, apiKey: string, preferredModel: string) {
  const { firestore } = getFirebaseServices();
  const userRef = doc(firestore, 'users', userId);

  try {
    // Validation: Simple balance check to see if key is valid
    const response = await fetch("https://openrouter.ai/api/v1/auth/key", {
      headers: { "Authorization": `Bearer ${apiKey}` }
    });

    if (!response.ok) {
      throw new Error("Invalid API Key provided.");
    }

    // Persist
    await updateDoc(userRef, {
      geminiApiKey: apiKey.trim(), // Kept field name for db continuity
      preferredModel: preferredModel,
      updatedAt: serverTimestamp(),
    });
    
    return { success: true };
  } catch (error: any) {
    console.error("AI Config Validation Failed:", error);
    throw new Error("Validation Failed: The OpenRouter key provided is invalid.");
  }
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
        preferredModel: data.preferredModel || 'openai/gpt-4o-mini'
      };
    }
    return { exists: false };
  } catch (error) {
    return { exists: false };
  }
}
