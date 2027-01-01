export default function Logo({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#0b0b0b" />
      <rect x="0.5" y="0.5" width="31" height="31" rx="6.5" fill="none" stroke="#ffffff" strokeOpacity="0.18" />
      <line x1="9" y1="9" x2="9" y2="23" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="6.5" y="12" width="5" height="7" rx="1" fill="#f87171" />
      <line x1="16" y1="6" x2="16" y2="21" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="13.5" y="9" width="5" height="9" rx="1" fill="#ffffff" />
      <line x1="23" y1="5" x2="23" y2="18" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="20.5" y="7" width="5" height="8" rx="1" fill="#34d399" />
    </svg>
  );
}
