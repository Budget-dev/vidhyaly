import { NEETFlashcard } from '@/lib/types';

export const neetPhysicsFlashcards: Omit<NEETFlashcard, 'id'>[] = [
  {
    exam: 'NEET',
    subject: 'Physics',
    chapter: 'Units and Measurements',
    front: 'What is the SI unit of electric current?',
    back: 'Ampere (A)',
    order: 1,
    isFree: true,
  },
  {
    exam: 'NEET',
    subject: 'Physics',
    chapter: 'Units and Measurements',
    front: 'What is the dimensional formula for Force?',
    back: '[MLT⁻²]',
    order: 2,
    isFree: true,
  },
  {
    exam: 'NEET',
    subject: 'Physics',
    chapter: 'Laws of Motion',
    front: 'State Newton\'s First Law of Motion.',
    back: 'An object remains in a state of rest or of uniform motion in a straight line unless compelled to change that state by an applied force.',
    order: 3,
    isFree: true,
  },
  {
    exam: 'NEET',
    subject: 'Physics',
    chapter: 'Laws of Motion',
    front: 'What is the formula for momentum?',
    back: 'p = mv (mass times velocity)',
    order: 4,
    isFree: true,
  },
  {
    exam: 'NEET',
    subject: 'Physics',
    chapter: 'Work, Energy and Power',
    front: 'What is the work-energy theorem?',
    back: 'The work done by the net force on an object equals the change in its kinetic energy.',
    order: 5,
    isFree: true,
  },
];
