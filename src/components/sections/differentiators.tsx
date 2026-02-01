
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Brain, Share2 } from 'lucide-react';
import Image from 'next/image';
import { placeHolderImages } from '@/lib/placeholder-images';

const features = [
  {
    icon: Brain,
    title: "AI-Powered Learning Path",
    description: "Our AI analyzes your progress and creates a personalized learning journey, adapting in real-time to help you master topics faster.",
    imageId: "differentiator-1"
  },
  {
    icon: BarChart,
    title: "Spaced Repetition Science",
    description: "We use proven memory science to show you flashcards at the perfect time, maximizing retention and minimizing study time.",
    imageId: "differentiator-2"
  },
  {
    icon: Share2,
    title: "Seamless Collaboration",
    description: "Study together with live cursors, shared notes, and group quizzes. See who's online and tackle subjects as a team.",
    imageId: "differentiator-3"
  }
];

export function Differentiators() {
  return (
    <section className="bg-secondary/20 py-16 sm:py-20">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="mb-10 text-center">
          <h2 className="font-headline text-4xl font-extrabold tracking-tighter text-primary sm:text-5xl">
            Why <span className="text-gradient">Vidhyaly</span> is Different
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            We've built a smarter way to learn, not just memorize.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            const featureImage = placeHolderImages.find(img => img.id === feature.imageId);
            return (
              <Card key={feature.title} className="flex flex-col overflow-hidden border-border/50 bg-secondary/30 shadow-soft">
                {featureImage && (
                  <div className="aspect-video overflow-hidden">
                    <Image
                      src={featureImage.imageUrl}
                      alt={featureImage.description}
                      width={600}
                      height={400}
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                      data-ai-hint={featureImage.imageHint}
                    />
                  </div>
                )}
                <CardHeader className="flex flex-row items-start gap-4">
                  <div className="rounded-lg bg-black/30 p-3 w-fit">
                    <Icon className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <CardTitle className="font-headline text-xl text-primary">{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  );
}
