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
            model: data.preferredModel || "openai/gpt-4o-mini",
            source: 'User Workspace'
          };
        }
      }
    } catch (e) {
      console.warn("[AI-BRIDGE] User key lookup failed permissions or doc missing.");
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
          model: data.preferredModel || "openai/gpt-4o-mini",
          source: 'Global Settings'
        };
      }
    }
  } catch (e) {
    console.warn("[AI-BRIDGE] Global key lookup failed.");
  }

  // 3. Fallback to Environment
  const envKey = process.env.OPENROUTER_API_KEY || process.env.GEMINI_API_KEY;
  if (!envKey || envKey.length < 10) {
    throw new Error("AI SERVICES DOWN: No valid API key found. Please visit 'AI Workspace' in Settings to connect your key.");
  }

  return { 
    key: envKey.trim(), 
    model: process.env.PREFERRED_AI_MODEL || "openai/gpt-4o-mini",
    source: 'System Environment'
  };
}

/**
 * Robust JSON extraction from LLM text.
 * Handles markdown blocks and conversational noise.
 */
function extractJson(text: string) {
  try {
    // Attempt direct parse
    return JSON.parse(text);
  } catch (e) {
    // Attempt to find markdown code block
    const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (match && match[1]) {
      try { return JSON.parse(match[1].trim()); } catch (inner) {}
    }
    // Attempt to find raw braces
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      try { 
        const rawJson = text.substring(firstBrace, lastBrace + 1);
        return JSON.parse(rawJson); 
      } catch (brace) {}
    }
    throw new Error("AI response was malformed. Please try again.");
  }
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
      const errorMsg = data.error?.message || `Provider Error (Status: ${response.status})`;
      throw new Error(`AI AUTH ERROR (${source}): ${errorMsg}`);
    }

    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error(`AI ERROR (${source}): Received empty response from provider.`);
    }

    return extractJson(content);
  } catch (error: any) {
    console.error("[AI-BRIDGE] Execution Failure:", error.message);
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
        throw new Error(`AI AUTH ERROR (${source}): Vision failed. ${data.error?.message || ''}`);
    }
    
    const text = data?.choices?.[0]?.message?.content || "No explanation generated.";
    return { explanation: text };
  } catch (error: any) {
    console.error("[AI-BRIDGE] Vision Failure:", error.message);
    throw error;
  }
}