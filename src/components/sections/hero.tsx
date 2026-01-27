import { Button } from "@/components/ui/button";
import Image from "next/image";
import { placeHolderImages } from '@/lib/placeholder-images';

export function Hero() {
  const heroImage1 = placeHolderImages.find(img => img.id === "hero-1");

  return (
    <section className="relative -mt-[100px] flex h-screen min-h-[800px] w-full items-center justify-center">
      <div className="absolute inset-0 h-full w-full animated-gradient" />
      <div className="absolute inset-0 bg-background/80" />

      {heroImage1 && (
        <Image
          src={heroImage1.imageUrl}
          alt={heroImage1.description}
          fill
          className="object-cover opacity-10"
          data-ai-hint={heroImage1.imageHint}
          priority
        />
      )}
      
      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 md:grid-cols-2">
        <div className="flex flex-col items-start gap-6">
          <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent"></span>
            </span>
            <span className="font-accent text-sm text-white">Trusted by 10M+ Active Learners</span>
          </div>
          <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-white md:text-7xl lg:text-8xl">
            <span className="text-gradient">Master</span> Anything.
            <br />
            Remember <span className="text-gradient">Everything.</span>
          </h1>
          <p className="max-w-md text-lg text-gray-300">
            The intelligent study platform built for ambitious learners who demand more than memorization.
          </p>
          <div className="flex items-center gap-4">
            <Button size="lg" className="bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white font-bold shadow-soft transition-transform hover:scale-105">
              Start Learning Free
            </Button>
            <Button size="lg" variant="outline" className="border-gray-500 text-gray-300 backdrop-blur-sm transition-colors hover:bg-white/10 hover:text-white">
              See How It Works
            </Button>
          </div>
        </div>
        <div className="relative hidden h-[500px] w-full md:block">
            {/* Placeholder for 3D isometric illustrations */}
            <div className="absolute top-0 right-0 h-48 w-48 rounded-2xl bg-white/10 p-4 shadow-soft backdrop-blur-lg transform -rotate-12">
                <p className="font-accent text-white">Flashcards</p>
            </div>
            <div className="absolute bottom-1/4 left-0 h-64 w-64 rounded-2xl bg-white/10 p-4 shadow-soft backdrop-blur-lg transform rotate-6">
                <p className="font-accent text-white">AI Tutor</p>
            </div>
            <div className="absolute bottom-0 right-1/4 h-40 w-40 rounded-2xl bg-white/10 p-4 shadow-soft backdrop-blur-lg transform rotate-12">
                <p className="font-accent text-white">Practice Tests</p>
            </div>
        </div>
      </div>
    </section>
  );
}
