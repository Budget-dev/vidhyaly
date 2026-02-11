import type { Metadata } from 'next';
import FlashcardsClient from './flashcards-client';

export const metadata: Metadata = {
  title: 'neet biology important topics | Vidhyaly',
  description: 'Study with smart neet mind maps and biology diagrams with labels. Master NEET Biology important topics through optimized spaced repetition flashcards.',
  keywords: [
    'neet biology important topics',
    'neet mind maps',
    'neet biology diagrams with labels',
    'ncert summary for neet',
    'flashcards for neet'
  ]
};

export default function FlashcardsPage() {
  return <FlashcardsClient />;
}
