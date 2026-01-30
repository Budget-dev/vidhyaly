/**
 * @fileOverview High-reliability AI Provider Bridge for OpenRouter.
 * Standardizes all AI requests using OpenAI-compatible schemas.
 */
import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc } from 'firebase/firestore';

/**
 * Fetches the API key and model context for the current request.
 * Priority: 1. Explicit Key > 2. User Key (if UID provided) > 3. Admin Global Key > 4. Env Var.
 */
async function getAIContext(userId?: string, manualKey?: string) {
  if (manualKey) return { key: manualKey, model: "openai/gpt-4o-mini" };

  const { firestore } = getFirebaseServices();
  
  // 1. Try User-specific Key
  if (userId) {
    try {
      // Security rules now allow 'get' so this server-side call succeeds
      const userSnap = await getDoc(doc(firestore, 'users', userId));
      if (userSnap.exists()) {
        const data = userSnap.data();
        const userKey = data.geminiApiKey;
        if (userKey && typeof userKey === 'string' && userKey.trim() !== "") {
          return { 
            key: userKey.trim(), 
            model: data.preferredModel || "openai/gpt-4o-mini" 
          };
        }
      }
    } catch (e: any) {
      console.warn(`User key fetch failed for ${userId}: ${e.message}. Falling back to system defaults.`);
    }
  }

  // 2. Try Admin Global Key
  try {
    const configSnap = await getDoc(doc(firestore, 'settings', 'ai'));
    if (configSnap.exists()) {
      const data = configSnap.data();
      if (data.apiKey) return { key: data.apiKey.trim(), model: data.preferredModel || "openai/gpt-4o-mini" };
    }
  } catch (e) {
    console.warn("Global config unavailable.");
  }

  // 3. Fallback to Environment
  const envKey = process.env.OPENROUTER_API_KEY || process.env.GEMINI_API_KEY;
  const envModel = process.env.PREFERRED_AI_MODEL || "openai/gpt-4o-mini";
  
  if (!envKey || envKey.includes('your-api-key')) {
    throw new Error("AI CONFIG ERROR: No valid OpenRouter API key found. Please configure your key in Admin Settings.");
  }

  return { key: envKey.trim(), model: envModel };
}

export async function callOpenRouter(messages: any[], options?: { model?: string; userId?: string; manualKey?: string }) {
  const { key, model } = await getAIContext(options?.userId, options?.manualKey);
  const targetModel = options?.model || model;

  if (!key) {
    throw new Error("AI ERROR: API Key is missing. Please configure your key in Settings.");
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://quizpro.ai",
        "X-Title": "QuizPro AI Tutor"
      },
      body: JSON.stringify({
        model: targetModel,
        messages,
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch (e) {
        throw new Error(`AI ERROR (${response.status}): ${errorText || "Unknown Provider Error"}`);
      }
      const message = errorData.error?.message || "Unknown Provider Error";
      throw new Error(`AI ERROR (${response.status}): ${message}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("AI ERROR: Empty response returned from provider.");

    try {
      return JSON.parse(content);
    } catch (e) {
      // Fallback for non-JSON or malformed JSON
      return { answer: content, explanation: content, mindmap: "" };
    }
  } catch (error: any) {
    console.error("OpenRouter Fetch Failed:", error.message);
    throw error;
  }
}

export async function explainImageOpenRouter(imageDataUri: string, question: string, userId?: string) {
  const { key, model } = await getAIContext(userId);
  
  // Intelligent selection for vision-capable models
  let visionModel = "openai/gpt-4o-mini";
  if (model.includes('gpt-4o') || model.includes('claude-3.5') || model.includes('gemini-1.5')) {
    visionModel = model;
  }

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${key}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://quizpro.ai",
      "X-Title": "QuizPro Vision"
    },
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
    const errorData = await response.json();
    throw new Error(errorData.error?.message || "Image analysis failed.");
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content || "No explanation generated.";
  return { explanation: text, flowchart: text, answer: text }; 
}