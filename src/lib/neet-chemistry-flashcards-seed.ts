import { NEETFlashcard } from '@/lib/types';

export const neetChemistryFlashcards: Omit<NEETFlashcard, 'id'>[] = [
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Atomic Structure",
    front: "What does the atomic number (Z) represent?",
    back: "The number of protons in the nucleus of an atom.",
    order: 1,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Atomic Structure",
    front: "What is an isotope?",
    back: "Atoms of the same element with the same number of protons but different numbers of neutrons.",
    order: 2,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Atomic Structure",
    front: "State the Heisenberg Uncertainty Principle.",
    back: "It is impossible to determine simultaneously the exact position and exact momentum of an electron.",
    order: 3,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Atomic Structure",
    front: "What are the four quantum numbers?",
    back: "Principal (n), Azimuthal (l), Magnetic (m), and Spin (s) quantum numbers.",
    order: 4,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Chemical Bonding",
    front: "What is an ionic bond?",
    back: "A chemical bond formed through the electrostatic attraction between two oppositely charged ions.",
    order: 1,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Chemical Bonding",
    front: "What is a covalent bond?",
    back: "A chemical bond that involves the sharing of electron pairs between atoms.",
    order: 2,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Chemical Bonding",
    front: "What is the shape of a methane (CH4) molecule according to VSEPR theory?",
    back: "Tetrahedral, with bond angles of 109.5 degrees.",
    order: 3,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Chemical Bonding",
    front: "What is hydrogen bonding?",
    back: "A special type of dipole-dipole attraction between molecules, resulting from the attractive force between a hydrogen atom covalently bonded to a very electronegative atom and another nearby electronegative atom.",
    order: 4,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "States of Matter",
    front: "State Boyle's Law.",
    back: "The pressure of a given mass of an ideal gas is inversely proportional to its volume at a constant temperature.",
    order: 1,
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Thermodynamics",
    front: "What is the First Law of Thermodynamics?",
    back: "Energy cannot be created or destroyed, it can only be transferred or changed from one form to another (Law of Conservation of Energy).",
    order: 1,
    isFree: true
  },
];
