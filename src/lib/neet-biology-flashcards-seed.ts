import { NEETFlashcard } from '@/lib/types';

export const neetBiologyFlashcards: Omit<NEETFlashcard, 'id'>[] = [
  // UNIT 1: Diversity in Living World
  {
    exam: 'NEET',
    subject: 'Biology',
    unit: 'Diversity in Living World',
    chapter: 'What is Living & Biodiversity',
    front: 'What are the defining characteristics of living organisms?',
    back: 'Growth, reproduction, metabolism, cellular organization, and response to stimuli.',
    order: 1,
    isFree: true,
  },
  {
    exam: 'NEET',
    subject: 'Biology',
    unit: 'Diversity in Living World',
    chapter: 'Taxonomy & Systematics',
    front: 'Describe the taxonomical hierarchy in correct order.',
    back: 'Kingdom → Phylum → Class → Order → Family → Genus → Species.',
    order: 2,
    isFree: true,
  },
  {
    exam: 'NEET',
    subject: 'Biology',
    unit: 'Diversity in Living World',
    chapter: 'Five Kingdom Classification',
    front: 'Who proposed the five kingdom classification?',
    back: 'R.H. Whittaker (1969).',
    order: 3,
    isFree: true,
  },
  // UNIT 2: Structural Organisation
  {
    exam: 'NEET',
    subject: 'Biology',
    unit: 'Structural Organisation in Animals and Plants',
    chapter: 'Plant Morphology and Modifications',
    front: 'What are pneumatophores?',
    back: 'Respiratory roots found in mangrove plants like Rhizophora.',
    order: 4,
    isFree: true,
  },
  {
    exam: 'NEET',
    subject: 'Biology',
    unit: 'Structural Organisation in Animals and Plants',
    chapter: 'Plant Tissues',
    front: 'What is the function of Xylem?',
    back: 'Conduction of water and minerals from roots to stems and leaves.',
    order: 5,
    isFree: true,
  },
  // UNIT 3: Cell Structure and Function
  {
    exam: 'NEET',
    subject: 'Biology',
    unit: 'Cell Structure and Function',
    chapter: 'Cell: The Unit of Life',
    front: 'Which organelle is known as the powerhouse of the cell?',
    back: 'Mitochondria.',
    order: 6,
    isFree: true,
  },
  {
    exam: 'NEET',
    subject: 'Biology',
    unit: 'Cell Structure and Function',
    chapter: 'Biomolecules',
    front: 'What are the building blocks of proteins?',
    back: 'Amino acids.',
    order: 7,
    isFree: true,
  },
  // UNIT 7: Genetics and Evolution
  {
    exam: 'NEET',
    subject: 'Biology',
    unit: 'Genetics and Evolution',
    chapter: 'Molecular Basis of Inheritance',
    front: 'What is the full form of DNA?',
    back: 'Deoxyribonucleic Acid.',
    order: 8,
    isFree: true,
  }
];
