'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';

interface AnimatedButtonProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

export function AnimatedButton({ href, children, className }: AnimatedButtonProps) {
  return (
    <Link href={href} className="inline-block">
      <button className={cn("learn-more-btn", className)}>
        <span className="circle" aria-hidden="true">
          <span className="icon arrow"></span>
        </span>
        <span className="button-text">{children}</span>
      </button>
    </Link>
  );
}