'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Check } from 'lucide-react';

export default function SeedPage() {
  return (
    <div className="container mx-auto flex min-h-[calc(100vh-200px)] items-center justify-center py-16 px-4">
      <div className="grid w-full max-w-2xl grid-cols-1 gap-8">
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Database Seeding</CardTitle>
                <CardDescription>
                The database seeding process is now fully automatic.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center text-lg font-semibold">
                    <Check className="mr-2 h-5 w-5 text-green-500" />
                    Seeding is handled automatically on first app load. No action is needed here.
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
