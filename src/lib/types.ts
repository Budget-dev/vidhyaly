
import { z } from 'zod';

export interface NEETFlashcard {
  id?: string;
  exam: "NEET";
  subject: "Biology" | "Physics" | "Chemistry";
  unit?: string;
  chapter: string;
  front: string;
  back: string;
  order: number;
  isFree: boolean;
}

export interface NEETMCQ {
  id?: string;
  exam: "NEET";
  subject: "Biology" | "Physics" | "Chemistry";
  chapter: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: "Easy" | "Medium" | "Hard";
  isFree: boolean;
}

export interface Chapter {
  id?: string;
  exam: "NEET";
  subject: string;
  unit?: string;
  chapterName: string;
  flashcardCount: number;
  mcqCount: number;
}

export interface StudyPDF {
  id: string;
  title: string;
  subject: string;
  url: string;
  uploadDate: any;
  description?: string;
}

export interface HighlightData {
  text: string;
  color: string;
  rects: {
    left: number;
    top: number;
    width: number;
    height: number;
  }[];
  timestamp: string;
  page: number;
}

export interface AnalyticsData {
    userId: string;
    mcqsAttempted: number;
    mcqsCorrect: number;
    flashcardsStudied: number;
    currentStreak: number;
    longestStreak: number;
    lastActivityDate: string;
    updatedAt: any; 
}

export interface GroupMessage {
  id?: string;
  userId: string;
  username: string;
  subject: string;
  chapter: string;
  text: string;
  timestamp: any; 
}

// Structured Mindmap Types
export const MindmapBranchSchema = z.object({
  title: z.string(),
  nodes: z.array(z.string()),
});

export const MindmapDataSchema = z.object({
  central: z.string(),
  branches: z.array(MindmapBranchSchema),
});

export type MindmapData = z.infer<typeof MindmapDataSchema>;

// AI Tutor Types
export const AITutorInputSchema = z.object({
  userId: z.string().optional(),
  question: z.string().describe("The student's question."),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
  })).optional().describe('The conversation history.'),
});
export type AITutorInput = z.infer<typeof AITutorInputSchema>;

export const AITutorOutputSchema = z.object({
  answer: z.string().describe("The AI tutor's answer to the question. This should be a clear, concise explanation."),
  mindmapData: MindmapDataSchema.optional().describe("A structured mindmap of the concept."),
});
export type AITutorOutput = z.infer<typeof AITutorOutputSchema>;

// Study Guide Q&A Types
export const AnswerQuestionsAboutStudyGuidesInputSchema = z.object({
  userId: z.string().optional(),
  studyGuideContent: z
    .string()
    .describe('The content of the study guide.'),
  question: z.string().describe('The question about the study guide.'),
});
export type AnswerQuestionsAboutStudyGuidesInput = z.infer<
  typeof AnswerQuestionsAboutStudyGuidesInputSchema
>;

export const AnswerQuestionsAboutStudyGuidesOutputSchema = z.object({
  answer: z.string().describe('The answer to the question.'),
});
export type AnswerQuestionsAboutStudyGuidesOutput = z.infer<
  typeof AnswerQuestionsAboutStudyGuidesOutputSchema
>;

// Flashcard Generation Types
export const GenerateFlashcardsInputSchema = z.object({
  userId: z.string().optional(),
  text: z.string().describe('The text to generate flashcards from.'),
  numberOfFlashcards: z
    .number()
    .default(5)
    .describe('The number of flashcards to generate.'),
});
export type GenerateFlashcardsInput = z.infer<typeof GenerateFlashcardsInputSchema>;

export const GenerateFlashcardsOutputSchema = z.object({
  flashcards: z.array(
    z.object({
      front: z.string().describe('The front of the flashcard.'),
      back: z.string().describe('The back of the flashcard.'),
    })
  ),
});
export type GenerateFlashcardsOutput = z.infer<typeof GenerateFlashcardsOutputSchema>;

// Personalized Study Plan Types
export const GeneratePersonalizedStudyPlanInputSchema = z.object({
  userId: z.string().optional(),
  flashcards: z.array(z.string()).describe('An array of flashcard content.'),
  learningGoals: z.string().describe('The user-defined learning goals.'),
});
export type GeneratePersonalizedStudyPlanInput = z.infer<typeof GeneratePersonalizedStudyPlanInputSchema>;

export const GeneratePersonalizedStudyPlanOutputSchema = z.object({
  studyPlan: z.string().describe('A personalized study plan.'),
});
export type GeneratePersonalizedStudyPlanOutput = z.infer<typeof GeneratePersonalizedStudyPlanOutputSchema>;

// Smart Learn Flowchart Generation
export const GenerateFlowchartInputSchema = z.object({
  userId: z.string().optional(),
  question: z.string().describe("The user's question about the image/document."),
  imageDataUri: z
    .string()
    .describe(
      "An image of the content to be turned into a flowchart, as a data URI."
    ),
});
export type GenerateFlowchartInput = z.infer<typeof GenerateFlowchartInputSchema>;

export const GenerateFlowchartOutputSchema = z.object({
  flowchart: z.string().describe("A flowchart in Mermaid.js syntax (graph TD)."),
});
export type GenerateFlowchartOutput = z.infer<typeof GenerateFlowchartOutputSchema>;

// Smart Learn Image Explanation
export const ExplainImageInputSchema = GenerateFlowchartInputSchema;
export type ExplainImageInput = z.infer<typeof ExplainImageInputSchema>;

export const ExplainImageOutputSchema = z.object({
  explanation: z.string().describe("A text-based explanation for the user's question about the image."),
});
export type ExplainImageOutput = z.infer<typeof ExplainImageOutputSchema>;

// Group Study Chat AI Explanation
export const ExplainChatMessageInputSchema = z.object({
  userId: z.string().optional(),
  subject: z.string().describe("The subject of the chat (e.g., 'Biology')."),
  chapter: z.string().describe("The chapter being discussed."),
  messageText: z.string().describe("The text of the message to be explained."),
});
export type ExplainChatMessageInput = z.infer<typeof ExplainChatMessageInputSchema>;

export const ExplainChatMessageOutputSchema = z.object({
  explanation: z.string().describe("The AI-generated explanation of the message concept."),
});
export type ExplainChatMessageOutput = z.infer<typeof ExplainChatMessageOutputSchema>;

// Whiteboard Lesson Generation
export const WhiteboardLessonInputSchema = z.object({
  userId: z.string().optional(),
  subject: z.string(),
  chapter: z.string(),
  topic: z.string(),
});
export type WhiteboardLessonInput = z.infer<typeof WhiteboardLessonInputSchema>;

export const WhiteboardElementSchema = z.object({
    type: z.enum(['text', 'formula']),
    content: z.string().optional(),
    latex: z.string().optional(),
    position: z.object({
        x: z.number(),
        y: z.number(),
    }),
});
export type WhiteboardElement = z.infer<typeof WhiteboardElementSchema>;


const WhiteboardStepSchema = z.object({
    step: z.number(),
    voice: z.string(),
    elements: z.array(WhiteboardElementSchema),
});

export const WhiteboardLessonOutputSchema = z.object({
  lessonId: z.string(),
  steps: z.array(WhiteboardStepSchema),
  createdAt: z.any().optional(),
});
export type WhiteboardLessonOutput = z.infer<typeof WhiteboardLessonOutputSchema>;

export interface UserProgress {
  id?: string;
  lessonId: string;
  currentStep: number;
  completed: boolean;
  lastUpdated: any; 
}
