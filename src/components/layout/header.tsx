
"use client";

import React, { useCallback } from "react";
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
  Bot,
  Settings,
  GraduationCap,
  Atom,
  LayoutGrid
} from 'lucide-react';
import { useUser } from "@/firebase/auth/use-user";
import { UserMenu } from "@/components/auth/user-menu";
import { ThemeSwitch } from "@/components/theme-switch";

// PERFORMANCE: Static definitions hoisted to module scope to prevent micro-jank during drag/re-render.
const STUDENT_TOOLS = [
  { href: '/flashcards', label: 'Flashcards', icon: Layers },
  { href: '/smart-learn', label: 'Learn', icon: RefreshCw },
  { href: '/study-guides', label: 'Study Guides', icon: FileText },
  { href: '/practice', label: 'Practice MCQs', icon: FileCheck },
  { href: '/ai-tutor', label: 'AI Tutor', icon: Bot },
  { href: '/expert-solutions', label: 'Expert solutions', icon: BookOpen },
  { href: '/group-study', label: 'Study groups', icon: Users },
] as const;

const TEACHER_TOOLS = [
  { href: '/live', label: 'Live Teacher', icon: Signal },
] as const;

const SUBJECT_AREAS = [
  { href: '/flashcards', label: 'NEET Path', icon: GraduationCap },
  { href: '/subject-areas', label: 'JEE Mains', icon: Atom },
  { href: '/subject-areas', label: 'All Subjects', icon: LayoutGrid },
] as const;

export function Header() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();

  const navigateTo = useCallback((href: string) => {
    // Explicitly disable scroll to prevent jumps when clicking nav items
    router.push(href, { scroll: false });
  }, [router]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b bg-background/80 backdrop-blur-sm transition-all duration-300">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <div className="flex flex-1 items-center justify-start">
          <Logo />
        </div>

        <nav className="hidden flex-1 items-center justify-center gap-6 lg:flex">
          {/* Study Tools Dropdown - modal={false} prevents body scroll lock jumps */}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger className="flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary focus:outline-none data-[state=open]:text-primary [&[data-state=open]>svg]:rotate-180">
              Study tools
              <ChevronDown className="h-4 w-4 transition-transform duration-200" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Students</DropdownMenuLabel>
                {STUDENT_TOOLS.map((tool) => (
                  <DropdownMenuItem 
                    key={tool.href} 
                    onSelect={() => navigateTo(tool.href)} 
                    className="cursor-pointer"
                  >
                    <tool.icon className="mr-2 h-4 w-4" />
                    <span>{tool.label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel>Teachers</DropdownMenuLabel>
                {TEACHER_TOOLS.map((tool) => (
                  <DropdownMenuItem 
                    key={tool.href} 
                    onSelect={() => navigateTo(tool.href)} 
                    className="cursor-pointer"
                  >
                    <tool.icon className="mr-2 h-4 w-4" />
                    <span>{tool.label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
              {user && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Admin</DropdownMenuLabel>
                    <DropdownMenuItem onSelect={() => navigateTo('/admin/ai-config')} className="cursor-pointer">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>AI Configuration</span>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Subject Areas Dropdown */}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger className="flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary focus:outline-none data-[state=open]:text-primary [&[data-state=open]>svg]:rotate-180">
              Subject areas
              <ChevronDown className="h-4 w-4 transition-transform duration-200" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Exam Paths</DropdownMenuLabel>
                {SUBJECT_AREAS.map((item) => (
                  <DropdownMenuItem 
                    key={item.label} 
                    onSelect={() => navigateTo(item.href)} 
                    className="cursor-pointer"
                  >
                    <item.icon className="mr-2 h-4 w-4" />
                    <span>{item.label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
        
        <div className="flex flex-1 items-center justify-end gap-4">
          <div className="flex items-center justify-end gap-2 min-w-[120px]">
            {isUserLoading ? (
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            ) : user ? (
              <UserMenu user={user} />
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/login" scroll={false}>Log In</Link>
                </Button>
                <Button size="sm" asChild className="bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white font-bold hidden sm:flex">
                   <Link href="/signup" scroll={false}>Sign Up</Link>
                </Button>
              </div>
            )}
          </div>
          <ThemeSwitch />
        </div>
      </div>
    </header>
  );
}
