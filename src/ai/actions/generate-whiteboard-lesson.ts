'use server';
/**
 * @fileOverview An AI agent that generates a step-by-step whiteboard lesson.
 */
import {
  type WhiteboardLessonOutput,
} from '@/lib/types';
import { getFirebaseServices } from '@/firebase/config';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { callOpenRouter } from '../lib/ai-provider';

const systemPrompt = `You are a professional classroom teacher teaching students using a large, clean whiteboard.
Your goal is provide a structured, step-by-step explanation.

TEACHING STYLE:
- Write key definitions, bullet points, and formulas.
- ALWAYS CENTER CONTENT: Use x: 50 for text.
- Use simple language in your voice explanation.

TECHNICAL OUTPUT REQUIREMENTS:
- You must output ONLY valid JSON.
- Structure: {"steps": [{"step": 1, "voice": "...", "elements": [{"type": "text", "content": "...", "position": {"x": 50, "y": 10}}]}]}`;

export async function generateWhiteboardLesson(input: { subject: string; chapter: string; topic: string; userId?: string }): Promise<WhiteboardLessonOutput | { error: string }> {
  try {
    const { firestore } = getFirebaseServices();
    
    // Standardize ID generation logic to be perfectly consistent with the flow and viewer
    const lessonId = `${input.subject}_${input.chapter}_${input.topic}`
      .toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^a-z0-9_]/g, ''); // Ensure no special characters break document paths
      
    const lessonRef = doc(firestore, 'lessons', lessonId);

    console.info(`[WHITEBOARD-GEN] Request for Lesson ID: ${lessonId}`);

    // 1. Check Cache
    try {
      const lessonSnap = await getDoc(lessonRef);
      if (lessonSnap.exists()) {
        const data = lessonSnap.data();
        console.info(`[WHITEBOARD-GEN] Returning cached lesson for: ${lessonId}`);
        return {
          ...data,
          lessonId: lessonId,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : (data.createdAt || new Date().toISOString()),
        } as WhiteboardLessonOutput;
      }
    } catch (e) {
      console.warn(`[WHITEBOARD-GEN] Cache lookup warning: ${e.message}`);
    }

    // 2. Generate
    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Create a whiteboard lesson for: ${input.subject} - ${input.chapter} - ${input.topic}` }
    ];

    const result = await callOpenRouter(messages, { userId: input.userId });
    
    if (!result || !result.steps) {
      throw new Error("AI returned an invalid lesson format. Check your API key or token balance.");
    }
    
    const lessonData = {
      ...result,
      lessonId: lessonId,
      createdAt: new Date().toISOString(),
    };

    // 3. Persist
    try {
      await setDoc(lessonRef, {
        ...lessonData,
        createdAt: serverTimestamp(),
      });
      console.info(`[WHITEBOARD-GEN] Successfully saved new lesson: ${lessonId}`);
    } catch (e) {
      console.error(`[WHITEBOARD-GEN] Persistence error: ${e.message}`);
    }

    return lessonData as WhiteboardLessonOutput;
  } catch (error: any) {
    console.error("[WHITEBOARD-GEN] Error:", error.message);
    return { error: error.message || "Failed to generate lesson." };
  }
}
