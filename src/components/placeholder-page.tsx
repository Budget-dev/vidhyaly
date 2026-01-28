import { Mail, Construction } from 'lucide-react';

type PlaceholderPageProps = {
  title: string;
  description?: string;
};

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="flex min-h-[calc(100vh-200px)] items-center justify-center py-16 px-4">
      <div className="text-center">
        <Construction className="mx-auto h-12 w-12 text-accent" />
        <h1 className="mt-6 font-headline text-4xl sm:text-5xl font-extrabold tracking-tighter text-primary">
          {title}: Coming Soon
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground mx-auto">
          {description || "This feature is currently under active development. We're working hard to bring you an amazing experience!"}
        </p>
        <div className="mt-8 rounded-lg border border-dashed p-4 max-w-md mx-auto bg-secondary/50">
            <div className="flex items-center justify-center gap-3 text-sm text-muted-foreground">
                <Mail className="h-5 w-5" />
                <span>For more information, please contact the developer.</span>
            </div>
        </div>
      </div>
    </div>
  );
}
