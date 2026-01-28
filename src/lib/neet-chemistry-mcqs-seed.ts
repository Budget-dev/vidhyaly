import { NEETMCQ } from '@/lib/types';

export const neetChemistryMCQs: Omit<NEETMCQ, 'id'>[] = [
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Atomic Structure",
    question: "The atomic number of an element is equal to the number of:",
    options: ["Neutrons", "Protons", "Electrons in neutral atom", "Both protons and electrons in neutral atom"],
    correctIndex: 3,
    explanation: "Atomic number equals the number of protons in the nucleus, and in a neutral atom, this equals the number of electrons.",
    difficulty: "Easy",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Atomic Structure",
    question: "The mass number of an atom is the sum of:",
    options: ["Protons and electrons", "Neutrons and electrons", "Protons and neutrons", "Only protons"],
    correctIndex: 2,
    explanation: "Mass number (A) is the total number of protons and neutrons in the nucleus of an atom.",
    difficulty: "Easy",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Atomic Structure",
    question: "Isotopes of an element have:",
    options: ["Same atomic number, different mass number", "Different atomic number, same mass number", "Same atomic and mass number", "Different atomic and mass number"],
    correctIndex: 0,
    explanation: "Isotopes are atoms of the same element with the same number of protons but different numbers of neutrons.",
    difficulty: "Easy",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Atomic Structure",
    question: "The discovery of the electron is credited to:",
    options: ["Rutherford", "Thomson", "Dalton", "Bohr"],
    correctIndex: 1,
    explanation: "J.J. Thomson discovered the electron in 1897 through his cathode ray tube experiments.",
    difficulty: "Easy",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Atomic Structure",
    question: "The nucleus of an atom was discovered by:",
    options: ["Thomson", "Rutherford", "Dalton", "Chadwick"],
    correctIndex: 1,
    explanation: "Ernest Rutherford discovered the atomic nucleus in 1911 through his gold foil experiment.",
    difficulty: "Easy",
    isFree: true
  },
];
