
'use server';

import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc, updateDoc, setDoc, serverTimestamp } from 'firebase/firestore';

/**
 * Validates an OpenRouter API Key using a lightweight completion probe.
 * This is more reliable than the /auth/key metadata endpoint.
 */
async function validateKeyWithProbe(apiKey: string): Promise<boolean> {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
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
 * Validates an OpenRouter API Key and saves it to the user's profile.
 */
export async function saveUserAIConfig(userId: string, apiKey: string, preferredModel: string) {
  const { firestore } = getFirebaseServices();
  const userRef = doc(firestore, 'users', userId);

  // Validation: Use a real completion probe
  const isValid = await validateKeyWithProbe(apiKey.trim());

  if (!isValid) {
    throw new Error("Validation Failed: The OpenRouter key could not complete a test request. Please check your balance or key permissions.");
  }

  try {
    // Ensure document exists before update (resilient for new users)
    const snap = await getDoc(userRef);
    const updateData = {
      geminiApiKey: apiKey.trim(), // Kept field name for db continuity
      preferredModel: preferredModel,
      updatedAt: serverTimestamp(),
    };

    if (!snap.exists()) {
      await setDoc(userRef, {
        id: userId,
        createdAt: serverTimestamp(),
        ...updateData
      });
    } else {
      await updateDoc(userRef, updateData);
    }
    
    return { success: true };
  } catch (error: any) {
    console.error("AI Config Persistence Failed:", error);
    throw new Error("Failed to save configuration to your profile. Please try again.");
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
