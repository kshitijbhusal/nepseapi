import Link from 'next/link';
import { TICKERS, FEATURES, EMAIL } from '../lib/content';

export default function Home() {
  const loop = [...TICKERS, ...TICKERS];

  return (
    <div>
      <style>{`
        @keyframes ticker-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .ticker-track {
          animation: ticker-scroll 40s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .ticker-track { animation: none; }
        }
      `}</style>

      <section className="pt-16 sm:pt-24">
        <p
          className="text-xs font-medium tracking-[0.3em] text-white/40"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          NEPAL STOCK EXCHANGE &middot; API
        </p>
        <h1 className="mt-6 max-w-3xl text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">
          NEPSE, but you can finally build on it.
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-white/60 sm:text-lg">
          Real-time quotes, historical candles, and company data behind one
          clean API &mdash; built for developers, researchers, and anyone
          tired of scraping the floorsheet by hand.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <a
            href={`mailto:${EMAIL}?subject=NEPSEAPI%20early%20access`}
            className="rounded-full bg-zinc-800 px-5 py-2.5 text-sm font-semibold text-black transition-opacity hover:opacity-80"
          >
            Request early access
          </a>
          <Link
            href="/docs"
            className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white/12 transition-colors hover:border-white/50"
          >
            View docs
          </Link>
        </div>
      </section>

      <section className="mt-20 overflow-hidden border-y border-white/10 py-4 sm:mt-28">
        <div
          className="ticker-track flex w-max gap-8"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {loop.map((t, i) => (
            <div key={i} className="flex shrink-0 items-baseline gap-2 text-xs sm:text-sm">
              <span className="font-bold text-white">{t.sym}</span>
              <span className="text-white/50">{t.price}</span>
              <span className="text-white/70">
                {t.dir === 'up' ? '\u25B2' : '\u25BC'} {t.chg}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 sm:mt-28">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
          One API, the whole exchange.
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-[#0b0b0b] p-6 sm:p-8">
              <h3 className="text-base font-bold text-white sm:text-lg">
                {f.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/55">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 rounded-2xl border border-white/10 p-8 sm:mt-28 sm:p-12">
        <p className="text-lg font-medium leading-relaxed text-white/80 sm:text-xl">
          Built for the community &mdash; not locked behind a broker
          terminal.
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/50">
          NEPSEAPI exists to make Nepal&rsquo;s market data as easy to reach
          as any other API on the internet, so more people can build with
          it instead of around it.
        </p>
      </section>
    </div>
  );
}