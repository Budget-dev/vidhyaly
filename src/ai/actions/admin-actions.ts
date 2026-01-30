
'use server';

import { getFirebaseServices } from '@/firebase/config';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { listAvailableModels } from '../lib/gemini-v1';

/**
 * Validates a Gemini API Key and saves it to the user's profile.
 */
export async function saveUserAIConfig(userId: string, apiKey: string, preferredModel: string) {
  const { firestore } = getFirebaseServices();
  const userRef = doc(firestore, 'users', userId);

  try {
    // 1. Pre-validation: Probe the key
    await listAvailableModels(apiKey);

    // 2. Persist
    await updateDoc(userRef, {
      geminiApiKey: apiKey.trim(),
      preferredModel: preferredModel,
      updatedAt: serverTimestamp(),
    });
    
    return { success: true };
  } catch (error: any) {
    console.error("AI Config Validation Failed:", error);
    throw new Error("Validation Failed: The API key provided is invalid or has no model access.");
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
        preferredModel: data.preferredModel || 'gemini-1.5-flash'
      };
    }
    return { exists: false };
  } catch (error) {
    return { exists: false };
  }
}

/**
 * SYSTEM ADMIN: Saves a global default key to Firestore.
 */
export async function saveGlobalAIConfig(apiKey: string) {
  const { firestore } = getFirebaseServices();
  const configRef = doc(firestore, 'settings', 'ai');
  try {
    await setDoc(configRef, {
      apiKey: apiKey.trim(),
      updatedAt: serverTimestamp(),
    }, { merge: true });
    return { success: true };
  } catch (error: any) {
    throw new Error("Unauthorized: System configuration requires admin permissions.");
  }
}
