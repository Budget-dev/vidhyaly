"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";

const Logo = () => (
  <Link href="/" className="flex items-center gap-2">
    <Star className="text-accent" size={28} />
    <span className="text-xl font-bold font-headline text-primary">
      QuizPro
    </span>
  </Link>
);

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b bg-background/80 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Logo />
        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/features" className="text-sm font-medium text-muted-foreground hover:text-primary">
            Features
          </Link>
          <Link href="/pricing" className="text-sm font-medium text-muted-foreground hover:text-primary">
            Pricing
          </Link>
          <Link href="/contact" className="text-sm font-medium text-muted-foreground hover:text-primary">
            Contact
          </Link>
        </nav>
        <div className="flex items-center gap-4">
          <Button variant="ghost">Log In</Button>
          <Button className="bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white font-bold">
            Sign Up
          </Button>
        </div>
      </div>
    </header>
  );
}
