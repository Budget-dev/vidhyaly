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
    chapter: "Units and Measurement",
    front: "What is a light-year?",
    back: "The distance that light travels in a vacuum in one year, approximately 9.46 trillion kilometers.",
    order: 2,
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
    chapter: "Kinematics",
    front: "What are the three equations of motion for uniform acceleration?",
    back: "1. v = u + at, 2. s = ut + (1/2)at^2, 3. v^2 = u^2 + 2as",
    order: 2,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Laws of Motion",
    front: "State Newton's First Law of Motion.",
    back: "An object remains at rest or in uniform motion unless acted upon by a net external force (Law of Inertia).",
    order: 1,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Laws of Motion",
    front: "State Newton's Second Law of Motion.",
    back: "The acceleration of an object is directly proportional to the net force acting on it and inversely proportional to its mass (F=ma).",
    order: 2,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Laws of Motion",
    front: "State Newton's Third Law of Motion.",
    back: "For every action, there is an equal and opposite reaction.",
    order: 3,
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
    chapter: "Work, Energy and Power",
    front: "Define Power.",
    back: "The rate at which work is done or energy is transferred. SI unit is Watt (W).",
    order: 2,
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
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Gravitation",
    front: "State Newton's Law of Universal Gravitation.",
    back: "Every particle attracts every other particle with a force proportional to the product of their masses and inversely proportional to the square of the distance between their centers.",
    order: 1,
    isFree: true
  },
    {
    exam: "NEET",
    subject: "Physics",
    chapter: "Optics",
    front: "What is Snell's Law?",
    back: "A formula describing the relationship between the angles of incidence and refraction for a wave passing through a boundary between two different isotropic media. n1*sin(θ1) = n2*sin(θ2).",
    order: 1,
    isFree: true
  },
];
