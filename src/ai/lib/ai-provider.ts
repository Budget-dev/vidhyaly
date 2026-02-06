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
          console.log(`[AI-BRIDGE] Using User Key for UID: ${userId}`);
          return { 
            key: userKey.trim(), 
            model: data.preferredModel || "openai/gpt-4o-mini",
            source: 'user'
          };
        }
      }
    } catch (e) {
      console.warn("[AI-BRIDGE] User config fetch failed, falling back.");
    }
  }

  // 2. Try Admin Global Key
  try {
    const configSnap = await getDoc(doc(firestore, 'settings', 'ai'));
    if (configSnap.exists()) {
      const data = configSnap.data();
      if (data.apiKey && data.apiKey.trim().length > 10) {
        console.log(`[AI-BRIDGE] Using Global Admin Key`);
        return { 
          key: data.apiKey.trim(), 
          model: data.preferredModel || "openai/gpt-4o-mini",
          source: 'global'
        };
      }
    }
  } catch (e) {
    console.warn("[AI-BRIDGE] Global config fetch failed, falling back.");
  }

  // 3. Fallback to Environment
  const envKey = process.env.OPENROUTER_API_KEY || process.env.GEMINI_API_KEY;
  if (!envKey || envKey.length < 10) {
    throw new Error("AI OFFLINE: No valid API key found. Please add your personal key in AI Workspace settings.");
  }

  console.log(`[AI-BRIDGE] Using Environment Fallback Key`);
  return { 
    key: envKey.trim(), 
    model: process.env.PREFERRED_AI_MODEL || "openai/gpt-4o-mini",
    source: 'env'
  };
}

export async function callOpenRouter(messages: any[], options?: { model?: string; userId?: string }) {
  const { key, model, source } = await getAIContext(options?.userId);
  const targetModel = options?.model || model;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://vidhyaly.com",
        "X-Title": "Vidhyaly AI Platform"
      },
      credentials: 'omit', 
      cache: 'no-store',
      body: JSON.stringify({
        model: targetModel,
        messages,
        response_format: { type: "json_object" }
      })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error(`AI AUTH ERROR (${source}): Your API key is invalid or unauthorized. Please re-save it in Settings.`);
      }
      if (response.status === 402) {
        throw new Error(`AI BALANCE ERROR (${source}): Your OpenRouter account has no remaining credits.`);
      }
      
      throw new Error(data.error?.message || `AI Provider Error (Status: ${response.status})`);
    }

    const content = data?.choices?.[0]?.message?.content;
    
    if (!content) {
      throw new Error("AI ERROR: The provider returned an empty response.");
    }

    try {
      return JSON.parse(content);
    } catch (e) {
      // If not JSON but requested, wrap it
      return { answer: content, explanation: content };
    }
  } catch (error: any) {
    console.error("[AI-BRIDGE] Request Failed:", error.message);
    throw error;
  }
}

export async function explainImageOpenRouter(imageDataUri: string, question: string, userId?: string) {
  const { key, model, source } = await getAIContext(userId);
  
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

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        if (response.status === 401) {
          throw new Error(`AI AUTH ERROR (${source}): Vision analysis unauthorized. Please check your API key.`);
        }
        throw new Error(data?.error?.message || `Vision analysis failed (Status: ${response.status})`);
    }
    
    const text = data?.choices?.[0]?.message?.content || "No explanation generated.";
    return { explanation: text };
  } catch (error: any) {
    console.error("[AI-BRIDGE] Vision Failed:", error.message);
    throw error;
  }
}
