import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Docs — NEPSEAPI',
};

export default function Docs() {
  return (
    <div className="flex min-h-[50vh] flex-col items-start justify-center py-16">
      <p
        className="text-xs font-medium tracking-[0.3em] text-white/40"
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        DOCS
      </p>
      <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">
        Under construction.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-white/55 sm:text-base">
        We&rsquo;re writing the reference right now &mdash; endpoints,
        auth, rate limits, examples. Check back soon, or reach out and
        we&rsquo;ll let you know the moment it&rsquo;s live.
      </p>
      <div
        className="mt-8 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-white/50 sm:text-sm"
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        <span className="text-white/70">$</span> nepseapi docs --status
        <br />
        <span className="text-white/40">
          &gt; building
          <span className="animate-pulse">_</span>
        </span>
      </div>
    </div>
  );
}