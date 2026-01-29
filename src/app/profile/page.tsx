'use client';

import { useState, useEffect, useMemo } from 'react';
import { useUser } from '@/firebase/auth/use-user';
import { getFirebaseServices } from '@/firebase/config';
import { useDoc } from '@/firebase/firestore/use-doc';
import { doc, updateDoc, type Firestore } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Edit, User as UserIcon, Flame, Target, BookOpen, BarChart, Trophy, Share2, Award } from 'lucide-react';
import { AnalyticsData } from '@/lib/types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const StatCard = ({ title, value, icon: Icon, unit = '' }: { title: string; value: string | number; icon: React.ElementType, unit?: string }) => (
    <Card className="shadow-soft text-center">
        <CardContent className="p-4">
            <Icon className="h-8 w-8 text-accent mx-auto mb-2" />
            <div className="text-3xl font-bold">{value}{unit}</div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
        </CardContent>
    </Card>
);

const ProfileSkeleton = () => (
    <div className="container mx-auto max-w-4xl py-12 px-4">
        <div className="flex flex-col items-center gap-6">
            <Skeleton className="h-32 w-32 rounded-full" />
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-6 w-64" />
        </div>
        <div className="grid gap-6 md:grid-cols-3 mt-12">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-36" />)}
        </div>
    </div>
);


const editProfileSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters long.'),
});

type EditProfileInput = z.infer<typeof editProfileSchema>;


export default function ProfilePage() {
    const { user, auth, isUserLoading } = useUser();
    const [firestore, setFirestore] = useState<Firestore | null>(null);
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    useEffect(() => {
        const services = getFirebaseServices();
        setFirestore(services.firestore);
    }, []);

    const userProfileRef = useMemo(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    const userAnalyticsRef = useMemo(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'analytics', user.uid);
    }, [firestore, user]);

    const { data: userProfile, isLoading: isProfileLoading } = useDoc(userProfileRef);
    const { data: analytics, isLoading: isAnalyticsLoading } = useDoc<AnalyticsData>(userAnalyticsRef);

    const form = useForm<EditProfileInput>({
        resolver: zodResolver(editProfileSchema),
    });
    
    useEffect(() => {
        if (userProfile) {
            form.reset({ username: userProfile.username });
        }
    }, [userProfile, form]);

    const handleProfileUpdate = async (data: EditProfileInput) => {
        if (!user || !userProfileRef || !auth) return;
        setIsSubmitting(true);
        try {
            // Update auth profile first (this can be awaited)
            await updateProfile(user, { displayName: data.username });
            
            // Then, update Firestore in a non-blocking way
            const updateData = { username: data.username };
            updateDoc(userProfileRef, updateData)
                .catch(error => {
                    errorEmitter.emit('permission-error', new FirestorePermissionError({
                        path: userProfileRef.path,
                        operation: 'update',
                        requestResourceData: updateData,
                    }));
                });
            
            toast({ title: 'Success', description: 'Your profile has been updated.' });
            setIsDialogOpen(false);
        } catch (error: any) {
            console.error("Auth profile update error:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to update authentication profile.' });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const achievements = [
        { level: 1, name: "Novice Learner", condition: (analytics?.mcqsAttempted || 0) >= 10 },
        { level: 2, name: "Consistent Scholar", condition: (analytics?.currentStreak || 0) >= 7 },
        { level: 3, name: "Flashcard Fanatic", condition: (analytics?.flashcardsStudied || 0) >= 100 },
        { level: 4, name: "MCQ Master", condition: (analytics && analytics.mcqsAttempted > 0 ? Math.round((analytics.mcqsCorrect / analytics.mcqsAttempted) * 100) : 0) >= 90 },
    ].filter(a => a.condition);

    const handleShare = async () => {
        const url = window.location.href;
        const text = `Check out my learning progress on QuizletPro! I've earned ${achievements.length} achievements and my current streak is ${analytics?.currentStreak || 0} days.`;
        const shareData = {
            title: `${userProfile?.username}'s QuizletPro Profile`,
            text: text,
            url: url,
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                throw new Error('Web Share API not supported');
            }
        } catch (error: any) {
            if (error.name === 'NotAllowedError') {
                return;
            }
            console.error('Sharing failed, falling back to clipboard:', error);
            navigator.clipboard.writeText(url);
            toast({
                title: 'Link Copied',
                description: 'Could not open share dialog. Profile link copied to clipboard instead.',
            });
        }
    };

    if (isUserLoading || isProfileLoading || isAnalyticsLoading) {
        return <ProfileSkeleton />;
    }

    if (!user) {
        return (
            <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-200px)] py-16 px-4">
                <div className="text-center">
                    <UserIcon className="mx-auto h-12 w-12 text-primary" />
                    <h2 className="mt-4 text-2xl font-bold">Authentication Required</h2>
                    <p className="mt-2 text-muted-foreground">Please log in to view your profile.</p>
                    <Button asChild className="mt-6">
                        <Link href="/login">Log In</Link>
                    </Button>
                </div>
            </div>
        );
    }
    
    const getInitials = (name: string | null | undefined) => {
        if (!name) return 'U';
        const names = name.split(' ');
        if (names.length > 1) return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
        return name.substring(0, 2).toUpperCase();
    };

    const accuracy = analytics && analytics.mcqsAttempted > 0 
        ? Math.round((analytics.mcqsCorrect / analytics.mcqsAttempted) * 100) 
        : 0;
        
    return (
        <div className="bg-secondary/40">
            <div className="container mx-auto max-w-4xl py-12 px-4">
                <Card className="w-full shadow-soft overflow-hidden">
                    <div className="h-32 bg-gradient-to-r from-primary to-accent/80" />
                    <CardContent className="p-6 relative">
                        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 -mt-20">
                            <Avatar className="h-32 w-32 border-4 border-background bg-muted">
                                <AvatarFallback className="text-4xl">{getInitials(userProfile?.username)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 text-center sm:text-left">
                                <h1 className="text-3xl font-bold">{userProfile?.username}</h1>
                                <p className="text-muted-foreground">{userProfile?.email}</p>
                            </div>
                            <div className="flex gap-2">
                                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                    <DialogTrigger asChild>
                                        <Button variant="outline"><Edit className="mr-2 h-4 w-4" /> Edit Profile</Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Edit Your Profile</DialogTitle>
                                            <DialogDescription>
                                                Update your display name. This will be visible to others in study groups.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <Form {...form}>
                                            <form onSubmit={form.handleSubmit(handleProfileUpdate)} className="space-y-4">
                                                <FormField
                                                    control={form.control}
                                                    name="username"
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel>Username</FormLabel>
                                                            <FormControl>
                                                                <Input {...field} />
                                                            </FormControl>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                                <DialogFooter>
                                                    <DialogClose asChild>
                                                        <Button type="button" variant="secondary">Cancel</Button>
                                                    </DialogClose>
                                                    <Button type="submit" disabled={isSubmitting}>
                                                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                                        Save Changes
                                                    </Button>
                                                </DialogFooter>
                                            </form>
                                        </Form>
                                    </DialogContent>
                                </Dialog>
                                <Button onClick={handleShare}><Share2 className="mr-2 h-4 w-4" /> Share Profile</Button>
                            </div>
                        </div>

                        <div className="mt-10">
                            <h2 className="text-xl font-bold mb-4">Your Learning Stats</h2>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <StatCard title="Current Streak" value={analytics?.currentStreak || 0} icon={Flame} unit=" days" />
                                <StatCard title="MCQ Accuracy" value={accuracy} icon={Target} unit="%" />
                                <StatCard title="MCQs Answered" value={analytics?.mcqsAttempted || 0} icon={BarChart} />
                                <StatCard title="Flashcards Studied" value={analytics?.flashcardsStudied || 0} icon={BookOpen} />
                            </div>
                        </div>
                        
                        <div className="mt-10">
                            <h2 className="text-xl font-bold mb-4">Achievements</h2>
                            {achievements.length > 0 ? (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {achievements.map(ach => (
                                         <Card key={ach.name} className="shadow-soft text-center bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
                                            <CardContent className="p-4">
                                                <Award className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                                                <p className="font-bold text-yellow-700 dark:text-yellow-300">{ach.name}</p>
                                                <p className="text-xs text-muted-foreground">Level {ach.level} Unlocked</p>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted-foreground text-center py-8">Start learning to unlock achievements!</p>
                            )}
                        </div>

                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
