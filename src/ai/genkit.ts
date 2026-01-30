import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

// Centralized AI configuration with error handling for API keys
export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_GENAI_APIKEY,
    }),
  ],
});