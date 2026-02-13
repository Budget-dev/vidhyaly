'use server';
/**
 * @fileOverview An AI agent that generates a step-by-step whiteboard lesson.
 * This flow includes a caching mechanism to avoid re-generating existing lessons.
 */
import { ai } from '@/ai/genkit';
import {
  WhiteboardLessonInputSchema,
  WhiteboardLessonOutputSchema,
  type WhiteboardLessonOutput,
} from '@/lib/types';
import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { callOpenRouter } from '../lib/ai-provider';

const systemPrompt = `You are a professional classroom teacher teaching students using a large, clean whiteboard.
Your goal is to provide a structured, step-by-step explanation of a topic.

TEACHING STYLE:
- Imagine you are standing at the board.
- Write down key definitions, bullet points, and formulas.
- ALWAYS CENTER CONTENT: Use x: 50 for almost all text elements to ensure a clean central column.
- Use the SAFE CENTER width of the board (x: 20 to 80).
- Titles must be at the top center (x: 50, y: 10).
- The board supports scrolling! Feel free to use y values > 100 for long lessons.
- NEVER use x < 15 or x > 85.
- Content should appear logically from top to bottom.
- Use simple, clear language in your voice explanation.

TECHNICAL OUTPUT REQUIREMENTS:
- You must output ONLY valid JSON.
- For each step, provide:
  1. "voice": The spoken explanation for this specific part of the lesson.
  2. "elements": An array of visual items to appear on the board.
- "elements" can be "text" or "formula".
- Use "position" coordinates (x: 0-100, y: 0-100+) to place items on the board.
- Avoid overlapping elements.

JSON Structure:
{
  "lessonId": "string_id",
  "steps": [
    {
      "step": 1,
      "voice": "Hello students, today we are learning about...",
      "elements": [
        { "type": "text", "content": "Topic Title", "position": { "x": 50, "y": 10 } }
      ]
    }
  ]
}
`;

export const generateWhiteboardLessonFlow = ai.defineFlow(
  {
    name: 'generateWhiteboardLessonFlow',
    inputSchema: WhiteboardLessonInputSchema,
    outputSchema: WhiteboardLessonOutputSchema,
  },
  async (input): Promise<WhiteboardLessonOutput> => {
    const { firestore } = getFirebaseServices();
    
    // Standardize ID generation logic to match action and viewer
    const lessonId = `${input.subject}_${input.chapter}_${input.topic}`
      .toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^a-z0-9_]/g, '');
      
    const lessonRef = doc(firestore, 'lessons', lessonId);

    // 1. Check Firestore for a cached lesson
    const lessonSnap = await getDoc(lessonRef);
    if (lessonSnap.exists()) {
      const data = lessonSnap.data();
      return {
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : (data.createdAt || new Date().toISOString()),
      } as WhiteboardLessonOutput;
    }

    // 2. If not found, generate the lesson using OpenRouter bridge
    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Create a detailed step-by-step whiteboard lesson for: ${input.subject} - ${input.chapter} - ${input.topic}` }
    ];

    const result = await callOpenRouter(messages, { userId: input.userId });
    
    if (!result || !result.steps) {
      throw new Error("AI failed to generate lesson content. Please try again.");
    }
    
    const firestoreData = {
      ...result,
      lessonId: lessonId,
      createdAt: serverTimestamp(),
    };

    // 3. Save the newly generated lesson to Firestore
    await setDoc(lessonRef, firestoreData);

    // 4. Return serialized object
    return {
      ...result,
      lessonId: lessonId,
      createdAt: new Date().toISOString(),
    } as WhiteboardLessonOutput;
  }
);
