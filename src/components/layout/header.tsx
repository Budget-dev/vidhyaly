"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";

const Logo = () => (
  <Link href="/" className="flex items-center gap-2">
    <Star className="text-accent" size={32} />
    <span className="text-2xl font-bold font-headline text-primary-foreground">
      QuizPro
    </span>
  </Link>
);

export function Header() {
  return (
    <header className="sticky top-4 z-50 mx-auto max-w-7xl px-4">
      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/30 p-4 backdrop-blur-lg">
        <Logo />
        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/features" className="text-sm font-medium text-gray-300 hover:text-white">
            Features
          </Link>
          <Link href="/pricing" className="text-sm font-medium text-gray-300 hover:text-white">
            Pricing
          </Link>
          <Link href="/contact" className="text-sm font-medium text-gray-300 hover:text-white">
            Contact
          </Link>
        </nav>
        <div className="flex items-center gap-4">
          <Button variant="ghost" className="hidden text-white sm:block">Log In</Button>
          <Button className="bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white font-bold">
            Sign Up
          </Button>
        </div>
      </div>
    </header>
  );
}
