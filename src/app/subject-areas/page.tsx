'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dna, Atom, FlaskConical, Calculator, ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';

// HOISTED: Static definitions outside component body to prevent re-allocation on every render.
const EXAM_PATHS = [
  {
    name: "NEET",
    description: "National Eligibility cum Entrance Test for Medical aspirants.",
    status: "Active",
    subjects: [
      { name: "Biology", icon: Dna, description: "Zoology and Botany concepts.", href: "/flashcards/neet/Biology" },
      { name: "Physics", icon: Atom, description: "Mechanics, Optics, and Modern Physics.", href: "/flashcards/neet/Physics" },
      { name: "Chemistry", icon: FlaskConical, description: "Organic, Inorganic, and Physical Chemistry.", href: "/flashcards/neet/Chemistry" }
    ]
  },
  {
    name: "JEE Mains",
    description: "Joint Entrance Examination for Engineering aspirants.",
    status: "Coming Soon",
    subjects: [
      { name: "Physics", icon: Atom, description: "Application-based physical principles." },
      { name: "Chemistry", icon: FlaskConical, description: "Detailed chemical reactions and theory." },
      { name: "Mathematics", icon: Calculator, description: "Calculus, Algebra, and Trigonometry." }
    ]
  },
  {
    name: "JEE Advanced",
    description: "The ultimate challenge for IIT aspirants.",
    status: "Coming Soon",
    subjects: [
      { name: "Physics", icon: Atom, description: "Complex problem-solving." },
      { name: "Chemistry", icon: FlaskConical, description: "Advanced molecular science." },
      { name: "Mathematics", icon: Calculator, description: "Abstract and complex mathematical logic." }
    ]
  }
] as const;

export default function SubjectAreasPage() {
  return (
    <div className="container mx-auto py-16 px-4">
      <div className="text-center mb-16">
        <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary">
          Subject <span className="text-gradient">Explorer</span>
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          Deep dive into the specific topics and chapters tailored for your exam preparation.
        </p>
      </div>

      <div className="space-y-20">
        {EXAM_PATHS.map((exam) => (
          <section key={exam.name}>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 border-b pb-4">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-3xl font-bold text-primary">{exam.name}</h2>
                  {exam.status === "Coming Soon" ? (
                    <Badge variant="outline" className="text-accent border-accent">Coming Soon</Badge>
                  ) : (
                    <Badge className="bg-green-500 hover:bg-green-600">Live now</Badge>
                  )}
                </div>
                <p className="text-muted-foreground mt-1">{exam.description}</p>
              </div>
              {exam.status === "Active" && (
                <Button asChild variant="ghost" className="group">
                  <Link href="/flashcards">
                    View All NEET Content <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {exam.subjects.map((subject) => {
                const Icon = subject.icon;
                const isComingSoon = exam.status === "Coming Soon";
                
                return (
                  <Card key={subject.name} className={`group relative transition-all duration-300 ${isComingSoon ? 'opacity-70 grayscale' : 'hover:shadow-soft hover:-translate-y-1'}`}>
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <div className="p-2 rounded-lg bg-primary/5 text-primary">
                          <Icon size={24} />
                        </div>
                        {!isComingSoon && <Sparkles className="h-4 w-4 text-accent opacity-0 group-hover:opacity-100 transition-opacity" />}
                      </div>
                      <CardTitle className="text-xl">{subject.name}</CardTitle>
                      <CardDescription>{subject.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {subject.href ? (
                        <Button asChild className="w-full mt-4" variant="secondary">
                          <Link href={subject.href}>Select Subject</Link>
                        </Button>
                      ) : (
                        <Button className="w-full mt-4" variant="outline" disabled>
                          Under Development
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-20 p-8 rounded-2xl bg-secondary/30 text-center">
        <h3 className="text-2xl font-bold text-primary mb-4">Don&apos;t see your exam?</h3>
        <p className="text-muted-foreground max-w-xl mx-auto mb-6">
          We are constantly adding new study materials and exams. Join our waitlist to be notified when new subjects become available.
        </p>
        <Button size="lg" className="bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white font-bold">
          Join the Waitlist
        </Button>
      </div>
    </div>
  );
}
