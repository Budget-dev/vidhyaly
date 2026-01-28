import { NEETFlashcard } from '@/lib/types';

export const neetBiologyFlashcards: Omit<NEETFlashcard, 'id'>[] = [
  {
    exam: "NEET",
    subject: "Biology",
    chapter: "Cell Structure and Function",
    front: "What is the main difference between prokaryotic and eukaryotic cells?",
    back: "Eukaryotic cells have a membrane-bound nucleus and organelles, while prokaryotic cells do not.",
    order: 1,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Biology",
    chapter: "Cell Structure and Function",
    front: "What is the function of mitochondria?",
    back: "Mitochondria are the sites of aerobic respiration, producing ATP. They are known as the 'powerhouses' of the cell.",
    order: 2,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Biology",
    chapter: "Cell Structure and Function",
    front: "What is the function of the ribosome?",
    back: "Ribosomes are responsible for protein synthesis (translation).",
    order: 3,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Biology",
    chapter: "Genetics and Evolution",
    front: "Who is known as the father of genetics?",
    back: "Gregor Mendel, for his experiments on pea plants.",
    order: 1,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Biology",
    chapter: "Genetics and Evolution",
    front: "What is the Law of Segregation?",
    back: "Allele pairs separate during gamete formation and randomly unite at fertilization.",
    order: 2,
    isFree: true
  }
];
