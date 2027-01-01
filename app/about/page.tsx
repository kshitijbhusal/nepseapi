import type { Metadata } from 'next';
import { AUDIENCE } from '../../lib/content';

export const metadata: Metadata = {
  title: 'About',
  description: 'Why NEPSEAPI exists: Nepal Stock Exchange data as a clean developer API.',
};

export default function About() {
  return (
    <div className="py-16">
      <p
        className="text-xs font-medium tracking-[0.3em] text-white/40"
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        ABOUT
      </p>
      <h1 className="mt-5 max-w-2xl text-3xl font-black leading-tight tracking-tight sm:text-4xl">
        The data layer NEPSE never shipped.
      </h1>
      <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/60 sm:text-base">
        NEPSEAPI wraps the Nepal Stock Exchange in a clean, predictable
        API &mdash; starting with daily prices back to 2010, with live
        quotes, floorsheet and company fundamentals on the way, so you can
        spend your time building instead of parsing HTML.
      </p>

      <h2 className="mt-14 text-lg font-bold tracking-tight sm:text-xl">
        Who it&rsquo;s for
      </h2>
      <div className="mt-6 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2">
        {AUDIENCE.map((a) => (
          <div key={a.title} className="bg-[#0b0b0b] p-6 sm:p-8">
            <h3 className="text-base font-bold text-white">{a.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/55">
              {a.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}