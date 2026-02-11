'use client';

import Link from 'next/link';
import { Dna, Atom, FlaskConical, BookOpen, ScrollText, FileText } from 'lucide-react';

const SUBJECTS = [
  { 
    name: 'Biology', 
    href: '/study-materials/neet/Biology', 
    description: 'Comprehensive notes on Botany and Zoology, including high-yield summaries and diagrams.', 
    icon: Dna 
  },
  { 
    name: 'Physics', 
    href: '/study-materials/neet/Physics', 
    description: 'Detailed derivations, formula sheets, and conceptual explanations for NEET Physics.', 
    icon: Atom 
  },
  { 
    name: 'Chemistry', 
    href: '/study-materials/neet/Chemistry', 
    description: 'In-depth organic mechanisms, inorganic trends, and physical chemistry summaries.', 
    icon: FlaskConical 
  },
] as const;

export default function StudyMaterialsClient() {
  return (
    <div className="container mx-auto py-16 px-4 max-w-6xl">
      <div className="text-center mb-16">
        <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary">
          Study <span className="text-gradient">Materials</span>
        </h1>
        <p className="mt-4 text-xl text-muted-foreground max-w-2xl mx-auto">
          Expert-curated notes and summaries designed for rapid revision and deep conceptual understanding.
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
      
      <div className="mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-center">
        <div className="p-6 rounded-xl border bg-card shadow-sm">
            <ScrollText className="mx-auto h-8 w-8 text-accent mb-4" />
            <h4 className="font-bold mb-2">Revision Summaries</h4>
            <p className="text-sm text-muted-foreground">Condensed one-pagers for the final days before the exam.</p>
        </div>
        <div className="p-6 rounded-xl border bg-card shadow-sm">
            <BookOpen className="mx-auto h-8 w-8 text-accent mb-4" />
            <h4 className="font-bold mb-2">Detailed Notes</h4>
            <p className="text-sm text-muted-foreground">Comprehensive coverage of the entire NCERT curriculum.</p>
        </div>
        <div className="p-6 rounded-xl border bg-card shadow-sm">
            <div className="mx-auto h-8 w-8 text-accent mb-4 flex items-center justify-center font-black text-xl">₹</div>
            <h4 className="font-bold mb-2">Cut-off Analysis</h4>
            <p className="text-sm text-muted-foreground">Find safe scores for NEET 2026, MBBS abroad, and UK requirements.</p>
        </div>
      </div>
    </div>
  );
}
