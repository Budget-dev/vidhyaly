
import { NEETMCQ } from '@/lib/types';

export const neetBiologyMCQs: Omit<NEETMCQ, 'id'>[] = [
  {
    exam: "NEET",
    subject: "Biology",
    chapter: "Cell Structure and Function",
    question: "Which cell organelle is known as the powerhouse of the cell?",
    options: ["Ribosome", "Mitochondria", "Golgi apparatus", "Endoplasmic reticulum"],
    correctIndex: 1,
    explanation: "Mitochondria are called the powerhouse of the cell because they produce ATP through cellular respiration, providing energy for cellular activities.",
    difficulty: "Easy",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Biology",
    chapter: "Cell Structure and Function",
    question: "The cell wall of a plant cell is mainly composed of:",
    options: ["Chitin", "Cellulose", "Peptidoglycan", "Lipids"],
    correctIndex: 1,
    explanation: "Plant cell walls are primarily made of cellulose, a polysaccharide that provides structural support and rigidity to plant cells.",
    difficulty: "Easy",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Biology",
    chapter: "Cell Structure and Function",
    question: "Which organelle is responsible for protein synthesis?",
    options: ["Lysosome", "Ribosome", "Peroxisome", "Centrosome"],
    correctIndex: 1,
    explanation: "Ribosomes are the sites of protein synthesis. They translate mRNA sequences into polypeptide chains using amino acids.",
    difficulty: "Easy",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Biology",
    chapter: "Cell Structure and Function",
    question: "Lysosomes are also known as:",
    options: ["Powerhouse of the cell", "Suicidal bags of the cell", "Protein factories", "Energy currency"],
    correctIndex: 1,
    explanation: "Lysosomes contain digestive enzymes that can break down cellular components. They are called suicidal bags because they can cause cell death by releasing their enzymes.",
    difficulty: "Easy",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Biology",
    chapter: "Cell Structure and Function",
    question: "Which of the following is NOT a function of the Golgi apparatus?",
    options: ["Protein modification", "Lipid synthesis", "Protein packaging", "Formation of lysosomes"],
    correctIndex: 1,
    explanation: "Lipid synthesis primarily occurs in the smooth endoplasmic reticulum, not the Golgi apparatus. The Golgi modifies, packages, and sorts proteins and lipids.",
    difficulty: "Medium",
    isFree: true
  }
];
