
'use server';
/**
 * @fileOverview An AI agent that generates a flowchart from an image and a question.
 *
 * - generateFlowchartFromImageFlow - The Genkit flow definition.
 */

import {ai} from '@/ai/genkit';
import { gemini15Flash } from '@genkit-ai/google-genai';
import {
  GenerateFlowchartInputSchema,
  type GenerateFlowchartInput,
  GenerateFlowchartOutputSchema,
  type GenerateFlowchartOutput,
} from '@/lib/types';

const prompt = ai.definePrompt({
  name: 'generateFlowchartFromImagePrompt',
  input: {schema: GenerateFlowchartInputSchema},
  output: {schema: GenerateFlowchartOutputSchema},
  model: gemini15Flash,
  prompt: `You are an expert educational assistant. Your task is to analyze an image and a user's question, and then generate a clear, concise flowchart to explain the concept.

  The flowchart must be in Mermaid.js 'graph TD' (Top Down) syntax.

  User's Question: {{{question}}}
  Image: {{media url=imageDataUri}}

  Generate the Mermaid.js flowchart now.
  `,
});

export const generateFlowchartFromImageFlow = ai.defineFlow(
  {
    name: 'generateFlowchartFromImageFlow',
    inputSchema: GenerateFlowchartInputSchema,
    outputSchema: GenerateFlowchartOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
