
/**
 * @fileOverview High-reliability AI Provider Bridge for OpenRouter.
 * Standardizes all AI requests using OpenAI-compatible schemas.
 */
import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

/**
 * Fetches the API key and model context for the current request.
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
        if (data.geminiApiKey) { // Field name kept for DB backward compatibility
          return { 
            key: data.geminiApiKey, 
            model: data.preferredModel || "openai/gpt-4o-mini" 
          };
        }
      }
    } catch (e) {
      console.warn("User-specific key fetch failed, falling back to system defaults.");
    }
  }

  // 2. Try Admin Global Key
  try {
    const configSnap = await getDoc(doc(firestore, 'settings', 'ai'));
    if (configSnap.exists()) {
      const data = configSnap.data();
      if (data.apiKey) return { key: data.apiKey, model: "openai/gpt-4o-mini" };
    }
  } catch (e) {
    console.warn("Global config unavailable, checking environment.");
  }

  // 3. Fallback to Environment
  const envKey = process.env.OPENROUTER_API_KEY || process.env.GEMINI_API_KEY;
  if (!envKey) throw new Error("AI CONFIG ERROR: No OpenRouter API key found. Configure in Settings.");

  return { key: envKey, model: "openai/gpt-4o-mini" };
}

export async function callOpenRouter(messages: any[], modelOverride?: string) {
  const { key, model } = await getAIContext();
  const targetModel = modelOverride || model;

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${key}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://quizpro.ai", // Required for OpenRouter rankings
      "X-Title": "QuizPro AI Tutor"
    },
    body: JSON.stringify({
      model: targetModel,
      messages,
      response_format: { type: "json_object" }
    })
  });

  if (!response.ok) {
    const errorData = await response.json();
    const message = errorData.error?.message || "Unknown Provider Error";
    throw new Error(`AI ERROR (${response.status}): ${message}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("AI ERROR: Empty response returned.");

  try {
    return JSON.parse(content);
  } catch (e) {
    // Fallback for non-JSON or malformed JSON
    return { answer: content, explanation: content, mindmap: "" };
  }
}

export async function explainImageOpenRouter(imageDataUri: string, question: string) {
  const { key, model } = await getAIContext();
  
  // Use gpt-4o-mini as default for vision if the current model is text-only
  const visionModel = model.includes('mini') || model.includes('vision') ? model : "openai/gpt-4o-mini";

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${key}`,
      "Content-Type": "application/json"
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
