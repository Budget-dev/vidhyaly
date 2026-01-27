import { Hero } from '@/components/sections/hero';
import { StudyTools } from '@/components/sections/study-tools';
import { Differentiators } from '@/components/sections/differentiators';
import { SubjectAreas } from '@/components/sections/subject-areas';
import { Pricing } from '@/components/sections/pricing';
import { Testimonials } from '@/components/sections/testimonials';
import { Cta } from '@/components/sections/cta';

export default function Home() {
  return (
    <div className="flex flex-col">
      <Hero />
      <StudyTools />
      <Differentiators />
      <SubjectAreas />
      <Testimonials />
      <Pricing />
      <Cta />
    </div>
  );
}
