import type { Metadata } from 'next';
import StudyMaterialsClient from './study-materials-client';

export const metadata: Metadata = {
  title: 'NEET Study Materials & NCERT Chapter-wise Notes',
  description: 'Access comprehensive NEET notes, mind maps, and NCERT summaries. Includes Biology diagrams with labels and Physics chapter-wise weightage.',
  keywords: [
    'neet chapter wise notes',
    'ncert summary for neet',
    'how to study ncert for neet',
    'neet physics chapter wise weightage',
    'neet revision plan in 30 days',
    'What is the lowest score in NEET?',
    'What is the 80/20 rule in NEET?',
    'How many marks are required in NEET for MBBS in the UK?',
    'What is the safe score for NEET 2026 for general category?',
    'What is the safe score for NEET 2026 for MBBS?',
    'What is the safe score for MBBS abroad?',
    'Can I do MBBS without NEET in the UK?',
    'What is the lowest marks in NEET for OBC?',
    'How much is no required to qualify for NEET 2026?',
    'What is the highest score in NEET 2026 for MBBS?',
    'What will be the safe score for NEET 20267',
    'What is the safest rank in NEET?'
  ]
};

export default function StudyMaterialsPage() {
  return <StudyMaterialsClient />;
}
