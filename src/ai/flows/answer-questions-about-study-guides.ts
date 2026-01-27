'use server';
/**
 * @fileOverview An AI agent that answers questions about study guides.
 *
 * - answerQuestionsAboutStudyGuides - A function that handles answering questions about study guides.
 */

import {ai} from '@/ai/genkit';
import {
  AnswerQuestionsAboutStudyGuidesInputSchema,
  type AnswerQuestionsAboutStudyGuidesInput,
  AnswerQuestionsAboutStudyGuidesOutputSchema,
  type AnswerQuestionsAboutStudyGuidesOutput,
} from '@/lib/types';


export async function answerQuestionsAboutStudyGuides(
  input: AnswerQuestionsAboutStudyGuidesInput
): Promise<AnswerQuestionsAboutStudyGuidesOutput> {
  return answerQuestionsAboutStudyGuidesFlow(input);
}

const answerQuestionsAboutStudyGuidesPrompt = ai.definePrompt({
  name: 'answerQuestionsAboutStudyGuidesPrompt',
  input: {schema: AnswerQuestionsAboutStudyGuidesInputSchema},
  output: {schema: AnswerQuestionsAboutStudyGuidesOutputSchema},
  prompt: `You are an AI tutor helping students understand study guide content. Use the following study guide to answer the student's question.\n\nStudy Guide Content: {{{studyGuideContent}}}\n\nQuestion: {{{question}}}\n\nAnswer: `,
});

const answerQuestionsAboutStudyGuidesFlow = ai.defineFlow(
  {
    name: 'answerQuestionsAboutStudyGuidesFlow',
    inputSchema: AnswerQuestionsAboutStudyGuidesInputSchema,
    outputSchema: AnswerQuestionsAboutStudyGuidesOutputSchema,
  },
  async input => {
    const {output} = await answerQuestionsAboutStudyGuidesPrompt(input);
    return output!;
  }
);
