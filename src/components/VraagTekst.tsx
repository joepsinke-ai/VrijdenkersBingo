import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { useWeergave } from '../lib/weergave';

/**
 * Tekst van een vraag. Past hij niet in de kaart (grote letters, klein scherm), dan wordt het
 * lettertype stapje voor stapje kleiner tot alles erin past. Er wordt dus nooit gescrold of vervaagd.
 */
const STAP = 0.06;
const MIN_SCHAAL = 0.45;
// Letters steken een paar pixels buiten de regelhoogte uit: dat telt niet als 'past niet'.
const MARGE = 2;

function VraagTekstInner({ className = '', children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const vak = el?.parentElement;
    if (!el || !vak) return;
    const pas = () => {
      let schaal = 1;
      el.style.setProperty('--tekst-fit', '1');
      while (schaal > MIN_SCHAAL && el.scrollHeight - vak.clientHeight > MARGE) {
        schaal = Math.max(MIN_SCHAAL, schaal - STAP);
        el.style.setProperty('--tekst-fit', schaal.toFixed(2));
      }
    };
    pas();
    // Opnieuw passen als het vak van maat verandert, of als het lettertype klaar is met laden.
    const waarnemer = new ResizeObserver(pas);
    waarnemer.observe(vak);
    let weg = false;
    void document.fonts?.ready.then(() => {
      if (!weg) pas();
    });
    return () => {
      weg = true;
      waarnemer.disconnect();
    };
  }, [children]);

  return (
    <p ref={ref} className={className}>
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
