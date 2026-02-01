
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { placeHolderImages } from '@/lib/placeholder-images';
import { Badge } from '@/components/ui/badge';

const exams = [
  { 
    id: "neet", 
    title: "NEET Preparation", 
    subjects: ["Biology", "Physics", "Chemistry"], 
    hint: "biology lab",
    isComingSoon: false,
    href: "/flashcards"
  },
  { 
    id: "jee-mains", 
    title: "JEE Mains", 
    subjects: ["Physics", "Chemistry", "Mathematics"], 
    hint: "physics formulas",
    isComingSoon: true,
    href: "#"
  },
  { 
    id: "jee-advanced", 
    title: "JEE Advanced", 
    subjects: ["Physics", "Chemistry", "Mathematics"], 
    hint: "abstract geometry",
    isComingSoon: true,
    href: "#"
  },
];

export function SubjectAreas() {
  return (
    <section className="container mx-auto max-w-7xl py-16 px-4 sm:py-20">
      <div className="mb-10">
        <h2 className="font-headline text-4xl font-extrabold tracking-tighter text-primary sm:text-5xl">
          Explore <span className="text-gradient">Our Exams</span>
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Specialized study paths for India&apos;s toughest competitive exams.
        </p>
      </div>
      <div className="grid h-auto md:h-[550px] grid-cols-1 md:grid-cols-3 gap-6">
        {exams.map((exam, index) => {
          const examImage = placeHolderImages.find(img => img.imageHint === exam.hint);
          let gridClass = '';
          switch (index) {
            case 0: gridClass = 'md:col-span-2 md:row-span-2'; break;
            case 1: gridClass = 'md:col-span-1 md:row-span-1'; break;
            case 2: gridClass = 'md:col-span-1 md:row-span-1'; break;
            default: gridClass = '';
          }
          
          return (
            <Link 
              href={exam.href} 
              key={exam.id} 
              className={`group relative overflow-hidden rounded-lg shadow-soft min-h-[280px] md:min-h-0 ${gridClass} ${exam.isComingSoon ? 'cursor-default grayscale opacity-80' : 'hover:shadow-lg'}`}
              onClick={(e) => exam.isComingSoon && e.preventDefault()}
            >
              {examImage && (
                <Image
                  src={examImage.imageUrl}
                  alt={exam.title}
                  fill
                  className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                  data-ai-hint={exam.hint}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
              <div className="absolute bottom-0 left-0 p-6 w-full">
                <div className="flex justify-between items-end">
                  <div>
                    <h3 className="font-headline text-3xl font-bold text-white mb-2">{exam.title}</h3>
                    <p className="text-white/80 text-sm">
                      {exam.subjects.join(", ")}
                    </p>
                  </div>
                  {exam.isComingSoon && (
                    <Badge variant="secondary" className="mb-1 bg-white text-primary hover:bg-white/90">
                      Coming Soon
                    </Badge>
                  )}
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  );
}
