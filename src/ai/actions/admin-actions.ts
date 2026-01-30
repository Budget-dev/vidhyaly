'use server';

import { getFirebaseServices } from '@/firebase/config';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

/**
 * Saves a new Gemini API Key override to Firestore.
 * This key will be used by all AI flows immediately.
 */
export async function saveAIConfig(apiKey: string) {
  const { firestore } = getFirebaseServices();
  const configRef = doc(firestore, 'settings', 'ai');

  try {
    await setDoc(configRef, {
      apiKey: apiKey.trim(),
      updatedAt: serverTimestamp(),
    }, { merge: true });
    
    return { success: true };
  } catch (error: any) {
    console.error("Failed to save AI config:", error);
    throw new Error("Permissions Denied: You do not have authority to modify system configuration.");
  }
}

/**
 * Retrieves the current AI configuration.
 * Masks the API key for security.
 */
export async function getAIConfig() {
  const { firestore } = getFirebaseServices();
  const configRef = doc(firestore, 'settings', 'ai');

  try {
    const snap = await getDoc(configRef);
    if (snap.exists()) {
      const data = snap.data();
      const key = data.apiKey || '';
      return {
        // Mask the key: show first 6 and last 4
        maskedKey: key.length > 10 
          ? `${key.substring(0, 6)}...${key.substring(key.length - 4)}` 
          : key ? '********' : 'Not configured',
        exists: !!key
      };
    }
    return { maskedKey: 'Not configured', exists: false };
  } catch (error) {
    return { maskedKey: 'Access Denied', exists: false };
  }
}
