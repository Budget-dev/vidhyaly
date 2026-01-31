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
  if (manualKey) return { key: manualKey.trim(), model: "openai/gpt-4o-mini" };

  const { firestore } = getFirebaseServices();
  
  // 1. Try User-specific Key
  if (userId) {
    try {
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
      console.warn(`User key fetch failed for ${userId}. Falling back to system defaults.`);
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
    throw new Error("AI CONFIG ERROR: No valid API key found. Please configure your key in Admin Settings.");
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
        "Authorization": `Bearer ${key.replace(/\s+/g, '')}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://quizpro.ai",
        "X-Title": "QuizPro AI Tutor"
      },
      credentials: 'omit', // Crucial to prevent accidental session cookie leakage to provider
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
      
      // Handle the specific "No cookie auth" error from Google/OpenRouter proxy
      if (message.includes("No cookie auth credentials found")) {
        throw new Error("AI PROVIDER ERROR: The model provider (Google) rejected the request due to missing session credentials. This is usually a temporary issue with the provider's proxy. Please try switching your Preferred Model to GPT-4o Mini in your AI Configuration.");
      }
      
      throw new Error(`AI ERROR (${response.status}): ${message}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("AI ERROR: Empty response returned from provider.");

    try {
      return JSON.parse(content);
    } catch (e) {
      return { answer: content, explanation: content, mindmap: "" };
    }
  } catch (error: any) {
    console.error("OpenRouter Fetch Failed:", error.message);
    throw error;
  }
}

export async function explainImageOpenRouter(imageDataUri: string, question: string, userId?: string) {
  const { key, model } = await getAIContext(userId);
  
  // Resilient model selection: prioritize vision-capable models
  let visionModel = model;
  const isVisionCapable = model.includes('gpt-4o') || 
                          model.includes('claude-3.5') || 
                          model.includes('gemini-1.5') || 
                          model.includes('vision');
                          
  if (!isVisionCapable) {
    visionModel = "openai/gpt-4o-mini"; // Fallback to a highly reliable vision model
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${key.replace(/\s+/g, '')}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://quizpro.ai",
        "X-Title": "QuizPro Vision"
      },
      credentials: 'omit',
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
        ],
        max_tokens: 1000 // Required for some vision models
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch (e) {
        throw new Error(`Vision API Error (${response.status}): ${errorText || "Unknown Error"}`);
      }
      
      const message = errorData.error?.message || "Image analysis failed.";
      
      if (message.includes("No cookie auth credentials found")) {
        throw new Error("AI PROVIDER ERROR: The model provider (Google) rejected the request due to missing session credentials. Try selecting a different vision model like 'GPT-4o Mini' in your settings.");
      }
      
      throw new Error(message);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "No explanation generated.";
    return { explanation: text, flowchart: text, answer: text }; 
  } catch (error: any) {
    console.error("OpenRouter Vision Request Failed:", error.message);
    throw error;
  }
}
