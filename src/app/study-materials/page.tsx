import type { Metadata } from 'next';
import StudyMaterialsClient from './study-materials-client';

export const metadata: Metadata = {
  title: 'NEET Study Materials & NCERT Chapter-wise Notes',
  description: 'Access comprehensive NEET notes, mind maps, and NCERT summaries. Includes Biology diagrams with labels and Physics chapter-wise weightage.',
};

export default function StudyMaterialsPage() {
  return <StudyMaterialsClient />;
}
