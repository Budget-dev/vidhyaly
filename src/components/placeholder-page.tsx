type PlaceholderPageProps = {
  title: string;
  description?: string;
};

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="flex min-h-[calc(100vh-200px)] items-center justify-center py-16">
      <div className="text-center">
        <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary">
          {title}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          {description || "This feature is under construction. Check back soon!"}
        </p>
      </div>
    </div>
  );
}
