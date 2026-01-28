'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Database } from 'lucide-react';

export default function SeedPage() {
  return (
    <div className="container mx-auto flex min-h-[calc(100vh-200px)] items-start justify-center py-16 px-4">
      <div className="w-full max-w-2xl">
        <Card>
            <CardHeader className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/50">
                    <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
                </div>
                <CardTitle className="mt-4 text-2xl">Seeding is Automated</CardTitle>
                <CardDescription>
                    This application's database seeding is now handled automatically.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="mt-4 space-y-4 rounded-lg border bg-secondary/50 p-6 text-sm text-muted-foreground">
                    <div className="flex items-start gap-4">
                        <Database className="h-5 w-5 flex-shrink-0 text-accent" />
                        <p>
                            The public study materials (flashcards, MCQs, and chapters) are automatically populated into the database the first time the application starts.
                        </p>
                    </div>
                     <div className="flex items-start gap-4">
                        <Database className="h-5 w-5 flex-shrink-0 text-accent" />
                        <p>
                            You no longer need to perform any manual seeding actions. The system is designed to be self-sufficient and reliable.
                        </p>
                    </div>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
