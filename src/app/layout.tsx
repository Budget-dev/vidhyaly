import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { ThemeProvider } from '@/components/theme-provider';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';
import { ServiceNoticeModal } from '@/components/ServiceNoticeModal';
import { AIStatusBanner } from '@/components/AIStatusBanner';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-space-grotesk',
});

export const viewport: Viewport = {
  themeColor: '#0A0E27',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

const logoSvg = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 4C13.1046 4 14 3.10457 14 2C14 0.89543 13.1046 0 12 0C10.8954 0 10 0.89543 10 2C10 3.10457 10.8954 4 12 4Z" fill="%238B5CF6"/><path d="M18.5 8.5L15 11L12 9L9 11L5.5 8.5L4 10L8 14L12 12L16 14L20 10L18.5 8.5Z" fill="%2306B6D4"/><path d="M12 14L10 24H14L12 14Z" fill="%238B5CF6"/></svg>`;
const iconDataUri = `data:image/svg+xml,${logoSvg}`;

export const metadata: Metadata = {
  metadataBase: new URL('https://vidhyaly.com'),
  title: {
    default: 'NEET exam preparation | Vidhyaly',
    template: '%s | Vidhyaly'
  },
  description: 'Master NEET exam preparation with detailed NCERT notes, AI-powered flashcards, and chapter-wise practice MCQs for Biology, Physics, and Chemistry. Get expert tips and previous year papers.',
  keywords: [
    'NEET exam preparation',
    'NCERT chapter-wise notes',
    'Biology, Chemistry, Physics concepts',
    'MCQs & practice tests',
    'Exam tips, previous year papers',
    'High Volume Keywords',
    'neet notes',
    'neet chapter wise notes',
    'neet exam preparation app'
  ],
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
    title: 'NEET exam preparation | Vidhyaly',
    description: 'Optimize your NEET revision with mind maps, short notes, and labeled biology diagrams. The ultimate AI-powered app for medical aspirants.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Vidhyaly - Master NEET Prep',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NEET exam preparation | Vidhyaly',
    description: 'Get free NEET notes, previous year papers, and daily practice questions. Study smarter with AI.',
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
    icon: iconDataUri,
    shortcut: iconDataUri,
    apple: iconDataUri,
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
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <head>
        {/* Use standard script tag for AdSense to avoid data-nscript hydration errors */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9091998410523458"
          crossOrigin="anonymous"
        />
      </head>
      <body className="font-body antialiased selection:bg-accent/30" suppressHydrationWarning>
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