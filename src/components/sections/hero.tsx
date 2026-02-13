
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { placeHolderImages } from '@/lib/placeholder-images';
import { Dna, FlaskConical, Atom, BrainCircuit, Bot, CheckCircle, Percent, BookOpen, StickyNote, Star, Sparkles } from "lucide-react";
import { AnimatedButton } from "../ui/animated-button";
import { useUser } from "@/firebase/auth/use-user";
import Link from "next/link";

const HeroBackgroundIcons = () => (
  <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" suppressHydrationWarning>
    <Dna className="absolute -top-8 -left-12 h-48 w-48 text-primary/5 opacity-50 -rotate-12" strokeWidth={1} />
    <FlaskConical className="absolute -bottom-12 -right-12 h-56 w-56 text-primary/5 opacity-50 rotate-12" strokeWidth={1} />
    <Atom className="absolute top-1/4 -right-16 h-64 w-64 text-primary/5 opacity-50 -rotate-12" strokeWidth={1} />
     <div className="absolute top-1/2 left-1/4 h-40 w-40 rounded-full bg-gradient-to-br from-purple-500/10 to-cyan-500/10 blur-3xl" />
    <div className="absolute bottom-1/4 right-1/4 h-40 w-40 rounded-full bg-gradient-to-br from-pink-500/10 to-yellow-500/10 blur-3xl" />
  </div>
);

export function Hero() {
  const { user } = useUser();
  const [mounted, setMounted] = useState(false);
  const heroImage1 = placeHolderImages.find(img => img.id === "hero-1");

  useEffect(() => {
    setMounted(true);
  }, []);

  // Default to signup for SSR to match initial client state
  const conversionLink = (mounted && user) ? "/practice-tests" : "/signup";
  const buttonText = (mounted && user) ? "Continue Studying" : "Start Learning Free";

  return (
    <section className="relative flex min-h-[calc(100vh-64px)] w-full items-center justify-center overflow-hidden py-8 md:py-12 lg:py-0" suppressHydrationWarning>
      <div className="absolute inset-0 h-full w-full animated-gradient" />
      <div className="absolute inset-0 bg-background/80" />

      {heroImage1 && (
        <Image
          src={heroImage1.imageUrl}
          alt={heroImage1.description}
          fill
          className="object-cover opacity-5"
          data-ai-hint={heroImage1.imageHint}
          priority
        />
      )}
      
      <HeroBackgroundIcons />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 md:grid-cols-2">
        <div className="flex flex-col items-start gap-5 animate-fade-in-up">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 rounded-full border border-border bg-secondary/50 px-4 py-1.5 shadow-sm">
                <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent"></span>
                </span>
                <span className="font-accent text-xs font-bold text-primary uppercase tracking-wider">NEET Focused Learning</span>
            </div>
          </div>
          <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary md:text-7xl lg:text-8xl">
            <span className="text-gradient">Master</span> Anything.
            <br />
            Remember <span className="text-gradient">Everything.</span>
          </h1>
          <p className="max-w-md text-lg text-muted-foreground font-medium leading-relaxed">
            The intelligent study platform built for ambitious learners who demand more than memorization.
          </p>
          <div className="flex w-full flex-col gap-5 sm:w-auto sm:flex-row sm:items-center mt-2">
            <AnimatedButton href={conversionLink}>
              {buttonText}
            </AnimatedButton>
            
            <Link href="/features" scroll={false} className="cta-underline group">
              <span className="hover-underline-animation">
                See How Vidhyaly Works
              </span>
              <svg id="arrow-horizontal" xmlns="http://www.w3.org/2000/svg" width="30" height="10" viewBox="0 0 46 16">
                <path id="Path_10" data-name="Path 10" d="M8,0,6.545,1.455l5.506,5.506H-30V9.039H12.052L6.545,14.545,8,16l8-8Z" transform="translate(30)" fill="currentColor" />
              </svg>
            </Link>
          </div>
        </div>
        <div className="relative hidden h-[550px] w-full md:block animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            {/* AI Tutor Card */}
            <div className="absolute top-12 right-0 h-48 w-60 rounded-2xl bg-white/10 p-4 shadow-soft backdrop-blur-lg border border-white/20 transform -rotate-12 transition-transform hover:scale-110 hover:rotate-0 z-20">
                <div className="flex flex-col h-full items-center justify-center text-center text-foreground">
                    <div className="flex items-end gap-2">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 6C13.66 6 15 7.34 15 9C15 10.66 13.66 12 12 12C10.34 12 9 10.66 9 9C9 7.34 10.34 6 12 6ZM12 20C9.5 20 7.33 18.72 6 16.97C6.03 14.98 10 13.9 12 13.9C13.99 13.9 17.97 14.98 18 16.97C16.67 18.72 14.5 20 12 20Z" fill="currentColor" className="text-accent"/>
                        </svg>
                        <Bot size={52} strokeWidth={1.5} className="text-primary" />
                        <BrainCircuit size={24} className="text-accent/80" />
                    </div>
                    <p className="font-accent font-bold text-lg mt-2">Vidhyaly AI</p>
                    <p className="text-xs text-muted-foreground font-semibold">Instant Concept Mastery</p>
                </div>
            </div>

            {/* NEW: Gooey Flashcards Card */}
            <div className="absolute top-[30%] left-0 z-10 transform rotate-6 transition-all duration-500 hover:rotate-0">
                <div className="gooey-card">
                    <div className="background"></div>
                    <div className="logo-text">
                        <div className="flex flex-col items-center gap-1">
                            <Star className="text-white fill-white mb-1" size={32} />
                            <span className="tracking-[4px]">Flashcards</span>
                        </div>
                    </div>
                    <Link href="/flashcards">
                        <div className="box box1">
                            <span className="icon"><StickyNote className="text-white/80" size={24} /></span>
                        </div>
                    </Link>
                    <Link href="/smart-learn">
                        <div className="box box2">
                            <span className="icon"><Sparkles className="text-white/80" size={20} /></span>
                        </div>
                    </Link>
                    <Link href="/profile">
                        <div className="box box3">
                            <span className="icon"><Star className="text-white/80" size={16} /></span>
                        </div>
                    </Link>
                    <div className="box box4" />
                </div>
                <div className="mt-4 ml-4">
                    <p className="font-accent font-black text-lg text-primary uppercase tracking-tighter">High-Yield Bank</p>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Interactive revision</p>
                </div>
            </div>

            {/* Practice Tests Card */}
            <div className="absolute bottom-10 right-10 h-44 w-56 rounded-2xl bg-white/10 p-5 shadow-soft backdrop-blur-lg border border-white/20 transform rotate-12 transition-transform hover:scale-110 hover:rotate-0 z-20">
                <div className="flex flex-col h-full justify-center text-foreground">
                    <div className="flex items-center gap-2">
                        <CheckCircle size={16} className="text-green-500" />
                        <p className="text-xs font-accent font-bold text-muted-foreground">Q1: Correct</p>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                        <BookOpen size={16} className="text-blue-500" />
                        <p className="text-xs font-accent font-bold text-muted-foreground">Q2: Deep Review</p>
                    </div>
                    <div className="flex items-center justify-between mt-5">
                        <p className="font-accent font-black text-lg text-primary tracking-tight">Practice</p>
                        <div className="flex items-center gap-0.5">
                             <span className="font-black text-green-500 text-xl tracking-tighter">98</span>
                             <Percent size={14} className="text-green-500 font-bold" />
                        </div>
                    </div>
                     <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Chapter-wise MCQs</p>
                </div>
            </div>
        </div>
      </div>
    </section>
  );
}
