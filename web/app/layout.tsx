import type { Metadata, Viewport } from 'next';
import { Inter, Noto_Serif_Devanagari, Noto_Serif_Gurmukhi, Noto_Serif_Tamil } from 'next/font/google';
import Footer from '@/components/site/Footer';
import Feedback from '@/components/site/Feedback';
import Header from '@/components/site/Header';
import VoiceNote from '@/components/site/VoiceNote';
import './globals.css';

const dev = Noto_Serif_Devanagari({ subsets: ['devanagari', 'latin'], weight: ['400', '600'], variable: '--font-dev' });
// Gurmukhi and Tamil load only on pages that use them (preload off; the CSS swaps --font-dev per text).
const guru = Noto_Serif_Gurmukhi({ subsets: ['gurmukhi'], weight: ['400', '600'], variable: '--font-guru', preload: false });
const taml = Noto_Serif_Tamil({ subsets: ['tamil'], weight: ['400', '600'], variable: '--font-taml', preload: false });
const sans = Inter({ subsets: ['latin', 'latin-ext'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'Bharat Library — an open library of India',
  description: 'An open library of India: the great texts in the original, verse by verse, with audio — and study help for exams.',
  appleWebApp: { capable: true, title: 'Bharat Library', statusBarStyle: 'default' },
  icons: { apple: '/icons/apple-touch-icon.png' },
};

export const viewport: Viewport = { themeColor: '#fbfaf7', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dev.variable} ${guru.variable} ${taml.variable} ${sans.variable}`}>
      <body>
        <Header />
        <main className="wrap">{children}</main>
        <Footer />
        <Feedback />
        <VoiceNote />
      </body>
    </html>
  );
}
