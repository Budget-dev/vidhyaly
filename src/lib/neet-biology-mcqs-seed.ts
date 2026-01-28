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
  },
  {
    exam: "NEET",
    subject: "Biology",
    chapter: "Genetics and Evolution",
    question: "Which of the following represents a dihybrid cross ratio?",
    options: ["3:1", "1:2:1", "9:3:3:1", "1:1"],
    correctIndex: 2,
    explanation: "The 9:3:3:1 phenotypic ratio is the classic Mendelian ratio for a dihybrid cross between two heterozygous parents.",
    difficulty: "Medium",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Biology",
    chapter: "Genetics and Evolution",
    question: "Down's syndrome is caused by:",
    options: ["Trisomy of chromosome 21", "Trisomy of chromosome 18", "Monosomy of X-chromosome", "Trisomy of X-chromosome"],
    correctIndex: 0,
    explanation: "Down's syndrome is a genetic disorder caused by the presence of all or part of a third copy of chromosome 21.",
    difficulty: "Easy",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Biology",
    chapter: "Human Physiology",
    question: "The process of conversion of glucose into glycogen is called:",
    options: ["Glycogenolysis", "Gluconeogenesis", "Glycogenesis", "Glycolysis"],
    correctIndex: 2,
    explanation: "Glycogenesis is the process of glycogen synthesis, in which glucose molecules are added to chains of glycogen for storage.",
    difficulty: "Medium",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Biology",
    chapter: "Human Physiology",
    question: "Which blood group is called the universal donor?",
    options: ["A", "B", "AB", "O"],
    correctIndex: 3,
    explanation: "Blood group O (specifically O-negative) is the universal donor because it has no antigens on the red blood cells that could trigger an immune response.",
    difficulty: "Easy",
    isFree: true
  }
];
