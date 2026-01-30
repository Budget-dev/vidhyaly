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
      if (data.apiKey) return { key: data.apiKey, model: data.preferredModel || "openai/gpt-4o-mini" };
    }
  } catch (e) {
    console.warn("Global config unavailable, checking environment.");
  }

  // 3. Fallback to Environment
  const envKey = process.env.OPENROUTER_API_KEY || process.env.GEMINI_API_KEY;
  const envModel = process.env.PREFERRED_AI_MODEL || "openai/gpt-4o-mini";
  if (!envKey) throw new Error("AI CONFIG ERROR: No OpenRouter API key found. Configure in Settings.");

  return { key: envKey, model: envModel };
}

export async function callOpenRouter(messages: any[], modelOverride?: string) {
  const { key, model } = await getAIContext();
  const targetModel = modelOverride || model;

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
  
  // Intelligent selection for vision-capable models
  // If the user's preferred model is Claude or GPT-4o, use it. 
  // Otherwise, default to gpt-4o-mini for speed and cost.
  let visionModel = "openai/gpt-4o-mini";
  if (model.includes('gpt-4o') || model.includes('claude-3') || model.includes('gemini-1.5')) {
    visionModel = model;
  }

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
