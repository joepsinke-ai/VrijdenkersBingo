import { useEffect, useId, useRef, useState } from 'react';
import { useWeergave } from '../lib/weergave';

const schakelaarKnop =
  'flex min-h-12 w-full items-center justify-between gap-3 rounded-[28px] border-[1.5px] border-ink/40 px-4 py-2 text-left text-base font-semibold transition-colors hover:bg-ink/10';

function Schakelaar({ aan }: { aan: boolean }) {
  return (
    <span aria-hidden className={`flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-ink px-0.5 ${aan ? 'bg-ink' : ''}`}>
      <span className={`h-4 w-4 rounded-full transition-transform ${aan ? 'translate-x-5 bg-paper' : 'bg-ink'}`} />
    </span>
  );
}

/**
 * 'Aa'-knop met een klein paneel: liggend lezen en hoog contrast.
 * De keuze blijft op het apparaat bewaard.
 */
export default function WeergaveKnop({ className = '', kaal = false }: { className?: string; /** Zonder rand, als de icoonknoppen op de kaart (grote weergave). */ kaal?: boolean }) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const paneelId = useId();
  const { liggend, setLiggend, hoogContrast, setHoogContrast } = useWeergave();

  useEffect(() => {
    if (!open) return;
    const sluitBuiten = (e: PointerEvent) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    const sluitMetEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', sluitBuiten);
    // Capture, zodat Escape alleen het paneel sluit en niet ook de grote weergave erachter.
    window.addEventListener('keydown', sluitMetEscape, true);
    return () => {
      document.removeEventListener('pointerdown', sluitBuiten);
      window.removeEventListener('keydown', sluitMetEscape, true);
    };
  }, [open]);

  return (
    <div ref={wrapper} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={open ? paneelId : undefined}
        aria-label="Weergave: liggend lezen en contrast"
        className={`flex items-center justify-center rounded-full font-serif text-base font-bold leading-none transition-colors ${
          kaal
            ? 'h-[46px] w-[46px] hover:bg-tile-ink/10'
            : 'h-11 min-w-11 border border-current/30 px-2 hover:border-current'
        }`}
      >
        A<span className="text-xs">a</span>
      </button>
      {open && (
        <div
          id={paneelId}
          role="group"
          aria-label="Weergave"
          className="absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-tile border border-line bg-surface p-4 text-ink shadow-float"
        >
          <button
            type="button"
            role="switch"
            aria-checked={liggend}
            aria-label="Liggend lezen"
            onClick={() => setLiggend(!liggend)}
            className={schakelaarKnop}
          >
            <span>
              Liggend lezen
              <span className="mt-0.5 block text-sm font-normal text-ink-soft">
                Vraag draait 90° en wordt groter. Draai je telefoon naar links.
              </span>
            </span>
            <Schakelaar aan={liggend} />
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={hoogContrast}
            onClick={() => setHoogContrast(!hoogContrast)}
            className={`mt-3 ${schakelaarKnop}`}
          >
            Hoog contrast
            <Schakelaar aan={hoogContrast} />
          </button>
        </div>
      )}
    </div>
  );
}
