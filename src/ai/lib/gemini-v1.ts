/**
 * @fileOverview A robust, direct implementation of the Gemini API.
 * This implementation defaults to the v1 stable endpoint but includes a 
 * fallback to v1beta to resolve "Model Not Found" errors across different regions.
 * It also supports dynamic API key overrides from Firestore for admin-level control.
 */
import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc } from 'firebase/firestore';

async function getEffectiveApiKey(): Promise<string> {
  // 1. Try Firestore override first (for Admin Panel control)
  try {
    const { firestore } = getFirebaseServices();
    const configSnap = await getDoc(doc(firestore, 'settings', 'ai'));
    if (configSnap.exists()) {
      const data = configSnap.data();
      if (data.apiKey) return data.apiKey;
    }
  } catch (e) {
    console.warn("Could not fetch API key from Firestore, falling back to environment variables.");
  }

  // 2. Fallback to Environment Variable
  const envKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_APIKEY;
  
  if (!envKey) {
    throw new Error("CRITICAL: AI API Key is not configured. Please set GEMINI_API_KEY or use the Admin Panel.");
  }

  return envKey;
}

async function postToGemini(apiKey: string, version: string, model: string, payload: any) {
  const url = `https://generativelanguage.googleapis.com/${version}/models/${model}:generateContent?key=${apiKey}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return response;
}

export async function callGeminiV1(prompt: string, history: any[] = []) {
  const apiKey = await getEffectiveApiKey();
  const model = "gemini-1.5-flash";
  
  const contents = [
    ...history.map(h => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.content }]
    })),
    {
      role: "user",
      parts: [{ text: prompt }]
    }
  ];

  const payload = {
    contents,
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 2048,
    }
  };

  // 1. Attempt MANDATORY v1 stable endpoint
  let response = await postToGemini(apiKey, 'v1', model, payload);

  // 2. If v1 returns 404 (Not Found), fallback to v1beta
  if (response.status === 404) {
    console.warn(`Model ${model} not found on v1. Falling back to v1beta...`);
    response = await postToGemini(apiKey, 'v1beta', model, payload);
  }

  if (!response.ok) {
    const errorData = await response.json();
    console.error("Gemini API Error:", errorData);
    
    if (response.status === 401 || response.status === 403) {
      throw new Error("AUTHENTICATION FAILED: The Gemini API Key is invalid or expired. Please update it in the Admin Panel.");
    }
    
    throw new Error(errorData.error?.message || `API call failed with status ${response.status}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  
  if (!text) {
    throw new Error("AI ERROR: Received an empty response from the inference engine.");
  }

  try {
    // Strip markdown JSON blocks if present
    const cleanText = text.replace(/```json|```/gi, '').trim();
    return JSON.parse(cleanText);
  } catch (e) {
    // Return a structured object if parsing fails (e.g. status check or plain text response)
    return { answer: text, mindmap: "", explanation: text };
  }
}

export async function explainImageV1(imageDataUri: string, question: string) {
  const apiKey = await getEffectiveApiKey();
  const model = "gemini-1.5-flash";
  
  const base64Data = imageDataUri.split(',')[1];
  const mimeType = imageDataUri.split(';')[0].split(':')[1];

  const payload = {
    contents: [{
      parts: [
        { text: question },
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Data
          }
        }
      ]
    }]
  };

  // 1. Attempt MANDATORY v1 stable endpoint
  let response = await postToGemini(apiKey, 'v1', model, payload);

  // 2. Fallback to v1beta if 404
  if (response.status === 404) {
    response = await postToGemini(apiKey, 'v1beta', model, payload);
  }

  if (!response.ok) {
    const errorData = await response.json();
    console.error("Gemini Vision Error:", errorData);
    
    if (response.status === 401 || response.status === 403) {
      throw new Error("AUTHENTICATION FAILED: The Gemini API Key is invalid. Please update it in the Admin Panel.");
    }
    
    throw new Error(errorData.error?.message || "Image analysis failed.");
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "No explanation generated.";
  
  return { 
    explanation: text, 
    flowchart: text,
    answer: text
  }; 
}
