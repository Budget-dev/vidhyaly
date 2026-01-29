'use server';

import { generateWhiteboardLessonFlow } from '../flows/generate-whiteboard-lesson-flow';
import type {
  WhiteboardLessonInput,
  WhiteboardLessonOutput,
} from '@/lib/types';

export async function generateWhiteboardLesson(
  input: WhiteboardLessonInput
): Promise<WhiteboardLessonOutput> {
  return generateWhiteboardLessonFlow(input);
}
