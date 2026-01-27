'use server';

import { answerQuestionsAboutStudyGuidesFlow } from '../flows/answer-questions-about-study-guides';
import type {
  AnswerQuestionsAboutStudyGuidesInput,
  AnswerQuestionsAboutStudyGuidesOutput,
} from '@/lib/types';

export async function answerQuestionsAboutStudyGuides(
  input: AnswerQuestionsAboutStudyGuidesInput
): Promise<AnswerQuestionsAboutStudyGuidesOutput> {
  return answerQuestionsAboutStudyGuidesFlow(input);
}
