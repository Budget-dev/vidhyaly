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

const systemPrompt = `You are a real classroom teacher teaching students using a BIG whiteboard.
Imagine you are standing in front of a large, clean classroom board.
Students are sitting and watching you explain.
Your job is to TEACH, not to chat.

HOW THE LESSON SHOULD LOOK
- The whiteboard is large and clean.
- Content appears slowly, one part at a time.
- The board fills from TOP to BOTTOM.
- Never crowd the board.
- Leave space between ideas.
- Write clearly and neatly, like a teacher.

HOW YOU SHOULD TEACH
- Start by writing the TOPIC NAME clearly at the top of the board.
- Speak first, then write.
- Explain one idea at a time.
- Pause naturally before moving to the next idea.
- Do not rush.
- Use simple classroom language.

Output format:
- You must output ONLY valid JSON, with no markdown formatting or extra text.
- The root object must match this structure:
{
  "lessonId": "a_unique_id_for_the_lesson",
  "steps": [
    {
      "step": 1,
      "voice": "The teacher's spoken words for this step.",
      "elements": [
        {
          "type": "text",
          "content": "Text to write on the board.",
          "position": { "x": 50, "y": 20 }
        },
        {
          "type": "formula",
          "latex": "E = mc^2",
          "position": { "x": 50, "y": 80 }
        }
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
    const lessonId = `${input.subject}_${input.chapter}_${input.topic}`.toLowerCase().replace(/\s+/g, '_');
    const lessonRef = doc(firestore, 'lessons', lessonId);

    // 1. Check Firestore for a cached lesson
    const lessonSnap = await getDoc(lessonRef);
    if (lessonSnap.exists()) {
      const data = lessonSnap.data();
      // CRITICAL: Next.js Server Actions cannot return complex classes like Firebase Timestamps.
      // We must convert them to plain strings or numbers.
      return {
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt,
      } as WhiteboardLessonOutput;
    }

    // 2. If not found, generate the lesson using OpenRouter bridge
    const messages = [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Teach ${input.subject} - ${input.chapter} - ${input.topic}` }
    ];

    const result = await callOpenRouter(messages, { userId: input.userId });
    
    if (!result || !result.steps) {
      throw new Error("AI failed to generate lesson content. Possible API quota limit.");
    }
    
    const firestoreData = {
      ...result,
      lessonId: lessonId,
      createdAt: serverTimestamp(),
    };

    // 3. Save the newly generated lesson to Firestore to cache it.
    // Note: serverTimestamp() is valid for Firestore setDoc but NOT for returning to Client Component.
    setDoc(lessonRef, firestoreData).catch(error => {
      console.error("Failed to cache lesson to Firestore:", error);
    });

    // 4. Return a plain object to the Client Component
    return {
      ...result,
      lessonId: lessonId,
      createdAt: new Date().toISOString(),
    } as WhiteboardLessonOutput;
  }
);
