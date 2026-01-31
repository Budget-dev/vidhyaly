'use client';

import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { useState, useEffect } from "react";

const FOOTER_SECTIONS = [
  {
    title: "Product",
    links: [
      { label: "Flashcards", href: "/flashcards" },
      { label: "Smart Learn", href: "/smart-learn" },
      { label: "Practice Tests", href: "/practice-tests" },
      { label: "AI Tutor", href: "/ai-tutor" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Community", href: "/community" },
      { label: "Help Center", href: "/help-center" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Press", href: "/press" },
    ],
  },
] as const;

export function Footer() {
  // Use a state for the year to avoid hydration mismatches if the 
  // server and client render times cross a year boundary.
  const [year, setYear] = useState<number | string>('2026');

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="mt-32 bg-secondary/50 py-16 border-t border-border/50">
      <div className="container mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 md:grid-cols-4">
        <div className="flex flex-col gap-4">
          <Logo />
          <p className="text-sm text-muted-foreground leading-relaxed">
            The intelligent study platform built for ambitious learners who demand more than memorization. 
            Master anything, remember everything.
          </p>
        </div>
        
        {FOOTER_SECTIONS.map((section) => (
          <div key={section.title} className="flex flex-col gap-4">
            <h4 className="font-accent text-sm font-bold uppercase tracking-widest text-primary">
              {section.title}
            </h4>
            <nav className="flex flex-col gap-2">
              {section.links.map((link) => (
                <Link 
                  key={link.label} 
                  href={link.href} 
                  className="text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        ))}
      </div>
      
      <div className="container mx-auto mt-12 max-w-7xl border-t border-border/20 px-4 pt-8">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <p className="text-center text-xs text-muted-foreground">
            © {year} QuizletPro. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link href="#" className="text-xs text-muted-foreground hover:text-primary transition-colors">Privacy Policy</Link>
            <Link href="#" className="text-xs text-muted-foreground hover:text-primary transition-colors">Terms of Service</Link>
            <Link href="#" className="text-xs text-muted-foreground hover:text-primary transition-colors">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
