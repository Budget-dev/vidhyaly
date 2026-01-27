import { Button } from "@/components/ui/button";

export function Cta() {
  return (
    <section className="container mx-auto max-w-4xl py-24 px-4 sm:py-32">
      <div className="relative overflow-hidden rounded-lg bg-secondary/30 p-8 text-center shadow-soft md:p-16">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-cyan-600/20"></div>
        <div className="relative z-10">
          <h2 className="font-headline text-4xl font-extrabold tracking-tighter text-primary sm:text-5xl">
            Ready to <span className="text-gradient">Elevate</span> Your Learning?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Join millions of students and professionals who are already studying smarter with QuizPro.
          </p>
          <div className="mt-8 flex justify-center">
            <Button size="lg" className="bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white font-bold shadow-lg transition-transform hover:scale-105">
              Start Learning Free Today
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
