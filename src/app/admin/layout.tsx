'use client';

import { useUser } from '@/firebase/auth/use-user';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ShieldAlert, Loader2, LayoutDashboard, Database, Layers, FileCheck, LogOut } from 'lucide-react';
import { signOut } from 'firebase/auth';

// Standardized Admin check including typo variation and known UIDs
const ADMIN_EMAILS = ['venkateshchop14@gmail.com', 'venkateshcop14@gmail.com'];
const ADMIN_UIDS = ['fbkUi5oaNPe0tZdLJfkqivnuBHC3', 'QysLvISQJEYf0KSCv2mPWOFKoww2'];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading, auth } = useUser();
  const router = useRouter();

  const isAdmin = user && (
    (user.email && ADMIN_EMAILS.includes(user.email.toLowerCase())) ||
    ADMIN_UIDS.includes(user.uid)
  );

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex h-screen flex-col items-center justify-center px-4 text-center bg-background">
        <ShieldAlert className="h-16 w-16 text-destructive mb-4" />
        <h1 className="text-3xl font-bold tracking-tighter uppercase">Restricted Access</h1>
        <p className="text-muted-foreground mt-2 max-w-md font-medium">
          This workspace is reserved for master administrators. If you are the owner, please log in with your primary credentials.
        </p>
        <div className="flex gap-4 mt-8">
            <Button asChild variant="outline" className="font-bold">
                <Link href="/">Back to Home</Link>
            </Button>
            <Button className="font-bold" onClick={() => auth && signOut(auth)}>Log Out</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-secondary/30">
      {/* Admin Sidebar */}
      <aside className="w-64 border-r bg-background flex flex-col shrink-0">
        <div className="p-6 border-b">
          <h2 className="text-lg font-black tracking-tighter text-primary flex items-center gap-2">
            <Database className="h-5 w-5 text-[#8B5CF6]" />
            ADMIN PANEL
          </h2>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/admin/syllabus" className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary text-sm font-bold transition-colors">
            <LayoutDashboard className="h-4 w-4" />
            Syllabus Manager
          </Link>
          <Link href="/admin/flashcards" className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary text-sm font-bold transition-colors">
            <Layers className="h-4 w-4" />
            Flashcard Master
          </Link>
          <Link href="/admin/mcqs" className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary text-sm font-bold transition-colors">
            <FileCheck className="h-4 w-4" />
            MCQ Bank
          </Link>
          <Link href="/admin/ai-config" className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary text-sm font-bold transition-colors">
            <Database className="h-4 w-4" />
            AI & PDF Manager
          </Link>
        </nav>

        <div className="p-4 border-t">
          <div className="p-3 bg-secondary/50 rounded-lg mb-4">
            <p className="text-[10px] font-black text-muted-foreground uppercase">Logged in as</p>
            <p className="text-xs font-bold truncate">{user?.email}</p>
          </div>
          <Button variant="ghost" className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50 font-bold" onClick={() => auth && signOut(auth)}>
            <LogOut className="mr-2 h-4 w-4" />
            Log Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-8">
        {children}
      </main>
    </div>
  );
}