
import Link from 'next/link';
import { cn } from '@/lib/utils';

// PERFORMANCE: Hoisted configuration prevents re-allocation during parent renders.
const tiers = [
  {
    name: "Free",
    price: "₹0",
    pricePeriod: "/ m",
    description: "Perfect for beginners starting their NEET preparation journey.",
    features: [
      "Up to 5 study sets",
      "Basic flashcards",
      "Limited AI Tutor access",
      "Community forums"
    ],
    buttonText: "Start for Free",
    isPopular: false,
  },
  {
    name: "Professional",
    price: "₹0",
    pricePeriod: "/ m",
    description: "For serious learners who want to excel with advanced AI tools.",
    features: [
      "Unlimited study sets",
      "Smart Learn & Spaced Repetition",
      "Full AI Tutor access",
      "Advanced progress analytics",
      "Expert-verified solutions"
    ],
    buttonText: "Get Pro for Free",
    isPopular: true,
  },
  {
    name: "Institutes",
    price: "Custom",
    pricePeriod: "",
    description: "For coaching centers and schools running large batches.",
    features: [
      "All Professional features",
      "Bulk user management",
      "Teacher dashboards",
      "Custom test generation",
      "Priority support"
    ],
    buttonText: "Contact Us",
    isPopular: false,
  },
];

export function Pricing() {
  return (
    <section className="container mx-auto max-w-7xl py-16 px-4 sm:py-20">
      <div className="mb-12 text-center">
        <h2 className="font-headline text-4xl font-extrabold tracking-tighter text-primary sm:text-5xl">
          Choose Your <span className="text-gradient">Success Plan</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          Transparent pricing designed for students and educators.
        </p>
      </div>
      
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3 place-items-center">
        {tiers.map((tier) => (
          <div 
            key={tier.name} 
            className="bg-white p-2.5 rounded-[16px] shadow-[0_30px_30px_-25px_rgba(0,38,255,0.2)] max-w-[320px] w-full border border-border/50 transition-transform hover:scale-[1.02]"
          >
            <div className="bg-[#ecf0ff] p-6 pt-12 rounded-[12px] relative flex flex-col h-full min-h-[500px]">
              {/* Floating Pricing Badge */}
              <span className="absolute top-0 right-0 bg-[#bed6fb] rounded-l-full py-2.5 px-4 flex items-center font-bold text-[#425475] text-xl shadow-sm">
                <span>
                  {tier.price}
                  {tier.pricePeriod && (
                    <small className="text-[#707a91] text-xs ml-1 font-normal">
                      {tier.pricePeriod}
                    </small>
                  )}
                </span>
              </span>

              {/* Header */}
              <p className="font-bold text-2xl text-[#425675]">{tier.name}</p>
              <p className="text-[#697e91] text-sm mt-3 leading-relaxed">
                {tier.description}
              </p>
              
              {/* Features List */}
              <ul className="mt-8 space-y-4 flex-grow">
                {tier.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-[#697e91]">
                    <span className="bg-[#1FCAC5] rounded-full p-1 text-white shrink-0 mt-0.5">
                      <svg height={12} width={12} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path 
                          fill="none" 
                          stroke="currentColor" 
                          strokeWidth="4" 
                          d="M4 12l6 6L20 6" 
                        />
                      </svg>
                    </span>
                    <span className="leading-tight">{feature}</span>
                  </li>
                ))}
              </ul>
              
              {/* Action Button */}
              <div className="mt-8">
                <Link 
                  className={cn(
                    "block text-center py-3.5 px-4 rounded-lg w-full font-bold transition-all duration-200 text-white shadow-md",
                    tier.isPopular 
                      ? 'bg-[#6558d3] hover:bg-[#4133B7] hover:shadow-lg' 
                      : 'bg-[#425475] hover:bg-[#32415a]'
                  )} 
                  href={tier.name === "Institutes" ? "/contact" : "/signup"}
                >
                  {tier.buttonText}
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-12 text-center">
        <p className="text-sm text-muted-foreground">
          All plans include access to our public NEET question bank.
        </p>
      </div>
    </section>
  );
}
