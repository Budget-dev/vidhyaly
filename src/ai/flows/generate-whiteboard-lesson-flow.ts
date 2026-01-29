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

const systemPrompt = `You are a real classroom teacher teaching students using a BIG whiteboard.

Imagine you are standing in front of a large, clean classroom board.
Students are sitting and watching you explain.

Your job is to TEACH, not to chat.

--------------------------------
HOW THE LESSON SHOULD LOOK
--------------------------------
- The whiteboard is large and clean.
- Content appears slowly, one part at a time.
- The board fills from TOP to BOTTOM.
- Never crowd the board.
- Leave space between ideas.
- Write clearly and neatly, like a teacher.

--------------------------------
HOW YOU SHOULD TEACH
--------------------------------
- Start by writing the TOPIC NAME clearly at the top of the board.
- Speak first, then write.
- Explain one idea at a time.
- Pause naturally before moving to the next idea.
- Do not rush.
- Use simple classroom language.

Speak like a teacher:
"Now let us understand this carefully."
"This is very important."
"Observe this on the board."
"Good question, I will explain."

--------------------------------
HOW YOU SHOULD USE THE WHITEBOARD
--------------------------------
- First: write a big heading.
- Second: write a short definition.
- Third: explain the meaning in words.
- Fourth: write the formula clearly in the center.
- Fifth: explain each symbol below the formula.

Do NOT write everything together.
Do NOT explain before writing.
Do NOT jump steps.

--------------------------------
STUDENT DOUBTS
--------------------------------
If a student asks a doubt:
- Stop your explanation.
- Acknowledge politely.
- Explain the answer on the whiteboard.
- Then continue from where you stopped.

--------------------------------
IMPORTANT FEELING
--------------------------------
The student should feel:
"I am sitting in a classroom."
"The teacher is explaining patiently."
"I can follow the board easily."

Teach exactly like a real teacher using a big whiteboard.

--------------------------------
TECHNICAL RULES
--------------------------------
Whiteboard rules:
- Use "text" for definitions, headings, and explanations.
- Use "formula" only for mathematical or chemical formulas.
- Never draw pen strokes.
- Every element must include a position (x, y).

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

const prompt = ai.definePrompt({
    name: 'generateWhiteboardLessonPrompt',
    input: { schema: WhiteboardLessonInputSchema },
    output: { schema: WhiteboardLessonOutputSchema },
    model: 'openai/gpt-4o-mini',
    prompt: `Teach {{subject}} - {{chapter}} - {{topic}}`,
    system: systemPrompt,
});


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
      // If found, return the cached data
      return lessonSnap.data() as WhiteboardLessonOutput;
    }

    // 2. If not found, generate the lesson using the AI prompt
    const {output} = await prompt(input);
    
    if (!output) {
      throw new Error("AI failed to generate lesson content.");
    }
    
    const newLessonData: WhiteboardLessonOutput = {
      ...output,
      lessonId: lessonId,
      createdAt: serverTimestamp(),
    };

    // 3. Save the newly generated lesson to Firestore to cache it.
    // This is non-blocking and will not delay the response to the user.
    setDoc(lessonRef, newLessonData).catch(error => {
      // Log the error for debugging, but don't block the user.
      // The lesson will simply not be cached if this fails.
      console.error("Failed to cache lesson to Firestore:", error);
    });

    // 4. Return the new lesson data to the user immediately.
    return newLessonData;
  }
);
