import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { DataSeeder } from '@/components/DataSeeder';
import { ChatBubble } from '@/components/ai/chat-bubble';

export const metadata: Metadata = {
  title: 'QuizletPro - LEARN WITH FUN',
  description: 'The intelligent study platform built for ambitious learners who demand more than memorization.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <FirebaseClientProvider>
          <DataSeeder />
          <Header />
          <main className="pt-16">{children}</main>
          <Footer />
          <Toaster />
          <ChatBubble />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
