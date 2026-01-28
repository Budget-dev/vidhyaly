import { NEETMCQ } from '@/lib/types';

export const neetPhysicsMCQs: Omit<NEETMCQ, 'id'>[] = [
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Units and Measurement",
    question: "Which of the following is a dimensional constant?",
    options: ["Refractive index", "Relative density", "Gravitational constant", "Strain"],
    correctIndex: 2,
    explanation: "Gravitational constant (G) has dimensions [M⁻¹L³T⁻²] and a fixed value, making it a dimensional constant. The others are dimensionless.",
    difficulty: "Easy",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Units and Measurement",
    question: "The dimensions of pressure are the same as that of:",
    options: ["Energy", "Force", "Stress", "Work"],
    correctIndex: 2,
    explanation: "Pressure and Stress are both defined as Force per unit Area (F/A), so their dimensions [ML⁻¹T⁻²] are the same.",
    difficulty: "Medium",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Kinematics",
    question: "A ball is thrown vertically upwards. What is its velocity and acceleration at the highest point of its motion?",
    options: ["Velocity is zero, acceleration is zero", "Velocity is zero, acceleration is g", "Velocity is max, acceleration is g", "Velocity is max, acceleration is zero"],
    correctIndex: 1,
    explanation: "At the highest point, the instantaneous velocity of the ball is zero, but it is still under the influence of gravity, so its acceleration is g downwards.",
    difficulty: "Medium",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Kinematics",
    question: "The area under a velocity-time graph represents:",
    options: ["Acceleration", "Displacement", "Jerk", "Speed"],
    correctIndex: 1,
    explanation: "The area under the velocity-time graph gives the displacement of the object, as v = ds/dt, so ∫v dt = s (displacement).",
    difficulty: "Easy",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Laws of Motion",
    question: "A passenger in a moving bus is thrown forward when the bus suddenly stops. This is explained by:",
    options: ["Newton's First Law", "Newton's Second Law", "Newton's Third Law", "Law of Gravitation"],
    correctIndex: 0,
    explanation: "This is due to the inertia of motion. According to Newton's First Law, the passenger's upper body continues to move forward while the bus stops.",
    difficulty: "Easy",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Laws of Motion",
    question: "Action and reaction forces act on:",
    options: ["The same body", "Different bodies", "Along different lines", "In the same direction"],
    correctIndex: 1,
    explanation: "According to Newton's Third Law, action and reaction forces are equal and opposite, but they act on two different bodies.",
    difficulty: "Easy",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Work, Energy and Power",
    question: "The kinetic energy of a body is doubled. Its momentum will be:",
    options: ["Doubled", "Halved", "Increased by √2 times", "Remains unchanged"],
    correctIndex: 2,
    explanation: "Kinetic Energy K = p²/2m. If K becomes 2K, then p'² = 2m(2K) = 2(p²). So, p' = p√2. The momentum increases by √2 times.",
    difficulty: "Medium",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Work, Energy and Power",
    question: "One kilowatt-hour (kWh) is equal to:",
    options: ["3.6 x 10^3 J", "3.6 x 10^4 J", "3.6 x 10^5 J", "3.6 x 10^6 J"],
    correctIndex: 3,
    explanation: "1 kWh = 1000 Watt x 3600 seconds = 3,600,000 Joules = 3.6 x 10^6 J.",
    difficulty: "Easy",
    isFree: true
  },
  {
    exam: "NEET",
    subject: "Physics",
    chapter: "Optics",
    question: "A convex lens is dipped in a liquid whose refractive index is equal to the refractive index of the lens. Then its focal length will:",
    options: ["Become zero", "Become infinite", "Remain unchanged", "Decrease"],
    correctIndex: 1,
    explanation: "According to the Lens Maker's formula, if the refractive index of the lens and the surrounding medium are equal, the focal length becomes infinite, and the lens behaves like a plane glass plate.",
    difficulty: "Medium",
    isFree: true
  }
];
