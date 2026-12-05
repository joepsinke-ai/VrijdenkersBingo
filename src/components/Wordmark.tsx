import { useEdition } from '../lib/edition';

/**
 * Logo van Vrijdenkers: het beeldmerk (twee gestapelde vraagkaartjes met een vonk)
 * naast het woordmerk in de serif van de huisstijl.
 */
export function LogoMark({ size = 28 }: { size?: number }) {
  const winter = useEdition() === 'feestdagen';
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <rect x="30" y="16" width="60" height="84" rx="12" fill="var(--color-tile-lilac)" transform="rotate(-12 60 58)" />
      <g transform="rotate(7 60 64)">
        <rect x="30" y="22" width="60" height="84" rx="12" fill={winter ? '#cd4643' : 'var(--color-accent)'} />
        <path
          d="M60 42 Q62.5 61.5 80 64 Q62.5 66.5 60 86 Q57.5 66.5 40 64 Q57.5 61.5 60 42Z"
          fill={winter ? '#fffdfb' : 'var(--color-on-accent)'}
        />
        {winter && (
          <path
            d="M30 36 Q29 22 42 22 H78 Q91 22 90 36 Q85 29 79 36 Q73 28 67 37 Q61 29 55 37 Q49 28 43 36 Q37 29 30 36Z"
            fill="#fff"
          />
        )}
      </g>
      <path d="M101 8 Q102 17 111 18 Q102 19 101 28 Q100 19 91 18 Q100 17 101 8Z" fill={winter ? '#e3b04b' : 'currentColor'} />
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
