import type { Metadata } from 'next';
import './globals.css';
import Nav from '../components/Nav';
import Footer from '../components/Footer';
import { SITE_URL, TWITTER_HANDLE } from '../lib/content';

const DESCRIPTION =
  'NEPSE market data as a clean JSON API: daily OHLCV for every Nepal Stock Exchange symbol since 2010, market summaries and more. Free early access for developers and researchers.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'NEPSEAPI — Nepal Stock Exchange (NEPSE) data API',
    template: '%s — NEPSEAPI',
  },
  description: DESCRIPTION,
  applicationName: 'NEPSEAPI',
  keywords: [
    'NEPSE API',
    'Nepal Stock Exchange API',
    'NEPSE data',
    'NEPSE historical data',
    'NEPSE OHLC',
    'Nepal share market API',
    'nepalstock',
  ],
  authors: [{ name: 'Kshitij Bhusal', url: 'https://x.com/steezcodes' }],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'NEPSEAPI',
    title: 'NEPSEAPI — NEPSE, but you can finally build on it',
    description: DESCRIPTION,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    site: TWITTER_HANDLE,
    creator: TWITTER_HANDLE,
    title: 'NEPSEAPI — NEPSE, but you can finally build on it',
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen w-full bg-[#050505] text-white antialiased">
        <Nav />
        <main className="mx-auto max-w-5xl px-6 pb-24 pt-10 sm:px-8">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}