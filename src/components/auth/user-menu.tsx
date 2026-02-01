
'use client';

import { signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { useUser } from '@/firebase/auth/use-user';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut, User as UserIcon, LayoutDashboard, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

interface UserMenuProps {
  user: User;
}

export function UserMenu({ user }: UserMenuProps) {
  const { auth } = useUser();
  const { toast } = useToast();
  const router = useRouter();

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      toast({
        title: 'Logged Out',
        description: 'You have been successfully logged out.',
      });
    } catch (error: any) {
      console.error("Logout Error:", error);
      toast({
        variant: "destructive",
        title: "Logout Failed",
        description: "An error occurred while logging out. Please try again."
      });
    }
  };
  
  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger>
        <Avatar className="cursor-pointer border-2 border-transparent hover:border-primary/20 transition-all">
          {user.photoURL ? (
            <AvatarImage src={user.photoURL} alt={user.displayName || 'User'} />
          ) : null}
          <AvatarFallback className="bg-primary text-primary-foreground font-bold">{getInitials(user.displayName)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 shadow-soft border-slate-200">
        <DropdownMenuLabel>
            <div className="flex flex-col space-y-1">
                <p className="text-sm font-bold leading-none">{user.displayName || 'User'}</p>
                <p className="text-xs leading-none text-muted-foreground truncate">{user.email}</p>
            </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => router.push('/practice-tests', { scroll: false })} className="cursor-pointer py-2">
          <LayoutDashboard className="mr-2 h-4 w-4 text-slate-500" />
          <span className="font-medium">Dashboard</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => router.push('/profile', { scroll: false })} className="cursor-pointer py-2">
          <UserIcon className="mr-2 h-4 w-4 text-slate-500" />
          <span className="font-medium">Profile</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => router.push('/settings/ai', { scroll: false })} className="cursor-pointer py-2">
          <Sparkles className="mr-2 h-4 w-4 text-[#8B5CF6]" />
          <span className="font-medium">AI Workspace</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleLogout} className="cursor-pointer text-red-500 focus:text-red-500 py-2">
          <LogOut className="mr-2 h-4 w-4" />
          <span className="font-bold uppercase tracking-wider text-[10px]">Log Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
