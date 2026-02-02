import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { ThemeProvider } from '@/components/theme-provider';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';
import { ServiceNoticeModal } from '@/components/ServiceNoticeModal';
import { AIStatusBanner } from '@/components/AIStatusBanner';

export const viewport: Viewport = {
  themeColor: '#0A0E27',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL('https://vidhyaly.com'),
  title: {
    default: 'Vidhyaly - Master Anything, Remember Everything',
    template: '%s | Vidhyaly'
  },
  description: 'The intelligent study platform built for NEET and competitive exam aspirants. Use AI-powered flashcards, practice MCQs, and real-time study groups to master your curriculum.',
  keywords: ['NEET preparation', 'AI study tutor', 'Biology flashcards', 'Physics MCQs', 'Chemistry study guides', 'interactive learning', 'Quizlet alternative'],
  authors: [{ name: 'Vidhyaly Team' }],
  creator: 'Vidhyaly',
  publisher: 'Vidhyaly',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://vidhyaly.com',
    siteName: 'Vidhyaly',
    title: 'Vidhyaly - Master Anything, Remember Everything',
    description: 'Revolutionizing how students prepare for competitive exams with AI-driven mastery tools.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Vidhyaly - Intelligent Learning Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vidhyaly - AI Study Platform',
    description: 'Master your subjects with high-yield flashcards and AI tutoring.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/icon.svg',
  },
  alternates: {
    canonical: '/',
  },
  other: {
    'google-adsense-account': 'ca-pub-9091998410523458',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet" />
        {/* AdSense Native Tag - Prevents data-nscript attribute error */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9091998410523458"
          crossOrigin="anonymous"
        ></script>
      </head>
      <body className="font-body antialiased selection:bg-accent/30">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <FirebaseClientProvider>
            <FirebaseErrorListener />
            <Header />
            <main className="min-h-screen">
              {children}
            </main>
            <Footer />
            <Toaster />
            <ServiceNoticeModal />
            <AIStatusBanner />
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
