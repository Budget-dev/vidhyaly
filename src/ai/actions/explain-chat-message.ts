'use server';

import { explainChatMessageFlow } from '../flows/explain-chat-message-flow';
import type {
  ExplainChatMessageInput,
  ExplainChatMessageOutput,
} from '@/lib/types';

export async function explainChatMessage(
  input: ExplainChatMessageInput
): Promise<ExplainChatMessageOutput> {
  return explainChatMessageFlow(input);
}
