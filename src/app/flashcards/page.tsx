import type { Metadata } from 'next';
import FlashcardsClient from './flashcards-client';

export const metadata: Metadata = {
  title: 'NEET Flashcards - High Yield Biology, Physics & Chemistry',
  description: 'Study with smart flashcards for NEET. Master Biology important topics and NCERT summaries through spaced repetition and mind maps.',
  keywords: [
    'neet biology important topics',
    'neet mind maps',
    'neet biology diagrams with labels',
    'neet short notes pdf',
    'ncert summary for neet'
  ]
};

export default function FlashcardsPage() {
  return <FlashcardsClient />;
}
