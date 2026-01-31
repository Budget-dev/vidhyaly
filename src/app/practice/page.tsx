import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

// HOISTED: Module-scope constant ensures React reconciliation skip during parent renders.
const SUBJECTS = [
  { name: 'Biology', href: '/practice/neet/Biology', description: 'Test your knowledge on Botany and Zoology.' },
  { name: 'Physics', href: '/practice/neet/Physics', description: 'Challenge yourself with physics principles and problems.' },
  { name: 'Chemistry', href: '/practice/neet/Chemistry', description: 'Assess your skills in all areas of chemistry.' },
] as const;

export default function PracticePage() {
  return (
    <div className="container mx-auto py-16 px-4">
      <div className="text-center mb-12">
        <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary">
          NEET Practice MCQs
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Gauge your preparation with chapter-wise Multiple Choice Questions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
        {SUBJECTS.map((subject) => (
          <Link href={subject.href} key={subject.name} className="group block">
            <Card className="h-full transform transition-transform duration-300 ease-in-out group-hover:scale-105 group-hover:shadow-soft">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-primary">{subject.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground flex-grow">{subject.description}</p>
                 <div className="mt-4 flex items-center text-sm font-medium text-primary">
                    Start Practicing <ArrowRight className="ml-2 h-4 w-4 transform transition-transform group-hover:translate-x-1" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      
      <div className="text-center mt-16">
        <p className="text-sm text-muted-foreground">
          Note: These MCQs are for NEET revision practice based on NCERT concepts.
        </p>
      </div>
    </div>
  );
}
