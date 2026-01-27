import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { placeHolderImages } from '@/lib/placeholder-images';

const testimonials = [
  {
    id: 'testimonial-1',
    name: "Sarah L.",
    title: "Medical Student, UCLA",
    text: "QuizPro's spaced repetition is a lifesaver. I've cut my study time in half and my retention has never been better. It's an essential tool for med school.",
    avatarInitial: "SL",
    imageHint: "woman portrait"
  },
  {
    id: 'testimonial-2',
    name: "David C.",
    title: "Software Engineer",
    text: "I used QuizPro to prep for coding interviews. The AI Tutor helped me understand complex algorithms in a way that no book ever could. I got the job!",
    avatarInitial: "DC",
    imageHint: "man portrait"
  },
  {
    id: 'testimonial-3',
    name: "Maria G.",
    title: "History Major",
    text: "The ability to create rich study guides with images and collaborate with classmates is a game-changer. Group study sessions are actually productive now.",
    avatarInitial: "MG",
    imageHint: "person portrait"
  },
];

export function Testimonials() {
  return (
    <section className="bg-secondary/20 py-24 sm:py-32">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="mb-12 text-center">
          <h2 className="font-headline text-4xl font-extrabold tracking-tighter text-primary sm:text-5xl">
            Loved by <span className="text-gradient">Ambitious Learners</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Don't just take our word for it. Here's what our users are saying.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map(testimonial => {
            const testimonialImage = placeHolderImages.find(img => img.id === testimonial.id);
            return (
              <Card key={testimonial.name} className="border-border/50 bg-secondary/30">
                <CardContent className="pt-6">
                  <p className="text-muted-foreground">"{testimonial.text}"</p>
                  <div className="mt-4 flex items-center gap-4">
                    {testimonialImage && (
                       <Avatar>
                        <AvatarImage src={testimonialImage.imageUrl} alt={testimonial.name} data-ai-hint={testimonial.imageHint} />
                        <AvatarFallback>{testimonial.avatarInitial}</AvatarFallback>
                      </Avatar>
                    )}
                    <div>
                      <p className="font-bold text-primary">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.title}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  );
}
