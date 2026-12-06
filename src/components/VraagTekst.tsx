import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Tekst van een vraag. Past hij niet in de kaart (grote letters, klein scherm), dan scrolt hij
 * binnen de kaart en vervaagt de onderkant zolang er nog tekst onder zit.
 * Een afwijking van een paar pixels telt niet als overflow.
 */
export default function VraagTekst({ className = '', children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [meerOnder, setMeerOnder] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const meet = () => setMeerOnder(el.scrollHeight - el.clientHeight > 6 && el.scrollHeight - el.clientHeight - el.scrollTop > 6);
    meet();
    const waarnemer = new ResizeObserver(meet);
    waarnemer.observe(el);
    el.addEventListener('scroll', meet, { passive: true });
    return () => {
      waarnemer.disconnect();
      el.removeEventListener('scroll', meet);
    };
  }, [children]);

  return (
    <p
      ref={ref}
      className={`overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}
      style={meerOnder ? { maskImage: 'linear-gradient(to bottom, #000 calc(100% - 3rem), transparent)' } : undefined}
    >
      {children}
    </p>
  );
}
