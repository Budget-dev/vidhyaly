
/**
 * @fileOverview LEGACY REDIRECT.
 * This file is deprecated and redirected to the OpenRouter provider.
 */
import { callOpenRouter, explainImageOpenRouter } from './ai-provider';

export const callGeminiV1 = async (prompt: string, history: any[] = []) => {
  const messages = [
    ...history.map(h => ({ role: h.role === 'user' ? 'user' : 'assistant', content: h.content })),
    { role: 'user', content: prompt }
  ];
  return callOpenRouter(messages);
};

export const explainImageV1 = explainImageOpenRouter;
export const listAvailableModels = async (key: string) => {
  return [{ id: 'openai/gpt-4o-mini' }, { id: 'google/gemini-flash-1.5' }, { id: 'anthropic/claude-3.5-sonnet' }];
};
