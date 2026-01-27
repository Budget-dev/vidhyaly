'use server';

import { generateFlashcardsFlow } from '../flows/generate-flashcards-from-text';
import type {
  GenerateFlashcardsInput,
  GenerateFlashcardsOutput,
} from '@/lib/types';

export async function generateFlashcards(
  input: GenerateFlashcardsInput
): Promise<GenerateFlashcardsOutput> {
  return generateFlashcardsFlow(input);
}
