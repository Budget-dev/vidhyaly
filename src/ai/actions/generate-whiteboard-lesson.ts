'use server';
/**
 * @fileOverview An AI agent that generates a step-by-step whiteboard lesson.
 * Handles generation and server-side caching to avoid client-side permission issues.
 */
import {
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
- ALWAYS CENTER CONTENT: Use x: 50 for almost all text elements to create a clean central column.
- Use the SAFE CENTER width of the board (x: 20 to 80).
- Place titles at the top (x: 50, y: 10).
- Distribute content vertically moving down the board (y: 20-150).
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

export async function generateWhiteboardLesson(input: { subject: string; chapter: string; topic: string; userId?: string }): Promise<WhiteboardLessonOutput> {
  try {
    const { firestore } = getFirebaseServices();
    const lessonId = `${input.subject}_${input.chapter}_${input.topic}`.toLowerCase().replace(/\s+/g, '_');
    const lessonRef = doc(firestore, 'lessons', lessonId);

    // 1. Check Firestore for a cached lesson
    try {
      const lessonSnap = await getDoc(lessonRef);
      if (lessonSnap.exists()) {
        const data = lessonSnap.data();
        return {
          ...data,
          lessonId: lessonId,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : (data.createdAt || new Date().toISOString()),
        } as WhiteboardLessonOutput;
      }
    } catch (cacheError) {
      console.warn("Cache check failed, proceeding with generation:", cacheError);
    }

    // 2. Generate using OpenRouter bridge with user context
    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Create a detailed step-by-step whiteboard lesson for: ${input.subject} - ${input.chapter} - ${input.topic}` }
    ];

    const result = await callOpenRouter(messages, { userId: input.userId });
    
    // Validate response structure
    if (!result || !result.steps) {
      console.error("Malformed AI Response:", result);
      throw new Error("The AI teaching node returned an invalid format. Please try again with a more specific topic.");
    }
    
    const lessonData = {
      ...result,
      lessonId: lessonId,
      createdAt: new Date().toISOString(),
    };

    // 3. Attempt to save to Firestore
    try {
      await setDoc(lessonRef, {
        ...lessonData,
        createdAt: serverTimestamp(),
      });
    } catch (saveError) {
      console.error("Failed to cache generated lesson:", saveError);
    }

    return lessonData as WhiteboardLessonOutput;
  } catch (error: any) {
    console.error("Server Action generateWhiteboardLesson Error:", error);
    // Ensure we surface the specific source of the error (e.g. User vs Env)
    throw new Error(error.message || "An unexpected error occurred in the academic network.");
  }
}