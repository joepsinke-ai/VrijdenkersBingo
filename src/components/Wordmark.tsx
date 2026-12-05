/**
 * Logo van Vrijdenkers: het beeldmerk (twee gestapelde vraagkaartjes met een vonk)
 * naast het woordmerk in de serif van de huisstijl.
 */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <rect x="30" y="16" width="60" height="84" rx="12" fill="var(--color-tile-lilac)" transform="rotate(-12 60 58)" />
      <g transform="rotate(7 60 64)">
        <rect x="30" y="22" width="60" height="84" rx="12" fill="var(--color-accent)" />
        <path
          d="M60 42 Q62.5 61.5 80 64 Q62.5 66.5 60 86 Q57.5 66.5 40 64 Q57.5 61.5 60 42Z"
          fill="var(--color-on-accent)"
        />
      </g>
      <path d="M101 8 Q102 17 111 18 Q102 19 101 28 Q100 19 91 18 Q100 17 101 8Z" fill="currentColor" />
    </svg>
  );
}

export default function Wordmark({ className = 'text-ink' }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <LogoMark />
      <span className="whitespace-nowrap font-serif text-xl font-extrabold leading-none tracking-[-0.03em]">De Vrijdenkers</span>
    </span>
  );
}
