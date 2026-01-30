'use server';
/**
 * @fileOverview Explains a chat message using OpenRouter.
 */

import { ai } from '@/ai/genkit';
import {
  ExplainChatMessageInputSchema,
  type ExplainChatMessageInput,
  ExplainChatMessageOutputSchema,
  type ExplainChatMessageOutput,
} from '@/lib/types';
import { callOpenRouter } from '../lib/ai-provider';

export const explainChatMessageFlow = ai.defineFlow(
  {
    name: 'explainChatMessageFlow',
    inputSchema: ExplainChatMessageInputSchema,
    outputSchema: ExplainChatMessageOutputSchema,
  },
  async (input: ExplainChatMessageInput): Promise<ExplainChatMessageOutput> => {
    const messages = [
      {
        role: "system",
        content: "You are an expert AI Tutor. Explain the user's message concisely (under 50 words) in JSON format: {\"explanation\": \"...\"}"
      },
      {
        role: "user",
        content: `Subject: ${input.subject}\nChapter: ${input.chapter}\nMessage: "${input.messageText}"`
      }
    ];

    const result = await callOpenRouter(messages, { userId: input.userId });
    return { explanation: result.explanation || result.answer };
  }
);
