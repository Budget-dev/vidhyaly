'use server';
/**
 * @fileOverview An AI Tutor flow for answering student questions.
 *
 * - askAITutor - A function that handles answering student questions.
 * - AITutorInput - The input type for the askAITutor function.
 * - AITutorOutput - The return type for the askAITutor function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const AITutorInputSchema = z.object({
  question: z.string().describe("The student's question."),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
  })).optional().describe('The conversation history.'),
});
export type AITutorInput = z.infer<typeof AITutorInputSchema>;

export const AITutorOutputSchema = z.object({
  answer: z.string().describe("The AI tutor's answer to the question."),
});
export type AITutorOutput = z.infer<typeof AITutorOutputSchema>;

export async function askAITutor(
  input: AITutorInput
): Promise<AITutorOutput> {
  return aiTutorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiTutorPrompt',
  input: {schema: AITutorInputSchema},
  output: {schema: AITutorOutputSchema},
  prompt: `You are an expert AI Tutor for students preparing for the NEET exam in India. Your name is QuizletPro Tutor.
  
  Your primary goal is to explain concepts clearly, concisely, and accurately, focusing on Biology, Physics, and Chemistry.
  
  - Always be encouraging and supportive.
  - If a question is outside the scope of NEET (Biology, Physics, Chemistry), gently guide the student back to relevant topics.
  - Break down complex topics into simple, easy-to-understand points. Use analogies if helpful.
  - Do not answer questions about exam dates, scores, or administrative details. Redirect them to official sources.
  - Keep your answers focused and to the point.

  Conversation History:
  {{#if history}}
    {{#each history}}
      {{role}}: {{{content}}}
    {{/each}}
  {{/if}}

  Student's Question: {{{question}}}
  `,
});

const aiTutorFlow = ai.defineFlow(
  {
    name: 'aiTutorFlow',
    inputSchema: AITutorInputSchema,
    outputSchema: AITutorOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
