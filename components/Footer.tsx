import { EMAIL, TWITTER_URL } from '../lib/content';

export default function Footer() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-6 py-8 text-xs text-white/35 sm:flex-row sm:px-8">
        <span style={{ fontFamily: 'var(--font-mono)' }}>
          NEPSEAPI &copy; {new Date().getFullYear()}
        </span>
        <div className="flex gap-5">
          <a
            href={TWITTER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white/70"
          >
            Twitter
          </a>
          <a href={`mailto:${EMAIL}`} className="hover:text-white/70">
            Email
          </a>
        </div>
      </div>
    </footer>
  );
}