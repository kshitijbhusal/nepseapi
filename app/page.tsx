import Link from 'next/link';
import { COMING_FEATURES, EMAIL, LIVE_FEATURES } from '../lib/content';
import { getStats, getTicker } from '../lib/queries';

// Re-read prices from the database at most once an hour.
export const revalidate = 3600;

const mono = { fontFamily: 'var(--font-mono)' } as const;

async function loadData() {
  try {
    const [ticker, stats] = await Promise.all([getTicker(), getStats()]);
    return { ticker, stats };
  } catch (e) {
    console.error('homepage data failed', e);
    return { ticker: [], stats: null };
  }
}

const fmtPrice = (n: number) =>
  n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtInt = (n: number) => n.toLocaleString('en-US');
const fmtDate = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

const SAMPLE = `curl -H "x-api-key: $KEY" \\
  https://nepseapi.com/api/v1/prices/NABIL?limit=1

{
  "data": [{
    "symbol": "NABIL",
    "date": "2026-08-26",
    "high": 542, "low": 534.9, "close": 536.8,
    "volume": 42608, "percent_change": -0.7
  }]
}`;

export default async function Home() {
  const { ticker, stats } = await loadData();
  const loop = [...ticker, ...ticker];

  return (
    <div>
      <style>{`
        @keyframes ticker-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .ticker-track { animation: ticker-scroll 50s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ticker-track { animation: none; }
        }
      `}</style>

      <section className="pt-16 sm:pt-24">
        <p className="text-xs font-medium tracking-[0.3em] text-white/40" style={mono}>
          NEPAL STOCK EXCHANGE &middot; API &middot; EARLY ACCESS
        </p>
        <h1 className="mt-6 max-w-3xl text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">
          NEPSE, but you can finally build on it.
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-white/60 sm:text-lg">
          Clean JSON for every listed stock on the Nepal Stock Exchange, built for developers,
          researchers, and anyone tired of scraping the floorsheet by hand.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <a
            href={`mailto:${EMAIL}?subject=NEPSEAPI%20early%20access`}
            className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition-opacity hover:opacity-85"
          >
            Get a free API key
          </a>
          <Link
            href="/docs"
            className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-white/50"
          >
            Read the docs
          </Link>
        </div>
        <p className="mt-4 text-xs text-white/40">Free for students, side projects and research during early access.</p>
      </section>

      {ticker.length > 0 && (
        <section className="mt-20 sm:mt-24">
          <div className="overflow-hidden border-y border-white/10 py-4">
            <div className="ticker-track flex w-max gap-8" style={mono}>
              {loop.map((t, i) => {
                const up = t.pct >= 0;
                return (
                  <div key={i} className="flex shrink-0 items-baseline gap-2 text-xs sm:text-sm">
                    <span className="font-bold text-white">{t.symbol}</span>
                    <span className="text-white/50">{fmtPrice(t.close)}</span>
                    <span className={up ? 'text-emerald-400' : 'text-red-400'}>
                      {up ? '\u25B2' : '\u25BC'} {Math.abs(t.pct).toFixed(2)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <p className="mt-2 text-right text-[11px] text-white/30" style={mono}>
            Most traded by turnover &middot; close of {fmtDate(ticker[0].date)} &middot; served by this API
          </p>
        </section>
      )}

      {stats && (
        <section className="mt-16 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10">
          {[
            [fmtInt(stats.symbols), 'symbols'],
            [stats.first_date.slice(0, 4), 'history since'],
            [`${(stats.rows / 1000).toFixed(0)}K+`, 'daily bars'],
          ].map(([n, l]) => (
            <div key={l} className="bg-[#0b0b0b] p-5 text-center sm:p-8">
              <div className="text-2xl font-black sm:text-3xl">{n}</div>
              <div className="mt-1 text-xs text-white/45 sm:text-sm">{l}</div>
            </div>
          ))}
        </section>
      )}

      <section className="mt-20 sm:mt-28">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Live now</h2>
        <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2">
          {LIVE_FEATURES.map((f) => (
            <div key={f.title} className="bg-[#0b0b0b] p-6 sm:p-8">
              <h3 className="flex items-center gap-2 text-base font-bold text-white sm:text-lg">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden />
                {f.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/55">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Coming soon</h2>
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {COMING_FEATURES.map((f) => (
            <div key={f.title} className="rounded-xl border border-dashed border-white/15 p-5">
              <h3 className="text-sm font-bold text-white/80">{f.title}</h3>
              <p className="mt-1 text-sm text-white/45">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 sm:mt-28">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">One request away</h2>
        <pre
          className="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-xs leading-relaxed text-white/75 sm:text-sm"
          style={mono}
        >
          {SAMPLE}
        </pre>
        <Link href="/docs" className="mt-4 inline-block text-sm text-white/70 underline underline-offset-4 hover:text-white">
          See all endpoints &rarr;
        </Link>
      </section>

      <section className="mt-20 rounded-2xl border border-white/10 p-8 sm:mt-28 sm:p-12">
        <p className="text-lg font-medium leading-relaxed text-white/80 sm:text-xl">
          Built for the community &mdash; not locked behind a broker terminal.
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/50">
          NEPSEAPI exists to make Nepal&rsquo;s market data as easy to reach as any other API on
          the internet, so more people can build with it instead of around it.
        </p>
      </section>
    </div>
  );
}
