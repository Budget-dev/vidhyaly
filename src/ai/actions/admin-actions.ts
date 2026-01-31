'use server';

import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc, collection, writeBatch, serverTimestamp, query, getDocs } from 'firebase/firestore';
import { neetBiologyFlashcards } from '@/lib/neet-biology-flashcards-seed';
import { neetBiologyMCQs } from '@/lib/neet-biology-mcqs-seed';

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
        rawKey: key 
      };
    }
    return { exists: false };
  } catch (error) {
    return { exists: false };
  }
}

/**
 * Seeds the database with the initial NEET Biology curriculum.
 */
export async function seedDatabase() {
  const { firestore } = getFirebaseServices();
  const batch = writeBatch(firestore);

  // 1. Seed Flashcards
  neetBiologyFlashcards.forEach((card) => {
    const cardRef = doc(collection(firestore, 'flashcards'));
    batch.set(cardRef, { ...card, createdAt: serverTimestamp() });
  });

  // 2. Seed MCQs
  neetBiologyMCQs.forEach((mcq) => {
    const mcqRef = doc(collection(firestore, 'mcqs'));
    batch.set(mcqRef, { ...mcq, createdAt: serverTimestamp() });
  });

  // 3. Create Chapter Metadata for discovery
  const chaptersMap = new Map();
  neetBiologyFlashcards.forEach(c => {
    const key = `${c.subject}_${c.chapter}`;
    if (!chaptersMap.has(key)) {
      chaptersMap.set(key, { 
        exam: 'NEET', 
        subject: c.subject, 
        unit: c.unit, 
        chapterName: c.chapter, 
        flashcardCount: 0, 
        mcqCount: 0 
      });
    }
    chaptersMap.get(key).flashcardCount++;
  });

  neetBiologyMCQs.forEach(m => {
    const key = `${m.subject}_${m.chapter}`;
    if (chaptersMap.has(key)) {
      chaptersMap.get(key).mcqCount++;
    }
  });

  chaptersMap.forEach((data, key) => {
    const chapterRef = doc(firestore, 'chapters', key.replace(/\s+/g, '_').toLowerCase());
    batch.set(chapterRef, data);
  });

  await batch.commit();
  return { success: true };
}
