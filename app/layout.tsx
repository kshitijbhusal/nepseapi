import type { Metadata } from 'next';
import './globals.css';
import Nav from '../components/Nav';
import Footer from '../components/Footer';

export const metadata: Metadata = {
  title: 'NEPSEAPI — NEPSE market data, as an API',
  description:
    'Real-time quotes, historical candles, floorsheet, and company fundamentals for the Nepal Stock Exchange — one clean API for developers, researchers, and builders.',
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