'use client';

import Link from 'next/link';
import { Dna, Atom, FlaskConical } from 'lucide-react';

// HOISTED: Module-scope constant ensures React reconciliation skip during parent renders.
const SUBJECTS = [
  { 
    name: 'Biology', 
    href: '/practice/neet/Biology', 
    description: 'Test your knowledge on Botany and Zoology with NEET-standard MCQs.', 
    icon: Dna 
  },
  { 
    name: 'Physics', 
    href: '/practice/neet/Physics', 
    description: 'Challenge yourself with physics principles, numericals and problems.', 
    icon: Atom 
  },
  { 
    name: 'Chemistry', 
    href: '/practice/neet/Chemistry', 
    description: 'Assess your skills in Organic, Inorganic and Physical chemistry modules.', 
    icon: FlaskConical 
  },
] as const;

export default function PracticePage() {
  return (
    <div className="container mx-auto py-16 px-4 max-w-6xl">
      <div className="text-center mb-16">
        <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary">
          NEET <span className="text-gradient">Practice MCQs</span>
        </h1>
        <p className="mt-4 text-xl text-muted-foreground max-w-2xl mx-auto">
          Gauge your preparation with high-yield chapter-wise Multiple Choice Questions.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        {SUBJECTS.map((subject) => {
          const Icon = subject.icon;
          return (
            <Link href={subject.href} key={subject.name} className="block group">
              <div className="custom-card h-full">
                <div className="flex justify-between items-start">
                  <h3 className="card__title">{subject.name}</h3>
                  <div className="p-2 rounded-lg bg-primary/5 text-primary group-hover:bg-[#8B5CF6]/10 group-hover:text-[#8B5CF6] transition-colors">
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
                <p className="card__content">{subject.description}</p>
                <div className="card__arrow">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" height="15" width="15">
                    <path fill="#fff" d="M13.4697 17.9697C13.1768 18.2626 13.1768 18.7374 13.4697 19.0303C13.7626 19.3232 14.2374 19.3232 14.5303 19.0303L20.3232 13.2374C21.0066 12.554 21.0066 11.446 20.3232 10.7626L14.5303 4.96967C14.2374 4.67678 13.7626 4.67678 13.4697 4.96967C13.1768 5.26256 13.1768 5.73744 13.4697 6.03033L18.6893 11.25H4C3.58579 11.25 3.25 11.5858 3.25 12C3.25 12.4142 3.58579 12.75 4 12.75H18.6893L13.4697 17.9697Z"></path>
                  </svg>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      
      <div className="text-center mt-24">
        <p className="text-sm text-muted-foreground bg-secondary/50 inline-block px-4 py-2 rounded-full border border-border/50">
          All practice questions are aligned with current NCERT & NTA examination patterns.
        </p>
      </div>
    </div>
  );
}
