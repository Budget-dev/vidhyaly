import { config } from 'dotenv';
config();

import '@/ai/flows/answer-questions-about-study-guides.ts';
import '@/ai/flows/generate-personalized-study-plan.ts';
import '@/ai/flows/generate-flashcards-from-text.ts';
import '@/ai/flows/ai-tutor-flow.ts';
import '@/ai/flows/generate-flowchart-from-image-flow.ts';
import '@/ai/flows/explain-image-with-text-flow.ts';
import '@/ai/flows/explain-chat-message-flow.ts';
import '@/ai/flows/generate-whiteboard-lesson-flow.ts';
import '@/ai/flows/text-to-speech-flow.ts';
