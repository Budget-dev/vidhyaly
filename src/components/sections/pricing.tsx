import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Check } from 'lucide-react';

const tiers = [
  {
    name: "Free",
    price: "$0",
    description: "For casual learners starting their journey.",
    features: ["Up to 5 study sets", "Basic flashcards", "Limited AI Tutor access"],
    buttonText: "Start for Free",
    variant: 'secondary'
  },
  {
    name: "Pro",
    price: "₹199",
    pricePeriod: "/ month",
    description: "For serious learners who want to excel.",
    features: [
      "Everything in Free, plus:",
      "Unlimited study sets",
      "Smart Learn & Spaced Repetition",
      "Full AI Tutor access",
      "Advanced analytics",
      "Practice tests"
    ],
    buttonText: "Unlock Pro",
    variant: 'primary',
    isPopular: true,
  },
  {
    name: "Team",
    price: "Contact Us",
    description: "For schools and organizations.",
    features: ["All Pro features", "Centralized billing", "User management", "Priority support"],
    buttonText: "Contact Sales",
    variant: 'secondary'
  },
];

export function Pricing() {
  return (
    <section className="container mx-auto max-w-7xl py-24 px-4 sm:py-32">
      <div className="mb-12 text-center">
        <h2 className="font-headline text-4xl font-extrabold tracking-tighter text-primary sm:text-5xl">
          Choose Your <span className="text-gradient">Plan</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          Simple, transparent pricing. No hidden fees.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {tiers.map(tier => (
          <Card key={tier.name} className={`relative flex flex-col border-border/50 bg-secondary/30 ${tier.isPopular ? 'border-accent shadow-soft' : ''}`}>
            {tier.isPopular && (
              <div className="absolute -top-4 right-4 rounded-full bg-accent px-4 py-1 font-accent text-sm text-accent-foreground">
                Most Popular
              </div>
            )}
            <CardHeader className="flex-grow-0">
              <CardTitle className="font-accent text-2xl text-accent">{tier.name}</CardTitle>
              <div className="flex items-baseline gap-2">
                <span className="font-headline text-4xl font-bold text-primary">{tier.price}</span>
                {tier.pricePeriod && <span className="text-muted-foreground">{tier.pricePeriod}</span>}
              </div>
              <CardDescription>{tier.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <ul className="space-y-3">
                {tier.features.map(feature => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-green-400" />
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button
                size="lg"
                className={`w-full font-bold ${tier.variant === 'primary' ? 'bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white' : 'bg-primary text-primary-foreground'}`}
              >
                {tier.buttonText}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </section>
  );
}
