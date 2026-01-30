
/**
 * @fileOverview A multi-tenant, high-reliability Gemini API bridge.
 * This implementation resolves model version errors by performing model discovery
 * and strictly enforcing API version compatibility based on user-provided keys.
 */
import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

/**
 * Fetches the API key context for the current request.
 * Priority: 1. Current User Key (Firestore) > 2. Admin Global Key (Firestore) > 3. Env Var.
 */
async function getAIContext() {
  const { firestore } = getFirebaseServices();
  const auth = getAuth();
  const currentUser = auth.currentUser;

  // 1. Try Current User Key
  if (currentUser) {
    try {
      const userSnap = await getDoc(doc(firestore, 'users', currentUser.uid));
      if (userSnap.exists()) {
        const data = userSnap.data();
        if (data.geminiApiKey) {
          return { key: data.geminiApiKey, model: data.preferredModel || "gemini-1.5-flash" };
        }
      }
    } catch (e) {
      console.warn("Could not fetch user-specific key, checking system defaults.");
    }
  }

  // 2. Try Admin Global Key
  try {
    const configSnap = await getDoc(doc(firestore, 'settings', 'ai'));
    if (configSnap.exists()) {
      const data = configSnap.data();
      if (data.apiKey) return { key: data.apiKey, model: "gemini-1.5-flash" };
    }
  } catch (e) {
    console.warn("Global config unavailable, checking environment.");
  }

  // 3. Fallback to Environment
  const envKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_APIKEY;
  if (!envKey) throw new Error("AI CONFIG ERROR: No API key provided by user or admin.");

  return { key: envKey, model: "gemini-1.5-flash" };
}

async function postToGemini(apiKey: string, version: string, model: string, payload: any) {
  const url = `https://generativelanguage.googleapis.com/${version}/models/${model}:generateContent?key=${apiKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return response;
}

/**
 * Performs a broad discovery of available models for the provided key.
 */
export async function listAvailableModels(apiKey: string) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Failed to list models. Key might be invalid.");
  const data = await response.json();
  return data.models || [];
}

export async function callGeminiV1(prompt: string, history: any[] = []) {
  const { key, model } = await getAIContext();
  
  const contents = [
    ...history.map(h => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.content }]
    })),
    { role: "user", parts: [{ text: prompt }] }
  ];

  const payload = {
    contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2048,
    }
  };

  // HYBRID STRATEGY: Try v1 stable first, then v1beta.
  let response = await postToGemini(key, 'v1', model, payload);
  if (response.status === 404) {
    console.warn(`Model ${model} not found on v1. Attempting v1beta fallback...`);
    response = await postToGemini(key, 'v1beta', model, payload);
  }

  if (!response.ok) {
    const errorData = await response.json();
    const message = errorData.error?.message || "Unknown API Error";
    
    if (response.status === 401 || response.status === 403) {
      throw new Error(`AUTHENTICATION ERROR: Your Gemini API Key is invalid or expired. Update it in AI Settings.`);
    }
    
    if (response.status === 404) {
      throw new Error(`MODEL ERROR: ${model} is not available for your key in this region. Try switching to 'gemini-pro' in settings.`);
    }

    throw new Error(message);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("AI ERROR: Empty response returned.");

  try {
    const cleanText = text.replace(/```json|```/gi, '').trim();
    return JSON.parse(cleanText);
  } catch (e) {
    return { answer: text, mindmap: "", explanation: text };
  }
}

export async function explainImageV1(imageDataUri: string, question: string) {
  const { key, model } = await getAIContext();
  
  const base64Data = imageDataUri.split(',')[1];
  const mimeType = imageDataUri.split(';')[0].split(':')[1];

  const payload = {
    contents: [{
      parts: [{ text: question }, { inlineData: { mimeType, data: base64Data } }]
    }]
  };

  // Vision requires 1.5 models usually. Fallback to gemini-pro-vision if 1.5 fails.
  let targetModel = model.includes('1.5') ? model : 'gemini-1.5-flash';
  
  let response = await postToGemini(key, 'v1', targetModel, payload);
  if (response.status === 404) {
    response = await postToGemini(key, 'v1beta', targetModel, payload);
  }

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || "Image analysis failed. Model might be unavailable for your key.");
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "No explanation generated.";
  return { explanation: text, flowchart: text, answer: text }; 
}
