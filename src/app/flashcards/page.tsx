import type { Metadata } from 'next';
import FlashcardsClient from './flashcards-client';

export const metadata: Metadata = {
  title: 'NEET Flashcards - High Yield Biology, Physics & Chemistry',
  description: 'Study with smart flashcards for NEET. Master Biology important topics and NCERT summaries through spaced repetition and mind maps.',
};

export default function FlashcardsPage() {
  return <FlashcardsClient />;
}
