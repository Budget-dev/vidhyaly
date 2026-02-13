/**
 * @fileOverview An AI agent that answers questions about study guides via OpenRouter.
 */

import { ai } from '@/ai/genkit';
import {
  AnswerQuestionsAboutStudyGuidesInputSchema,
  type AnswerQuestionsAboutStudyGuidesInput,
  AnswerQuestionsAboutStudyGuidesOutputSchema,
  type AnswerQuestionsAboutStudyGuidesOutput,
} from '@/lib/types';
import { callOpenRouter } from '../lib/ai-provider';

export const answerQuestionsAboutStudyGuidesFlow = ai.defineFlow(
  {
    name: 'answerQuestionsAboutStudyGuidesFlow',
    inputSchema: AnswerQuestionsAboutStudyGuidesInputSchema,
    outputSchema: AnswerQuestionsAboutStudyGuidesOutputSchema,
  },
  async input => {
    const messages = [
      {
        role: "system",
        content: "You are an AI tutor helping students understand study guide content. Use the provided study guide to answer the student's question accurately in JSON format: {\"answer\": \"...\"}"
      },
      {
        role: "user",
        content: `Study Guide Content: ${input.studyGuideContent}\n\nQuestion: ${input.question}`
      }
    ];

    const result = await callOpenRouter(messages, { userId: input.userId });
    return { answer: result.answer || result.explanation || "I could not generate an answer based on the provided guide." } as AnswerQuestionsAboutStudyGuidesOutput;
  }
);
