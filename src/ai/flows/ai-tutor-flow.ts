'use server';
/**
 * @fileOverview An AI Tutor flow for answering student questions.
 *
 * - askAITutor - A function that handles answering student questions.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { textToSpeech } from './text-to-speech-flow';
import { AITutorInputSchema, type AITutorInput, AITutorOutputSchema, type AITutorOutput } from '@/lib/types';


export async function askAITutor(
  input: AITutorInput
): Promise<AITutorOutput> {
  return aiTutorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiTutorPrompt',
  input: {schema: AITutorInputSchema},
  // We only ask the model for the text answer. The audio is generated in the flow.
  output: {schema: z.object({ answer: AITutorOutputSchema.shape.answer })},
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
    // 1. Generate the text answer from the LLM.
    const {output} = await prompt(input);
    const textAnswer = output!.answer;

    // 2. Convert the text answer to speech.
    const ttsResponse = await textToSpeech(textAnswer);
    const audioDataUri = ttsResponse.media;

    // 3. Return both the text and the audio.
    return {
      answer: textAnswer,
      audio: audioDataUri,
    };
  }
);
