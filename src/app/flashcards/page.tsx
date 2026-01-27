import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

const subjects = [
  { name: 'Biology', href: '/flashcards/neet/Biology', description: 'Master concepts from Botany and Zoology.' },
  { name: 'Physics', href: '/flashcards/neet/Physics', description: 'Understand the fundamental principles of the physical world.' },
  { name: 'Chemistry', href: '/flashcards/neet/Chemistry', description: 'Explore Physical, Organic, and Inorganic Chemistry.' },
];

export default function FlashcardsPage() {
  return (
    <div className="container mx-auto py-16 px-4">
      <div className="text-center mb-12">
        <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary">
          NEET Flashcards
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          High-yield revision for NEET aspirants. Select a subject to begin.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
        {subjects.map((subject) => (
          <Link href={subject.href} key={subject.name} className="group block">
            <Card className="h-full transform transition-transform duration-300 ease-in-out group-hover:scale-105 group-hover:shadow-soft">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-primary">{subject.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground flex-grow">{subject.description}</p>
                 <div className="mt-4 flex items-center text-sm font-medium text-primary">
                    Start Studying <ArrowRight className="ml-2 h-4 w-4 transform transition-transform group-hover:translate-x-1" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      
      <div className="text-center mt-16">
        <p className="text-sm text-muted-foreground">
          Note: These flashcards are for NEET revision practice based on NCERT concepts.
        </p>
      </div>
    </div>
  );
}
