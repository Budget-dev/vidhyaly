
/**
 * @fileOverview An AI agent that answers questions about study guides.
 *
 * - answerQuestionsAboutStudyGuidesFlow - The Genkit flow definition.
 */

import {ai} from '@/ai/genkit';
import { gemini15Flash } from '@genkit-ai/google-genai';
import {
  AnswerQuestionsAboutStudyGuidesInputSchema,
  type AnswerQuestionsAboutStudyGuidesInput,
  AnswerQuestionsAboutStudyGuidesOutputSchema,
  type AnswerQuestionsAboutStudyGuidesOutput,
} from '@/lib/types';

const answerQuestionsAboutStudyGuidesPrompt = ai.definePrompt({
  name: 'answerQuestionsAboutStudyGuidesPrompt',
  input: {schema: AnswerQuestionsAboutStudyGuidesInputSchema},
  output: {schema: AnswerQuestionsAboutStudyGuidesOutputSchema},
  model: gemini15Flash,
  prompt: `You are an AI tutor helping students understand study guide content. Use the following study guide to answer the student's question.\n\nStudy Guide Content: {{{studyGuideContent}}}\n\nQuestion: {{{question}}}\n\nAnswer: `,
});

export const answerQuestionsAboutStudyGuidesFlow = ai.defineFlow(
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
