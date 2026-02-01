import Link from 'next/link';

export const Logo = () => (
  <Link href="/" scroll={false} className="flex items-center gap-2" aria-label="Vidhyaly home page">
    <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#06B6D4] shadow-lg shadow-[#8B5CF6]/20">
       <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white">
          <path d="M12 4C13.1046 4 14 3.10457 14 2C14 0.89543 13.1046 0 12 0C10.8954 0 10 0.89543 10 2C10 3.10457 10.8954 4 12 4Z" fill="currentColor"/>
          <path d="M18.5 8.5L15 11L12 9L9 11L5.5 8.5L4 10L8 14L12 12L16 14L20 10L18.5 8.5Z" fill="currentColor"/>
          <path d="M12 14L10 24H14L12 14Z" fill="currentColor"/>
       </svg>
    </div>
    <div className="flex flex-col">
      <span className="text-xl font-black font-headline text-primary leading-none tracking-tighter">
        VIDHYALY
      </span>
      <span className="text-[10px] font-black text-[#06B6D4] tracking-[0.2em] uppercase mt-0.5">
        LEARN & GROW
      </span>
    </div>
  </Link>
);
