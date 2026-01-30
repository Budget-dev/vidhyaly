
'use server';
/**
 * @fileOverview An AI agent that explains a chat message within the context of a study group.
 *
 * - explainChatMessageFlow - The Genkit flow definition.
 */

import {ai} from '@/ai/genkit';
import { gemini15Flash } from '@genkit-ai/google-genai';
import {
  ExplainChatMessageInputSchema,
  type ExplainChatMessageInput,
  ExplainChatMessageOutputSchema,
  type ExplainChatMessageOutput,
} from '@/lib/types';

const prompt = ai.definePrompt({
  name: 'explainChatMessagePrompt',
  input: {schema: ExplainChatMessageInputSchema},
  output: {schema: ExplainChatMessageOutputSchema},
  model: gemini15Flash,
  prompt: `You are an expert AI Tutor for students preparing for the NEET exam in India. Your role is to act as a helpful friend and teacher in a study group chat.

A student has requested an explanation for a message. Your task is to explain the concept in the message clearly and simply.

- **Be Conversational:** Talk like a friendly peer, not a robot.
- **Be Simple:** Break down complex ideas into easy-to-understand points. Use analogies if they help.
- **Be Focused:** The explanation must be relevant to the subject of **{{subject}}** and the chapter **"{{chapter}}"**.
- **Be Encouraging.**
- **Be Fast:** Keep your explanation concise and to the point, ideally under 50 words.

Here is the message you need to explain:
"{{{messageText}}}"

Provide a clear and concise explanation of the concept in this message.
`,
});

export const explainChatMessageFlow = ai.defineFlow(
  {
    name: 'explainChatMessageFlow',
    inputSchema: ExplainChatMessageInputSchema,
    outputSchema: ExplainChatMessageOutputSchema,
  },
  async (input: ExplainChatMessageInput): Promise<ExplainChatMessageOutput> => {
    const {output} = await prompt(input);
    return output!;
  }
);
