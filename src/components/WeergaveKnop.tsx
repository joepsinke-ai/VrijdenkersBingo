import { useEffect, useId, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { useWeergave } from '../lib/weergave';

/**
 * 'Aa'-knop met een klein paneel: tekstgrootte (A− / A+) en hoog contrast.
 * De keuze blijft op het apparaat bewaard.
 */
export default function WeergaveKnop({ className = '', kaal = false }: { className?: string; /** Zonder rand, als de icoonknoppen op de kaart (grote weergave). */ kaal?: boolean }) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const paneelId = useId();
  const { tekstNaam, kleinerMogelijk, groterMogelijk, kleiner, groter, hoogContrast, setHoogContrast } = useWeergave();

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

  const stapKnop =
    'flex h-12 w-12 items-center justify-center rounded-full border-[1.5px] border-ink/40 transition-colors hover:bg-ink/10 disabled:cursor-not-allowed disabled:opacity-35';

  return (
    <div ref={wrapper} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={open ? paneelId : undefined}
        aria-label="Weergave: tekstgrootte en contrast"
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
          <p className="text-sm font-semibold">Tekstgrootte</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <button type="button" onClick={kleiner} disabled={!kleinerMogelijk} aria-label="Tekst kleiner" className={stapKnop}>
              <Minus size={20} strokeWidth={2.4} />
            </button>
            <p className="flex-1 text-center text-base font-semibold" aria-live="polite">
              {tekstNaam}
            </p>
            <button type="button" onClick={groter} disabled={!groterMogelijk} aria-label="Tekst groter" className={stapKnop}>
              <Plus size={20} strokeWidth={2.4} />
            </button>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={hoogContrast}
            onClick={() => setHoogContrast(!hoogContrast)}
            className="mt-4 flex min-h-12 w-full items-center justify-between gap-3 rounded-full border-[1.5px] border-ink/40 px-4 text-left text-base font-semibold transition-colors hover:bg-ink/10"
          >
            Hoog contrast
            <span
              aria-hidden
              className={`flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-ink px-0.5 ${hoogContrast ? 'bg-ink' : ''}`}
            >
              <span className={`h-4 w-4 rounded-full transition-transform ${hoogContrast ? 'translate-x-5 bg-paper' : 'bg-ink'}`} />
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
