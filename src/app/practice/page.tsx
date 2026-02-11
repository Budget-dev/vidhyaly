import type { Metadata } from 'next';
import PracticeClient from './practice-client';

export const metadata: Metadata = {
  title: 'NEET Daily Practice Questions & MCQ Tests',
  description: 'Solve daily NEET practice questions and previous year papers. Differentiate your preparation with high-yield MCQs and detailed solutions.',
  keywords: [
    'neet daily practice questions',
    'neet previous year questions',
    'MCQs & practice tests',
    'Exam tips, previous year papers'
  ]
};

export default function PracticePage() {
  return <PracticeClient />;
}
