"use client";

import React, { useCallback, useState, useEffect } from "react";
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
  Sheet, 
  SheetContent, 
  SheetDescription,
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from "@/components/ui/sheet";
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
  GraduationCap,
  Atom,
  LayoutGrid,
  Menu,
  Sparkles,
  Smile,
  Highlighter
} from 'lucide-react';
import { useUser } from "@/firebase/auth/use-user";
import { UserMenu } from "@/components/auth/user-menu";
import { ThemeSwitch } from "@/components/theme-switch";

const STUDENT_TOOLS = [
  { href: '/flashcards', label: 'Flashcards', icon: Layers },
  { href: '/smart-learn', label: 'Learn', icon: RefreshCw },
  { href: '/study-materials', label: 'Materials', icon: FileText },
  { href: '/revisions', label: 'Revisions', icon: Highlighter },
  { href: '/practice', label: 'Practice MCQs', icon: FileCheck },
  { href: '/ai-tutor', label: 'AI Tutor', icon: Bot },
  { href: '/expert-solutions', label: 'Achievers', icon: BookOpen },
  { href: '/group-study', label: 'Communities', icon: Users },
] as const;

const AI_FRIEND_TOOLS = [
  { href: '/tutor-assistant', label: 'Vidhyaly Mitra', icon: Smile },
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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const navigateTo = useCallback((href: string) => {
    setIsMobileMenuOpen(false);
    router.push(href, { scroll: false });
  }, [router]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b bg-background/80 backdrop-blur-sm transition-all duration-300">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <div className="flex flex-1 items-center justify-start">
          <Logo />
        </div>

        {mounted && (
          <nav className="hidden flex-1 items-center justify-center gap-6 lg:flex">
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
                      className="cursor-pointer focus:bg-primary focus:text-primary-foreground"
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
                      className="cursor-pointer focus:bg-primary focus:text-primary-foreground"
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
                      <DropdownMenuLabel>Workspace</DropdownMenuLabel>
                      <DropdownMenuItem onSelect={() => navigateTo('/settings/ai')} className="cursor-pointer focus:bg-primary focus:text-primary-foreground">
                        <Sparkles className="mr-2 h-4 w-4 text-[#8B5CF6]" />
                        <span>AI Workspace</span>
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu modal={false}>
              <DropdownMenuTrigger className="flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-primary focus:outline-none data-[state=open]:text-primary [&[data-state=open]>svg]:rotate-180">
                AI Friend
                <ChevronDown className="h-4 w-4 transition-transform duration-200" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Companion</DropdownMenuLabel>
                  {AI_FRIEND_TOOLS.map((tool) => (
                    <DropdownMenuItem 
                      key={tool.href} 
                      onSelect={() => navigateTo(tool.href)} 
                      className="cursor-pointer focus:bg-primary focus:text-primary-foreground"
                    >
                      <tool.icon className="mr-2 h-4 w-4 text-accent" />
                      <span>{tool.label}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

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
                      className="cursor-pointer focus:bg-primary focus:text-primary-foreground"
                    >
                      <item.icon className="mr-2 h-4 w-4" />
                      <span>{item.label}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>
        )}
        
        <div className="flex flex-1 items-center justify-end gap-2 sm:gap-4">
          {mounted && (
            <div className="lg:hidden">
              <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[280px] p-0">
                  <SheetHeader className="p-6 border-b text-left">
                    <SheetTitle>
                      <Logo />
                    </SheetTitle>
                    <SheetDescription className="sr-only">
                      Access Vidhyaly's study tools and subject areas.
                    </SheetDescription>
                  </SheetHeader>
                  <div className="flex flex-col p-4 space-y-6 overflow-y-auto h-[calc(100vh-80px)]">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3 px-2">Student Arsenal</p>
                      <div className="grid grid-cols-1 gap-1">
                        {STUDENT_TOOLS.map((tool) => (
                          <button 
                            key={tool.href} 
                            onClick={() => navigateTo(tool.href)}
                            className="flex w-full items-center gap-3 p-3 rounded-xl hover:bg-secondary transition-colors text-sm font-bold text-slate-700 text-left"
                          >
                            <tool.icon className="h-4 w-4 text-[#8B5CF6]" />
                            {tool.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3 px-2">Live Classes</p>
                      <div className="grid grid-cols-1 gap-1">
                        {TEACHER_TOOLS.map((tool) => (
                          <button 
                            key={tool.href} 
                            onClick={() => navigateTo(tool.href)}
                            className="flex w-full items-center gap-3 p-3 rounded-xl hover:bg-secondary transition-colors text-sm font-bold text-slate-700 text-left"
                          >
                            <tool.icon className="h-4 w-4 text-primary" />
                            {tool.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3 px-2">AI Companion</p>
                      <div className="grid grid-cols-1 gap-1">
                        {AI_FRIEND_TOOLS.map((tool) => (
                          <button 
                            key={tool.href} 
                            onClick={() => navigateTo(tool.href)}
                            className="flex w-full items-center gap-3 p-3 rounded-xl hover:bg-secondary transition-colors text-sm font-bold text-slate-700 text-left"
                          >
                            <tool.icon className="h-4 w-4 text-accent" />
                            {tool.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3 px-2">Personal AI</p>
                      <button 
                        onClick={() => navigateTo('/settings/ai')}
                        className="flex w-full items-center gap-3 p-3 rounded-xl hover:bg-secondary transition-colors text-sm font-bold text-slate-700 text-left"
                      >
                        <Sparkles className="mr-2 h-4 w-4 text-[#8B5CF6]" />
                        AI Workspace
                      </button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 min-w-[40px] sm:min-w-[120px]">
            {mounted && (isUserLoading ? (
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            ) : user ? (
              <UserMenu user={user} />
            ) : (
              <div className="flex items-center gap-1 sm:gap-2">
                <Button variant="ghost" size="sm" asChild className="h-8 px-2 sm:h-9 sm:px-4">
                  <Link href="/login" scroll={false}>Log In</Link>
                </Button>
                <Button size="sm" asChild className="bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white font-bold h-8 px-2 sm:h-9 sm:px-4 hidden xs:flex">
                   <Link href="/signup" scroll={false}>Sign Up</Link>
                </Button>
              </div>
            ))}
          </div>
          <ThemeSwitch />
        </div>
      </div>
    </header>
  );
}