import type { Metadata } from 'next';
import PracticeClient from './practice-client';

export const metadata: Metadata = {
  title: 'MCQs & practice tests | Vidhyaly',
  description: 'Solve neet daily practice questions and neet previous year questions. Differentiate your preparation with high-yield MCQs and detailed solutions for NEET.',
  keywords: [
    'MCQs & practice tests',
    'neet previous year questions',
    'neet daily practice questions',
    'Exam tips, previous year papers',
    'neet mcq practice'
  ]
};

export default function PracticePage() {
  return <PracticeClient />;
}
