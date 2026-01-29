
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useUser } from '@/firebase/auth/use-user';
import { getFirebaseServices } from '@/firebase/config';
import { useDoc } from '@/firebase/firestore/use-doc';
import { doc, type Firestore } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Flame, Target, BookOpen, BarChart, Trophy, CalendarCheck2 } from 'lucide-react';
import { isToday } from 'date-fns';
import { AnalyticsData } from '@/lib/types';
import { LoadingAnimation } from '@/components/ui/loading-animation';

const StatCard = ({ title, value, icon: Icon, unit = '' }: { title: string; value: string | number; icon: React.ElementType, unit?: string }) => (
    <Card className="shadow-soft">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
            <Icon className="h-5 w-5 text-accent" />
        </CardHeader>
        <CardContent>
            <div className="text-4xl font-bold">{value}{unit}</div>
        </CardContent>
    </Card>
);

const DashboardSkeleton = () => (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
    </div>
);

export default function DashboardPage() {
    const { user, isUserLoading } = useUser();
    const [firestore, setFirestore] = useState<Firestore | null>(null);

    useEffect(() => {
        const services = getFirebaseServices();
        setFirestore(services.firestore);
    }, []);

    const analyticsRef = useMemo(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'analytics', user.uid);
    }, [firestore, user]);

    const { data: analytics, isLoading, error } = useDoc<AnalyticsData>(analyticsRef);

    if (isUserLoading) {
        return (
            <div className="container mx-auto flex flex-col items-center justify-center min-h-screen">
                <LoadingAnimation />
            </div>
        );
    }
    
    const isDataLoading = isLoading || !firestore;

    if (isDataLoading && user) {
       return <div className="container mx-auto py-16 px-4"><DashboardSkeleton /></div>;
    }
    
    if (error) {
        return <div className="text-center text-red-500 py-16">Error loading your data. Please try again later.</div>;
    }

    const accuracy = analytics && analytics.mcqsAttempted > 0 
        ? Math.round((analytics.mcqsCorrect / analytics.mcqsAttempted) * 100) 
        : 0;

    const activityToday = analytics ? isToday(new Date(analytics.lastActivityDate)) : false;

    return (
        <div className="container mx-auto py-12 px-4 md:py-16">
            <div className="mb-10">
                <h1 className="font-headline text-4xl md:text-5xl font-extrabold tracking-tighter text-primary">
                    Welcome back, <span className="text-gradient">{user?.displayName || 'Learner'}!</span>
                </h1>
                <p className="mt-2 text-lg text-muted-foreground">
                    {user ? "Here's a snapshot of your learning journey." : "Log in to track your progress and see your stats."}
                </p>
            </div>

            {user ? (
                 <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                     <Card className="shadow-soft flex flex-col items-center justify-center text-center">
                        <CardHeader>
                            <CardTitle className="text-sm font-medium text-muted-foreground">Today&apos;s Activity</CardTitle>
                        </CardHeader>
                        <CardContent>
                           {activityToday ? (
                               <>
                                <CalendarCheck2 className="h-16 w-16 text-green-500 mx-auto" strokeWidth={1.5} />
                                <p className="text-xl font-bold mt-2 text-green-600">Goal Met!</p>
                                <p className="text-sm text-muted-foreground">You studied today. Keep it up!</p>
                               </>
                           ) : (
                               <>
                                <CalendarCheck2 className="h-16 w-16 text-muted-foreground/50 mx-auto" strokeWidth={1.5} />
                                <p className="text-xl font-bold mt-2">Study Today</p>
                                 <p className="text-sm text-muted-foreground">Complete a lesson to keep your streak.</p>
                               </>
                           )}
                        </CardContent>
                    </Card>
                    <StatCard title="Current Streak" value={analytics?.currentStreak || 0} icon={Flame} unit=" days" />
                    <StatCard title="Longest Streak" value={analytics?.longestStreak || 0} icon={Trophy} unit=" days" />
                    <StatCard title="MCQ Accuracy" value={accuracy} icon={Target} unit="%" />
                    <StatCard title="MCQs Answered" value={analytics?.mcqsAttempted || 0} icon={BarChart} />
                    <StatCard title="Flashcards Studied" value={analytics?.flashcardsStudied || 0} icon={BookOpen} />
                </div>
            ) : (
                 <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <h3 className="text-xl font-bold text-primary">Log in to see your progress!</h3>
                    <p className="text-muted-foreground mt-2">Your personal dashboard is waiting for you.</p>
                </div>
            )}
            
            <div className="mt-16 text-center">
               {!user ? (
                 <Button asChild size="lg" className="bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white font-bold">
                    <Link href="/login">Log In to Start Learning</Link>
                </Button>
               ) : (
                <Button asChild size="lg" className="bg-gradient-to-r from-[#8B5CF6] to-[#06B6D4] text-white font-bold">
                    <Link href="/flashcards">Start a New Study Session</Link>
                </Button>
               )}
            </div>
        </div>
    );
}

    