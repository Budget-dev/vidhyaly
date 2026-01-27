export interface NEETFlashcard {
  id?: string;
  exam: "NEET";
  subject: "Biology" | "Physics" | "Chemistry";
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
  difficulty: "Easy" | "Medium";
  isFree: boolean;
}
