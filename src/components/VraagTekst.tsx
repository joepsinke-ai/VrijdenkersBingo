import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useWeergave } from '../lib/weergave';

/**
 * Tekst van een vraag. Past hij niet in de kaart (grote letters, klein scherm), dan scrolt hij
 * binnen de kaart en vervaagt de onderkant zolang er nog tekst onder zit.
 * Een afwijking van een paar pixels telt niet als overflow.
 */
function VraagTekstInner({ className = '', children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [scrolt, setScrolt] = useState(false);
  const [meerOnder, setMeerOnder] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const meet = () => {
      const teveel = el.scrollHeight - el.clientHeight;
      // Kleine afwijkingen (regelhoogte, afronding) tellen niet: dan past de tekst gewoon.
      setScrolt(teveel > 8);
      setMeerOnder(teveel > 8 && teveel - el.scrollTop > 8);
    };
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
      className={`${scrolt ? 'overflow-y-auto' : 'overflow-y-visible'} [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}
      style={meerOnder ? { maskImage: 'linear-gradient(to bottom, #000 calc(100% - 3rem), transparent)' } : undefined}
    >
      {children}
    </p>
  );
}

/**
 * Met 'Liggend lezen' staat de tekst 90° naar rechts gedraaid, zodat je de telefoon op zijn kant
 * kunt houden. De lijn is dan zo lang als de hoogte van het vak, en het vak is zo breed als de oude hoogte.
 */
export default function VraagTekst(props: { className?: string; children: ReactNode }) {
  const { liggend } = useWeergave();
  if (!liggend) return <VraagTekstInner {...props} />;
  return (
    <div className="relative h-full w-full self-stretch [container-type:size]">
      <div
        className="absolute left-1/2 top-1/2 flex items-center justify-center"
        style={{ width: '100cqh', height: '100cqw', transform: 'translate(-50%, -50%) rotate(90deg)' }}
      >
        <VraagTekstInner {...props} />
      </div>
    </div>
  );
}
