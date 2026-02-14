/**
 * @fileOverview Sanitized AI Provider Bridge for OpenRouter.
 * Implements strict header isolation and prioritized key resolution.
 */
import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc } from 'firebase/firestore';

/**
 * Resolves the AI API Key using a strictly defined priority:
 * 1. User Workspace Key (Personal billing)
 * 2. Global Settings Key (Community billing - Source of Truth)
 * 3. Environment Variable (System fallback)
 */
async function getAIContext(userId?: string) {
  const { firestore, firebaseApp } = getFirebaseServices();
  const projectId = firebaseApp.options.projectId;
  
  console.info(`[AI-BRIDGE] Resolving credentials for Project: ${projectId}`);

  // 1. Try User-specific Key (Personal Workspace)
  if (userId) {
    try {
      const userSnap = await getDoc(doc(firestore, 'users', userId));
      if (userSnap.exists()) {
        const data = userSnap.data();
        // Check all common field variations
        const userKey = data.apiKey || data.openRouterKey || data.api_key || data.geminiApiKey || data.token;
        if (userKey && typeof userKey === 'string' && userKey.trim().length > 10) {
          const trimmed = userKey.trim();
          console.info(`[AI-BRIDGE] SUCCESS: Using User Workspace Key (...${trimmed.substring(trimmed.length - 4)})`);
          return { 
            key: trimmed, 
            model: data.preferredModel || "openai/gpt-4o-mini",
            source: 'User Workspace'
          };
        }
      }
    } catch (e: any) {
      console.warn(`[AI-BRIDGE] User key lookup skipped: ${e.message}`);
    }
  }

  // 2. Try Admin Global Key (Admin Workspace > settings/ai)
  try {
    const globalRef = doc(firestore, 'settings', 'ai');
    const configSnap = await getDoc(globalRef);
    
    if (configSnap.exists()) {
      const data = configSnap.data();
      console.info(`[AI-BRIDGE] Global document found at '${globalRef.path}'. Fields: ${Object.keys(data).join(', ')}`);
      
      // Look for any field that looks like an API key
      const globalKey = data.apiKey || data.api_key || data.openRouterKey || data.geminiApiKey || data.token; 
      
      if (globalKey && typeof globalKey === 'string' && globalKey.trim().length > 10) {
        const trimmed = globalKey.trim();
        console.info(`[AI-BRIDGE] SUCCESS: Resolved Global Key from Firestore (...${trimmed.substring(trimmed.length - 4)})`);
        return { 
          key: trimmed, 
          model: data.preferredModel || "openai/gpt-4o-mini",
          source: 'Global Settings'
        };
      } else {
        console.warn(`[AI-BRIDGE] Global document found but 'apiKey' field is missing or invalid.`);
      }
    } else {
      console.warn(`[AI-BRIDGE] Global document 'settings/ai' NOT FOUND in project '${projectId}'.`);
    }
  } catch (e: any) {
    console.error(`[AI-BRIDGE] Global fetch error: ${e.message}`);
  }

  // 3. Fallback to Environment Variables
  const envKey = 
    process.env.OPENROUTER_API_KEY || 
    process.env.API_KEY ||
    process.env.OPENROUTER_TOKEN ||
    process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;

  if (envKey && envKey.length > 10) {
    console.info(`[AI-BRIDGE] SUCCESS: Using System Environment Variable`);
    return { 
      key: envKey.trim(), 
      model: process.env.PREFERRED_AI_MODEL || "openai/gpt-4o-mini",
      source: 'System Environment'
    };
  }

  // FATAL: No key found
  const errorMsg = `AI SERVICES UNAVAILABLE: No valid API key detected in Firestore (settings/ai) or Env variables for project '${projectId}'.`;
  console.error(`[AI-BRIDGE] FATAL: ${errorMsg}`);
  
  return { 
    key: '', 
    model: "openai/gpt-4o-mini",
    source: 'None',
    error: errorMsg
  };
}

/**
 * Robust JSON extraction from LLM text.
 */
function extractJson(text: string) {
  if (!text) return null;
  
  try {
    return JSON.parse(text);
  } catch (e) {
    // Try to extract from markdown code blocks
    const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (match && match[1]) {
      try { return JSON.parse(match[1].trim()); } catch (inner) {}
    }
    
    // Fallback: try to find the first { and last }
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      try { 
        const rawJson = text.substring(firstBrace, lastBrace + 1);
        return JSON.parse(rawJson); 
      } catch (brace) {}
    }
    
    // If all else fails, return as a conversational answer
    return { answer: text };
  }
}

/**
 * Main execution bridge for OpenRouter inference.
 */
export async function callOpenRouter(messages: any[], options?: { model?: string; userId?: string }) {
  const context = await getAIContext(options?.userId);
  if (context.error) {
    throw new Error(context.error);
  }
  
  const targetModel = options?.model || context.model;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${context.key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://vidhyaly.com",
        "X-Title": "Vidhyaly Platform"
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
      const providerError = data.error?.message || `Status ${response.status}`;
      throw new Error(`AI PROVIDER REJECTED KEY (${context.source}): ${providerError}`);
    }

    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error(`AI ERROR (${context.source}): Empty response from OpenRouter.`);
    }

    return extractJson(content);
  } catch (error: any) {
    console.error("[AI-BRIDGE] Execution Failure:", error.message);
    throw error;
  }
}

/**
 * Specialized vision bridge for image analysis.
 */
export async function explainImageOpenRouter(imageDataUri: string, question: string, userId?: string) {
  const context = await getAIContext(userId);
  if (context.error) throw new Error(context.error);
  
  let visionModel = context.model;
  // Ensure we use a vision-capable model if the preferred one isn't
  if (!context.model.includes('gpt-4o') && !context.model.includes('claude-3') && !context.model.includes('gemini-1.5')) {
    visionModel = "google/gemini-flash-1.5";
  }

  try {
    const response = await fetch("https://openrouter.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${context.key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://vidhyaly.com",
        "X-Title": "Vidhyaly Vision Engine"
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
        throw new Error(`VISION AUTH ERROR (${context.source}): ${data.error?.message || response.statusText}`);
    }
    
    const text = data?.choices?.[0]?.message?.content || "No explanation generated.";
    return { explanation: text };
  } catch (error: any) {
    console.error("[AI-BRIDGE] Vision Failure:", error.message);
    throw error;
  }
}
