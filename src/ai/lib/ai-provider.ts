/**
 * @fileOverview Hardened AI Provider Bridge for OpenRouter.
 * Implements dynamic Firestore-only key resolution with zero reliance on Env variables.
 */
import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc } from 'firebase/firestore';

/**
 * Resolves the AI API Key dynamically from Firestore.
 * This is a server-side only operation ("use server").
 */
async function getAIContext(userId?: string) {
  const { firestore, firebaseApp } = getFirebaseServices();
  const projectId = firebaseApp.options.projectId;
  
  console.info(`[AI-DB-FETCH] --- Diagnostic Probe Start (Project: ${projectId}) ---`);

  // 1. DYNAMIC LOOKUP: User Workspace Key (Personal)
  if (userId) {
    try {
      const userRef = doc(firestore, 'users', userId);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const data = userSnap.data();
        const userKey = data.apiKey || data.api_key;
        if (userKey && typeof userKey === 'string' && userKey.trim().length > 10) {
          const trimmed = userKey.trim();
          console.info(`[AI-DB-FETCH] SUCCESS: Found User Key (...${trimmed.substring(trimmed.length - 4)})`);
          return { 
            key: trimmed, 
            model: data.preferredModel || "openai/gpt-4o-mini",
            source: 'User Workspace'
          };
        }
      }
    } catch (e: any) {
      console.warn(`[AI-DB-FETCH] User lookup diagnostic: ${e.message}`);
    }
  }

  // 2. DYNAMIC LOOKUP: Global Admin Key (Single Source of Truth)
  try {
    const globalPath = 'settings/ai';
    const globalRef = doc(firestore, globalPath);
    console.info(`[AI-DB-FETCH] Fetching Global Document: ${globalPath}`);
    const configSnap = await getDoc(globalRef);
    
    if (configSnap.exists()) {
      const data = configSnap.data();
      const availableFields = Object.keys(data);
      console.info(`[AI-DB-FETCH] Document Found. Fields present: [${availableFields.join(', ')}]`);
      
      const globalKey = data.apiKey || data.api_key || data.token; 
      
      if (globalKey && typeof globalKey === 'string' && globalKey.trim().length > 10) {
        const trimmed = globalKey.trim();
        console.info(`[AI-DB-FETCH] SUCCESS: Resolved Global Key from Firestore (...${trimmed.substring(trimmed.length - 4)})`);
        return { 
          key: trimmed, 
          model: data.preferredModel || "openai/gpt-4o-mini",
          source: 'Global Settings'
        };
      } else {
        console.error(`[AI-DB-FETCH] FATAL: Global document found but 'apiKey' field is missing or too short.`);
      }
    } else {
      console.error(`[AI-DB-FETCH] FATAL: Global document 'settings/ai' does not exist in Firestore.`);
    }
  } catch (e: any) {
    console.error(`[AI-DB-FETCH] CRITICAL ERROR during Firestore fetch: ${e.message}`);
  }

  // 3. NO KEY FOUND
  const errorMsg = "AI SERVICES UNAVAILABLE - NO KEY IN DATABASE. Admin: Please save your OpenRouter key in settings/ai.";
  console.error(`[AI-DB-FETCH] --- Diagnostic Probe End (FAILURE) ---`);
  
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
    const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (match && match[1]) {
      try { return JSON.parse(match[1].trim()); } catch (inner) {}
    }
    
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      try { 
        const rawJson = text.substring(firstBrace, lastBrace + 1);
        return JSON.parse(rawJson); 
      } catch (brace) {}
    }
    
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
      console.error(`[AI-BRIDGE] REJECTION (${response.status}): ${providerError}`);
      throw new Error(`AI PROVIDER REJECTED KEY: ${providerError}`);
    }

    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("AI ERROR: Empty response from provider.");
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
        throw new Error(`VISION AUTH ERROR: ${data.error?.message || response.statusText}`);
    }
    
    const text = data?.choices?.[0]?.message?.content || "No explanation generated.";
    return { explanation: text };
  } catch (error: any) {
    console.error("[AI-BRIDGE] Vision Failure:", error.message);
    throw error;
  }
}
