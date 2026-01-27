'use server';
/**
 * @fileOverview An AI agent that answers questions about study guides.
 *
 * - answerQuestionsAboutStudyGuides - A function that handles answering questions about study guides.
 * - AnswerQuestionsAboutStudyGuidesInput - The input type for the answerQuestionsAboutStudyGuides function.
 * - AnswerQuestionsAboutStudyGuidesOutput - The return type for the answerQuestionsAboutStudyGuides function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerQuestionsAboutStudyGuidesInputSchema = z.object({
  studyGuideContent: z
    .string()
    .describe('The content of the study guide.'),
  question: z.string().describe('The question about the study guide.'),
});
export type AnswerQuestionsAboutStudyGuidesInput = z.infer<
  typeof AnswerQuestionsAboutStudyGuidesInputSchema
>;

const AnswerQuestionsAboutStudyGuidesOutputSchema = z.object({
  answer: z.string().describe('The answer to the question.'),
});
export type AnswerQuestionsAboutStudyGuidesOutput = z.infer<
  typeof AnswerQuestionsAboutStudyGuidesOutputSchema
>;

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
