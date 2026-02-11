import type { Metadata } from 'next';
import StudyMaterialsClient from './study-materials-client';

export const metadata: Metadata = {
  title: 'NCERT chapter-wise notes | Vidhyaly',
  description: 'Access neet notes and neet chapter wise notes. Includes neet short notes pdf, neet revision plan in 30 days, and neet physics chapter wise weightage details.',
  keywords: [
    'NCERT chapter-wise notes',
    'neet notes',
    'neet chapter wise notes',
    'neet short notes pdf',
    'neet revision plan in 30 days',
    'neet physics chapter wise weightage',
    'how to study ncert for neet',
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
    'What is the safest rank in NEET?',
    'neet exam preparation books',
    'neet exam preparation tips',
    'neet exam preparation time'
  ]
};

export default function StudyMaterialsPage() {
  return <StudyMaterialsClient />;
}
