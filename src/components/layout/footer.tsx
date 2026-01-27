import Link from "next/link";
import { Star } from "lucide-react";

const Logo = () => (
  <Link href="/" className="flex items-center gap-2">
    <Star className="text-accent" size={28} />
    <span className="text-xl font-bold font-headline text-primary">
      QuizPro
    </span>
  </Link>
);

export function Footer() {
  return (
    <footer className="mt-32 bg-secondary py-12">
      <div className="container mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 md:grid-cols-4">
        <div className="flex flex-col gap-4">
          <Logo />
          <p className="text-sm text-muted-foreground">
            The intelligent study platform for ambitious learners.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <h4 className="font-accent font-medium text-primary">Product</h4>
          <Link href="/flashcards" className="text-sm text-muted-foreground hover:text-primary">Flashcards</Link>
          <Link href="/smart-learn" className="text-sm text-muted-foreground hover:text-primary">Smart Learn</Link>
          <Link href="/practice-tests" className="text-sm text-muted-foreground hover:text-primary">Practice Tests</Link>
          <Link href="/ai-tutor" className="text-sm text-muted-foreground hover:text-primary">AI Tutor</Link>
        </div>
        <div className="flex flex-col gap-3">
          <h4 className="font-accent font-medium text-primary">Resources</h4>
          <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Blog</Link>
          <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Community</Link>
          <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Help Center</Link>
        </div>
        <div className="flex flex-col gap-3">
          <h4 className="font-accent font-medium text-primary">Company</h4>
          <Link href="#" className="text-sm text-muted-foreground hover:text-primary">About Us</Link>
          <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Careers</Link>
          <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Press</Link>
        </div>
      </div>
      <div className="container mx-auto mt-8 max-w-7xl border-t border-border/50 px-4 pt-8">
        <p className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} QuizPro. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
