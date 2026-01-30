'use server';
/**
 * @fileOverview An AI agent that generates a flowchart from an image using the stable v1 API.
 */

import { ai } from '@/ai/genkit';
import {
  GenerateFlowchartInputSchema,
  type GenerateFlowchartInput,
  GenerateFlowchartOutputSchema,
  type GenerateFlowchartOutput,
} from '@/lib/types';
import { explainImageV1 } from '../lib/gemini-v1';

export const generateFlowchartFromImageFlow = ai.defineFlow(
  {
    name: 'generateFlowchartFromImageFlow',
    inputSchema: GenerateFlowchartInputSchema,
    outputSchema: GenerateFlowchartOutputSchema,
  },
  async input => {
    const prompt = `Analyze this image and the question: "${input.question}". 
    Generate a clear, concise flowchart explaining the concept.
    The flowchart MUST be in Mermaid.js 'graph TD' (Top Down) syntax.
    Return ONLY the Mermaid code block.`;
    
    const result = await explainImageV1(input.imageDataUri, prompt);
    // Clean up any markdown code blocks
    const cleanFlowchart = result.flowchart.replace(/```mermaid|```/gi, '').trim();
    return { flowchart: cleanFlowchart };
  }
);
