import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Book, BrainCircuit, Users, ShieldCheck, Sparkle, StickyNote } from 'lucide-react';

const tools = [
  {
    icon: StickyNote,
    title: 'Flashcards',
    description: 'Create and master your subjects with smart flashcards.',
    link: '/flashcards',
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    icon: BrainCircuit,
    title: 'Smart Learn',
    description: 'Adaptive learning system tailored to your proficiency.',
    link: '/smart-learn',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: ShieldCheck,
    title: 'Practice Tests',
    description: 'Generate practice tests from your study materials.',
    link: '/practice-tests',
    gradient: 'from-orange-500 to-red-500',
  },
  {
    icon: Book,
    title: 'Study Guides',
    description: 'Create and share comprehensive study guides.',
    link: '/study-guides',
    gradient: 'from-teal-500 to-green-500',
  },
  {
    icon: Sparkle,
    title: 'AI Tutor',
    description: 'Your personal AI tutor, available 24/7.',
    link: '/ai-tutor',
    gradient: 'from-yellow-500 to-purple-500',
    isNew: true,
  },
  {
    icon: Users,
    title: 'Group Study',
    description: 'Collaborate with peers in real-time study sessions.',
    link: '/group-study',
    gradient: 'from-pink-500 to-violet-500',
  },
];

const ToolCard = ({ tool }: { tool: (typeof tools)[0] }) => {
  const Icon = tool.icon;
  return (
    <Link href={tool.link} className="group relative block h-full">
      <Card className="relative z-10 flex h-full transform flex-col justify-between overflow-hidden bg-secondary/30 transition-transform duration-300 ease-in-out group-hover:scale-105 group-hover:shadow-soft">
        <div className={`absolute inset-0 bg-gradient-to-br ${tool.gradient} opacity-20 group-hover:opacity-30 transition-opacity`}></div>
        <CardHeader className="relative">
          {tool.isNew && (
            <div className="absolute top-4 right-4 flex items-center gap-2 rounded-full bg-accent/80 px-3 py-1 font-accent text-xs text-accent-foreground">
              NEW <Sparkle className="h-3 w-3 animate-glow" />
            </div>
          )}
          <div className="rounded-lg bg-black/30 p-3 w-fit">
            <Icon className="h-8 w-8 text-white" />
          </div>
        </CardHeader>
        <CardContent className="relative flex flex-grow flex-col justify-end gap-2">
          <CardTitle className="font-headline text-2xl text-primary">{tool.title}</CardTitle>
          <p className="text-muted-foreground">{tool.description}</p>
          <div className="mt-4 flex items-center text-sm font-medium text-primary">
            Learn More <ArrowRight className="ml-2 h-4 w-4 transform transition-transform group-hover:translate-x-1" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export function StudyTools() {
  return (
    <section className="container mx-auto max-w-7xl py-24 px-4 sm:py-32">
      <div className="mb-12 text-center">
        <h2 className="font-headline text-4xl font-extrabold tracking-tighter text-primary sm:text-5xl">
          The Ultimate <span className="text-gradient">Study Toolkit</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          Everything you need to conquer your courses, all in one platform.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <ToolCard key={tool.title} tool={tool} />
        ))}
      </div>
    </section>
  );
}
