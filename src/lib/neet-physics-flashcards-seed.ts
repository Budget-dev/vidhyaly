import { NEETFlashcard } from '@/lib/types';

export const neetPhysicsFlashcards: Omit<NEETFlashcard, 'id'>[] = [
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Units and Measurement",
    front: "What is the SI unit of pressure?",
    back: "Pascal (Pa), which is equivalent to one newton per square meter (N/m²).",
    order: 1,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Kinematics",
    front: "What is the difference between speed and velocity?",
    back: "Speed is a scalar quantity (magnitude only), while velocity is a vector quantity (magnitude and direction).",
    order: 1,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Laws of Motion",
    front: "State Newton's Second Law of Motion.",
    back: "The acceleration of an object is directly proportional to the net force acting on it and inversely proportional to its mass (F=ma).",
    order: 1,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Work, Energy and Power",
    front: "What is the Work-Energy Theorem?",
    back: "The net work done on an object equals the change in its kinetic energy.",
    order: 1,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Rotational Motion",
    front: "What is torque?",
    back: "A twisting force that tends to cause rotation. It is the rotational equivalent of linear force.",
    order: 1,
    isFree: true
  },
];
