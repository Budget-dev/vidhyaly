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
