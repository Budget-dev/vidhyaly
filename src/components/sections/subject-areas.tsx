import Image from 'next/image';
import Link from 'next/link';
import { placeHolderImages } from '@/lib/placeholder-images';

const subjects = [
  { id: "subject-1", title: "Science", hint: "galaxy nebula" },
  { id: "subject-2", title: "Mathematics", hint: "abstract geometry" },
  { id: "subject-3", title: "History", hint: "ancient ruins" },
  { id: "subject-4", title: "Literature", hint: "old books" },
];

export function SubjectAreas() {
  return (
    <section className="container mx-auto max-w-7xl py-24 px-4 sm:py-32">
      <div className="mb-12">
        <h2 className="font-headline text-4xl font-extrabold tracking-tighter text-primary sm:text-5xl">
          Explore <span className="text-gradient">Any Subject</span>
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          From rocket science to renaissance art, find your passion and master it.
        </p>
      </div>
      <div className="grid h-[600px] grid-cols-3 grid-rows-2 gap-4">
        {subjects.map((subject, index) => {
          const subjectImage = placeHolderImages.find(img => img.id === subject.id);
          let gridClass = '';
          switch (index) {
            case 0: gridClass = 'col-span-2 row-span-2'; break;
            case 1: gridClass = 'col-span-1 row-span-1'; break;
            case 2: gridClass = 'col-span-1 row-span-1'; break;
            default: gridClass = 'hidden';
          }
           if (index < 3) {
            return (
              <Link href="#" key={subject.id} className={`group relative overflow-hidden rounded-lg shadow-soft ${gridClass}`}>
                {subjectImage && (
                  <Image
                    src={subjectImage.imageUrl}
                    alt={subject.title}
                    fill
                    className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-110"
                    data-ai-hint={subject.hint}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute bottom-0 left-0 p-6">
                  <h3 className="font-headline text-3xl font-bold text-white">{subject.title}</h3>
                </div>
              </Link>
            )
          }
          return null;
        })}
      </div>
    </section>
  );
}
