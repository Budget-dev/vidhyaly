'use server';

import { explainImageWithTextFlow } from '../flows/explain-image-with-text-flow';
import type {
  ExplainImageInput,
  ExplainImageOutput,
} from '@/lib/types';

export async function explainImageWithText(
  input: ExplainImageInput
): Promise<ExplainImageOutput> {
  return explainImageWithTextFlow(input);
}
