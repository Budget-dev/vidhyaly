/**
 * @fileOverview A robust, direct implementation of the Gemini API.
 * This implementation uses the v1beta endpoint to support 1.5-flash models,
 * which are required for multimodal tasks (image analysis) used in Smart Learn.
 */

const SUPPORTED_MODELS = ["gemini-1.5-flash", "gemini-pro"];

export async function callGeminiV1(prompt: string, history: any[] = []) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_APIKEY;
  
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment variables.");
  }

  // Defaulting to 1.5-flash for high performance and multimodal support
  const model = "gemini-1.5-flash";
  
  if (!SUPPORTED_MODELS.includes(model)) {
    throw new Error(`Model ${model} is not supported on this endpoint configuration.`);
  }

  // v1beta is required for gemini-1.5-flash in most regional configurations
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const contents = [
    ...history.map(h => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.content }]
    })),
    {
      role: "user",
      parts: [{ text: prompt }]
    }
  ];

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents,
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
      }
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    console.error("Gemini API Error:", errorData);
    throw new Error(errorData.error?.message || `API call failed with status ${response.status}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  
  if (!text) {
    throw new Error("Empty response from Gemini API.");
  }

  try {
    // Strip markdown JSON blocks if present
    const cleanText = text.replace(/```json|```/gi, '').trim();
    return JSON.parse(cleanText);
  } catch (e) {
    return { answer: text, mindmap: "" };
  }
}

export async function explainImageV1(imageDataUri: string, question: string) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_APIKEY;
  if (!apiKey) throw new Error("Missing API Key");

  // Using v1beta for reliable multimodal 1.5-flash access
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  const base64Data = imageDataUri.split(',')[1];
  const mimeType = imageDataUri.split(';')[0].split(':')[1];

  const payload = {
    contents: [{
      parts: [
        { text: question },
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Data
          }
        }
      ]
    }]
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || "Image explanation failed");
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "No explanation generated.";
  
  // Return consistent structure for multiple flows
  return { 
    explanation: text, 
    flowchart: text,
    answer: text
  }; 
}
