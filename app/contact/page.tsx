import type { Metadata } from 'next';
import { EMAIL, TWITTER_HANDLE, TWITTER_URL } from '../../lib/content';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get an early-access NEPSEAPI key or get in touch.',
};

export default function Contact() {
  return (
    <div className="py-16">
      <p
        className="text-xs font-medium tracking-[0.3em] text-white/40"
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        CONTACT
      </p>
      <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">
        Say hello.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-white/55 sm:text-base">
        Questions, early access, or just want to talk about NEPSE data
        &mdash; reach out directly.
      </p>

      <div className="mt-10 flex flex-col gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:max-w-md">
        <a
          href={`mailto:${EMAIL}`}
          className="flex items-center justify-between bg-[#0b0b0b] px-6 py-5 transition-colors hover:bg-white/[0.03]"
        >
          <span className="text-sm font-medium text-white/50">Email</span>
          <span className="text-sm text-white" style={{ fontFamily: 'var(--font-mono)' }}>
            {EMAIL}
          </span>
        </a>
        <a
          href={TWITTER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between bg-[#0b0b0b] px-6 py-5 transition-colors hover:bg-white/[0.03]"
        >
          <span className="text-sm font-medium text-white/50">Twitter</span>
          <span className="text-sm text-white" style={{ fontFamily: 'var(--font-mono)' }}>
            {TWITTER_HANDLE}
          </span>
        </a>
      </div>
    </div>
  );
}