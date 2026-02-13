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
  
  console.info(`[AI-BRIDGE] Resolving AI context for Project: ${projectId}`);

  // 1. Try User-specific Key (AI Workspace)
  if (userId) {
    try {
      const userSnap = await getDoc(doc(firestore, 'users', userId));
      if (userSnap.exists()) {
        const data = userSnap.data();
        // Check standard 'apiKey' first, then legacy field names
        const userKey = data.apiKey || data.geminiApiKey || data.openRouterKey || data.api_key;
        if (userKey && typeof userKey === 'string' && userKey.trim().length > 10) {
          console.info(`[AI-BRIDGE] Priority 1: Using User Workspace Key for user: ${userId}`);
          return { 
            key: userKey.trim(), 
            model: data.preferredModel || "openai/gpt-4o-mini",
            source: 'User Workspace'
          };
        }
      }
    } catch (e: any) {
      console.warn(`[AI-BRIDGE] User key lookup failed or skipped: ${e.message}`);
    }
  }

  // 2. Try Admin Global Key (Settings > AI Manager) - Platform Source of Truth
  try {
    const configSnap = await getDoc(doc(firestore, 'settings', 'ai'));
    if (configSnap.exists()) {
      const data = configSnap.data();
      // Check standard 'apiKey' first
      const globalKey = data.apiKey || data.geminiApiKey || data.api_key || data.openRouterKey; 
      if (globalKey && globalKey.trim().length > 10) {
        console.info("[AI-BRIDGE] Priority 2: Using Global Platform Key from Firestore (settings/ai)");
        return { 
          key: globalKey.trim(), 
          model: data.preferredModel || "openai/gpt-4o-mini",
          source: 'Global Settings'
        };
      }
    } else {
      console.warn("[AI-BRIDGE] Global settings document 'settings/ai' not found.");
    }
  } catch (e: any) {
    console.error(`[AI-BRIDGE] Global key lookup error: ${e.message}`);
  }

  // 3. Fallback to Environment Variables (Local Dev / CI)
  const envKey = 
    process.env.OPENROUTER_API_KEY || 
    process.env.GEMINI_API_KEY || 
    process.env.GOOGLE_GENAI_APIKEY ||
    process.env.NEXT_PUBLIC_GEMINI_API_KEY ||
    process.env.API_KEY;

  if (envKey && envKey.length > 10) {
    console.info(`[AI-BRIDGE] Priority 3: Using System Environment Variable (${envKey.substring(0, 6)}...)`);
    return { 
      key: envKey.trim(), 
      model: process.env.PREFERRED_AI_MODEL || "openai/gpt-4o-mini",
      source: 'System Environment'
    };
  }

  // FATAL: No key found anywhere
  const errorMsg = `AI SERVICES UNAVAILABLE: No API key detected in Project [${projectId}]. Please save an OpenRouter key in Admin Workspace (settings/ai) or set OPENROUTER_API_KEY environment variable.`;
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
    // Attempt 1: Direct parse
    return JSON.parse(text);
  } catch (e) {
    // Attempt 2: Extract from markdown code blocks
    const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (match && match[1]) {
      try { return JSON.parse(match[1].trim()); } catch (inner) {}
    }
    
    // Attempt 3: Find the first { and last }
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      try { 
        const rawJson = text.substring(firstBrace, lastBrace + 1);
        return JSON.parse(rawJson); 
      } catch (brace) {}
    }
    
    console.warn("[AI-BRIDGE] Failed to parse JSON, returning text as conversational answer.");
    return { answer: text };
  }
}

/**
 * Main execution bridge for OpenRouter inference.
 */
export async function callOpenRouter(messages: any[], options?: { model?: string; userId?: string }) {
  const context = await getAIContext(options?.userId);
  if (context.error) throw new Error(context.error);
  
  const targetModel = options?.model || context.model;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${context.key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://vidhyaly.com",
        "X-Title": "Vidhyaly Academic Platform"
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
      const errorMsg = data.error?.message || `Provider Error (${response.status})`;
      throw new Error(`AI AUTH ERROR (${context.source}): ${errorMsg}`);
    }

    const content = data?.choices?.[0]?.message?.content;
    if (!content) throw new Error(`AI ERROR (${context.source}): Empty response from provider.`);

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
  // Force vision-capable model if current preference doesn't support it
  if (!context.model.includes('gpt-4o') && !context.model.includes('claude-3') && !context.model.includes('gemini-1.5')) {
    visionModel = "google/gemini-flash-1.5";
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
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
        throw new Error(`AI AUTH ERROR (${context.source}): Vision failed. ${data.error?.message || ''}`);
    }
    
    const text = data?.choices?.[0]?.message?.content || "No explanation generated.";
    return { explanation: text };
  } catch (error: any) {
    console.error("[AI-BRIDGE] Vision Failure:", error.message);
    throw error;
  }
}
