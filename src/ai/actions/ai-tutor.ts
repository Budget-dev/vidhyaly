'use server';

import { aiTutorFlow } from '../flows/ai-tutor-flow';
import type { AITutorInput, AITutorOutput } from '@/lib/types';

export async function askAITutor(
  input: AITutorInput
): Promise<AITutorOutput> {
  return aiTutorFlow(input);
}
