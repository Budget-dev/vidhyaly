import { NEETFlashcard } from '@/lib/types';

export const neetChemistryFlashcards: Omit<NEETFlashcard, 'id'>[] = [
  {
    exam: 'NEET',
    subject: 'Chemistry',
    chapter: 'Some Basic Concepts of Chemistry',
    front: 'What is Avogadro\'s number?',
    back: '6.022 x 10^23',
    order: 1,
    isFree: true,
  },
  {
    exam: 'NEET',
    subject: 'Chemistry',
    chapter: 'Some Basic Concepts of Chemistry',
    front: 'Define Molarity.',
    back: 'Number of moles of solute dissolved in 1 litre of solution.',
    order: 2,
    isFree: true,
  },
  {
    exam: 'NEET',
    subject: 'Chemistry',
    chapter: 'Structure of Atom',
    front: 'Who discovered the electron?',
    back: 'J.J. Thomson',
    order: 3,
    isFree: true,
  },
  {
    exam: 'NEET',
    subject: 'Chemistry',
    chapter: 'Structure of Atom',
    front: 'What does the principal quantum number (n) represent?',
    back: 'The principal energy level or shell of an electron.',
    order: 4,
    isFree: true,
  },
  {
    exam: 'NEET',
    subject: 'Chemistry',
    chapter: 'Structure of Atom',
    front: 'State Heisenberg\'s Uncertainty Principle.',
    back: 'It is impossible to determine simultaneously the exact position and exact momentum of an electron.',
    order: 5,
    isFree: true,
  },
];
