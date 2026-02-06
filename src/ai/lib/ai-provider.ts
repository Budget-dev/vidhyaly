/**
 * @fileOverview High-reliability AI Provider Bridge for OpenRouter.
 */
import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc } from 'firebase/firestore';

async function getAIContext(userId?: string) {
  const { firestore } = getFirebaseServices();
  
  // 1. Try User-specific Key
  if (userId) {
    try {
      const userSnap = await getDoc(doc(firestore, 'users', userId));
      if (userSnap.exists()) {
        const data = userSnap.data();
        const userKey = data.geminiApiKey;
        if (userKey && typeof userKey === 'string' && userKey.trim().length > 10) {
          return { 
            key: userKey.trim(), 
            model: data.preferredModel || "openai/gpt-4o-mini" 
          };
        }
      }
    } catch (e) {
      console.warn("User config fetch failed (likely auth context missing on server), falling back to global.");
    }
  }

  // 2. Try Admin Global Key
  try {
    const configSnap = await getDoc(doc(firestore, 'settings', 'ai'));
    if (configSnap.exists()) {
      const data = configSnap.data();
      if (data.apiKey && data.apiKey.trim().length > 10) {
        return { 
          key: data.apiKey.trim(), 
          model: data.preferredModel || "openai/gpt-4o-mini" 
        };
      }
    }
  } catch (e) {
    console.warn("Global config fetch failed, falling back to environment.");
  }

  // 3. Fallback to Environment
  const envKey = process.env.OPENROUTER_API_KEY || process.env.GEMINI_API_KEY;
  if (!envKey || envKey.length < 10) {
    throw new Error("AI OFFLINE: No valid API key found. Please add your personal key in Settings.");
  }

  return { key: envKey.trim(), model: process.env.PREFERRED_AI_MODEL || "openai/gpt-4o-mini" };
}

export async function callOpenRouter(messages: any[], options?: { model?: string; userId?: string }) {
  const { key, model } = await getAIContext(options?.userId);
  const targetModel = options?.model || model;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://vidhyaly.com",
        "X-Title": "Vidhyaly AI Tutor"
      },
      credentials: 'omit', 
      cache: 'no-store',
      body: JSON.stringify({
        model: targetModel,
        messages,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      if (response.status === 401) throw new Error("AI AUTH ERROR: Your API key is invalid. Please update it in Settings.");
      if (response.status === 402) throw new Error("AI BALANCE ERROR: Your OpenRouter account has insufficient credits.");
      
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `AI Provider Error (${response.status})`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    
    if (!content) {
      if (data?.error) {
        throw new Error(`AI Gateway Error: ${data.error.message || 'Unknown error'}`);
      }
      throw new Error("AI ERROR: Empty response from provider.");
    }

    try {
      return JSON.parse(content);
    } catch (e) {
      // If requested JSON but got text, wrap it
      return { answer: content };
    }
  } catch (error: any) {
    console.error("OpenRouter Request Failed:", error.message);
    throw error;
  }
}

export async function explainImageOpenRouter(imageDataUri: string, question: string, userId?: string) {
  const { key, model } = await getAIContext(userId);
  
  // Vision fallback logic
  let visionModel = model;
  if (!model.includes('gpt-4o') && !model.includes('claude-3') && !model.includes('gemini-1.5')) {
    visionModel = "google/gemini-flash-1.5";
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://vidhyaly.com",
        "X-Title": "Vidhyaly Vision"
      },
      credentials: 'omit',
      cache: 'no-store',
      body: JSON.stringify({
        model: visionModel,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: question },
              { type: "image_url", image_url: { url: imageDataUri } }
            ]
          }
        ]
      })
    });

    if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody?.error?.message || "Vision analysis failed.");
    }
    
    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content || "No explanation generated.";
    return { explanation: text };
  } catch (error: any) {
    console.error("OpenRouter Vision Failed:", error.message);
    throw error;
  }
}