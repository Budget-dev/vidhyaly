import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Users } from 'lucide-react';
import Link from 'next/link';

const subjects = [
  { name: 'Biology', href: '/group-study/Biology', description: 'Collaborate on topics from Botany and Zoology.' },
  { name: 'Physics', href: '/group-study/Physics', description: 'Solve problems and discuss concepts in physics together.' },
  { name: 'Chemistry', href: '/group-study/Chemistry', description: 'Work through Physical, Organic, and Inorganic Chemistry.' },
];

export default function GroupStudyPage() {
  return (
    <div className="container mx-auto py-16 px-4">
      <div className="text-center mb-12">
        <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary">
          NEET Study Groups
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Join a group, discuss chapters, and learn together with AI assistance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
        {subjects.map((subject) => (
          <Link href={subject.href} key={subject.name} className="group block">
            <Card className="h-full transform transition-transform duration-300 ease-in-out group-hover:scale-105 group-hover:shadow-soft">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl font-bold text-primary">{subject.name}</CardTitle>
                  <Users className="w-8 h-8 text-accent"/>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground flex-grow">{subject.description}</p>
                 <div className="mt-4 flex items-center text-sm font-medium text-primary">
                    View Chapters <ArrowRight className="ml-2 h-4 w-4 transform transition-transform group-hover:translate-x-1" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      
      <div className="text-center mt-16">
        <p className="text-sm text-muted-foreground">
          Note: Study groups are for collaborative learning and discussion.
        </p>
      </div>
    </div>
  );
}
