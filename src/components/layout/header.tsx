"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  BookOpen, 
  ChevronDown, 
  FileCheck, 
  FileText, 
  Layers, 
  RefreshCw, 
  Signal, 
  Users,
  Loader2,
  Bot
} from 'lucide-react';
import { useUser } from "@/firebase/auth/use-user";
import { UserMenu } from "@/components/auth/user-menu";
import { ThemeSwitch } from "@/components/theme-switch";

export function Header() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();

  const studentTools = [
    { href: '/flashcards', label: 'Flashcards', icon: Layers },
    { href: '/smart-learn', label: 'Learn', icon: RefreshCw },
    { href: '/study-guides', label: 'Study Guides', icon: FileText },
    { href: '/practice', label: 'Practice MCQs', icon: FileCheck },
    { href: '/ai-tutor', label: 'AI Tutor', icon: Bot },
    { href: '/expert-solutions', label: 'Expert solutions', icon: BookOpen },
    { href: '/group-study', label: 'Study groups', icon: Users },
  ];

  const teacherTools = [
    { href: '/live', label: 'Live Teacher', icon: Signal },
  ];

  const renderAuthSection = () => {
    if (isUserLoading) {
      return <div className="w-[78px] flex justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>;
    }
    if (user) {
      return <UserMenu user={user} />;
    }
    return (
      <>
        <Button variant="ghost" asChild>
          <Link href="/login">Log In</Link>
        </Button>
        <Button asChild className="bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white font-bold">
           <Link href="/signup">Sign Up</Link>
        </Button>
      </>
    );
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b bg-background/80 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Logo />
        <nav className="hidden items-center gap-6 md:flex">
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary focus:outline-none data-[state=open]:text-primary [&[data-state=open]>svg]:rotate-180">
              Study tools
              <ChevronDown className="h-4 w-4 transition-transform duration-200" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Students</DropdownMenuLabel>
                {studentTools.map((tool) => (
                  <DropdownMenuItem key={tool.href} onSelect={() => router.push(tool.href)} className="cursor-pointer">
                    <tool.icon className="mr-2 h-4 w-4" />
                    <span>{tool.label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel>Teachers</DropdownMenuLabel>
                {teacherTools.map((tool) => (
                  <DropdownMenuItem key={tool.href} onSelect={() => router.push(tool.href)} className="cursor-pointer">
                    <tool.icon className="mr-2 h-4 w-4" />
                    <span>{tool.label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link href="/subject-areas" className="text-sm font-medium text-muted-foreground hover:text-primary">
            Subject areas
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          {renderAuthSection()}
          <ThemeSwitch />
        </div>
      </div>
    </header>
  );
}
