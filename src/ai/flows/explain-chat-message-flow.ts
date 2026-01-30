'use server';
/**
 * @fileOverview An AI agent that explains a chat message using the stable v1 API.
 */

import { ai } from '@/ai/genkit';
import {
  ExplainChatMessageInputSchema,
  type ExplainChatMessageInput,
  ExplainChatMessageOutputSchema,
  type ExplainChatMessageOutput,
} from '@/lib/types';
import { callGeminiV1 } from '../lib/gemini-v1';

export const explainChatMessageFlow = ai.defineFlow(
  {
    name: 'explainChatMessageFlow',
    inputSchema: ExplainChatMessageInputSchema,
    outputSchema: ExplainChatMessageOutputSchema,
  },
  async (input: ExplainChatMessageInput): Promise<ExplainChatMessageOutput> => {
    const prompt = `You are an expert AI Tutor for NEET prep. 
    Explain this message from a study group chat simply and concisely (under 50 words).
    Subject: ${input.subject}
    Chapter: ${input.chapter}
    Message: "${input.messageText}"
    
    Return your response as a JSON object: {"explanation": "your explanation here"}`;

    const result = await callGeminiV1(prompt);
    return { explanation: result.explanation || result.answer };
  }
);
