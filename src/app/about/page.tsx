
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck, Zap, Globe, Users, Database, Cpu } from 'lucide-react';

const stats = [
  { label: "Concurrent Connections", value: "1M+", icon: Users, description: "Real-time sync for massive study groups." },
  { label: "Global Latency", value: "<100ms", icon: Zap, description: "Edge-cached content via Firebase Global CDN." },
  { label: "Data Integrity", value: "99.99%", icon: Database, description: "ACID compliant transactions via Cloud Firestore." },
];

export default function AboutPage() {
  return (
    <div className="container mx-auto py-16 px-4 max-w-5xl">
      <div className="text-center mb-16">
        <h1 className="font-headline text-5xl font-extrabold tracking-tighter text-primary">
          Our <span className="text-gradient">Mission</span>
        </h1>
        <p className="mt-6 text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
          QuizletPro was founded on a simple principle: <strong>memorization is not mastery.</strong> 
          We use generative AI to bridge the gap between reading information and understanding it deeply.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-none shadow-soft bg-secondary/30">
            <CardHeader className="pb-2">
              <stat.icon className="h-8 w-8 text-accent mb-2" />
              <CardTitle className="text-3xl font-bold">{stat.value}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-bold text-primary text-sm uppercase tracking-wider">{stat.label}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-12">
        <section>
          <h2 className="text-3xl font-bold text-primary mb-6 flex items-center gap-3">
            <Globe className="text-accent" />
            Enterprise-Grade Scalability
          </h2>
          <div className="prose prose-slate max-w-none text-muted-foreground">
            <p>
              Built on the backbone of <strong>Google Cloud Platform (GCP)</strong> and <strong>Firebase</strong>, 
              QuizletPro is architected to support millions of concurrent learners. Unlike traditional 
              educational tools, our infrastructure scales elastically.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8">
              <div className="p-6 rounded-xl border bg-card">
                <h4 className="font-bold text-primary mb-2 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-green-500" />
                  Real-time Database
                </h4>
                <p className="text-sm">
                  Utilizing Cloud Firestore, we support up to 1 million concurrent connections per database, 
                  ensuring that study groups and live classrooms remain perfectly synced regardless of traffic.
                </p>
              </div>
              <div className="p-6 rounded-xl border bg-card">
                <h4 className="font-bold text-primary mb-2 flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-purple-500" />
                  AI Infrastructure
                </h4>
                <p className="text-sm">
                  Our GenAI layer leverages distributed model processing. By allowing users to integrate 
                  their own API keys, we ensure horizontal scalability that isn't bottlenecked by central rate limits.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-primary text-primary-foreground p-8 md:p-12 rounded-3xl shadow-soft">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold mb-4">Master Anything. Remember Everything.</h2>
            <p className="opacity-80 text-lg">
              We aren't just building an app; we're building a smarter future for competitive exam preparation. 
              Our platform is ready for the next 10,000,000 learners. Are you ready to join them?
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
