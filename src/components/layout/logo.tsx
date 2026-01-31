
import { GraduationCap } from 'lucide-react';
import Link from 'next/link';

export const Logo = () => (
  <Link href="/" scroll={false} className="flex items-center gap-2" aria-label="QuizletPro home page">
    <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-green-400 to-blue-500">
       <GraduationCap className="text-white" size={18} />
    </div>
    <div className="flex flex-col">
      <span className="text-lg font-bold font-headline text-primary leading-none">
        QuizletPro
      </span>
      <span className="text-[9px] font-bold text-green-500 tracking-widest opacity-90">
        LEARN WITH FUN
      </span>
    </div>
  </Link>
);
