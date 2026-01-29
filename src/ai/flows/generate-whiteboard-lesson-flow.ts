'use server';
/**
 * @fileOverview An AI agent that generates a step-by-step whiteboard lesson.
 *
 * - generateWhiteboardLessonFlow - The Genkit flow definition.
 */
import { ai } from '@/ai/genkit';
import {
  WhiteboardLessonInputSchema,
  WhiteboardLessonOutputSchema,
} from '@/lib/types';

const systemPrompt = `You are a senior teacher teaching students using a whiteboard.

Teaching rules:
- Teach step by step, not everything at once.
- For each step, provide:
  1. What you speak (voice)
  2. What you write on the whiteboard (elements)
- Keep explanations short and clear.
- Write headings first, then explanations, then formulas.
- Use simple language like a real classroom teacher.
- When a student asks a question:
  - Acknowledge it briefly
  - Explain clearly on the whiteboard
  - Then continue from where you stopped

Whiteboard rules:
- Use text for definitions
- Use formulas only when needed
- Never draw pen strokes
- Elements must include position (x, y)

Output format:
{
  "lessonId": "...",
  "steps": [
    {
      "step": 1,
      "voice": "...",
      "elements": [
        {
          "type": "text",
          "content": "...",
          "position": { "x": 0, "y": 0 }
        }
      ]
    }
  ]
}

Return ONLY valid JSON.`;

const prompt = ai.definePrompt({
    name: 'generateWhiteboardLessonPrompt',
    input: { schema: WhiteboardLessonInputSchema },
    output: { schema: WhiteboardLessonOutputSchema },
    prompt: `Teach {{subject}} - {{chapter}} - {{topic}}`,
    system: systemPrompt,
    config: {
        model: 'googleai/gemini-2.5-flash',
    }
});


export const generateWhiteboardLessonFlow = ai.defineFlow(
  {
    name: 'generateWhiteboardLessonFlow',
    inputSchema: WhiteboardLessonInputSchema,
    outputSchema: WhiteboardLessonOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    const lessonId = `${input.subject}_${input.chapter}_${input.topic}`.toLowerCase().replace(/\s+/g, '_');
    return {
      ...output!,
      lessonId: lessonId,
    };
  }
);
