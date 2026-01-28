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
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Chemical Bonding",
    question: "Which of the following molecules has a linear shape?",
    options: ["H2O", "CO2", "SO2", "CH4"],
    correctIndex: 1,
    explanation: "CO2 has a linear structure because the central carbon atom forms two double bonds with two oxygen atoms, with a bond angle of 180°.",
    difficulty: "Easy",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Chemical Bonding",
    question: "The bond angle in a water (H2O) molecule is approximately:",
    options: ["180°", "120°", "109.5°", "104.5°"],
    correctIndex: 3,
    explanation: "Due to the two lone pairs on the oxygen atom, the bond angle in water is compressed from the ideal tetrahedral angle of 109.5° to about 104.5°.",
    difficulty: "Medium",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Organic Chemistry",
    question: "The IUPAC name of CH3-CH(OH)-CH3 is:",
    options: ["Propan-1-ol", "Propan-2-ol", "2-Propanol", "Both 2 and 3"],
    correctIndex: 1,
    explanation: "The principal functional group (OH) is on the second carbon of the three-carbon chain, hence the name is Propan-2-ol.",
    difficulty: "Easy",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Chemistry",
    chapter: "Thermodynamics",
    question: "For a spontaneous process, the change in Gibbs free energy (ΔG) is:",
    options: ["Positive", "Negative", "Zero", "Can be positive or negative"],
    correctIndex: 1,
    explanation: "A process is spontaneous if the change in Gibbs free energy (ΔG) is negative. ΔG = ΔH - TΔS.",
    difficulty: "Easy",
    isFree: true
  }
];
