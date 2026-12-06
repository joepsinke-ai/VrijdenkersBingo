import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

/** Tekstgrootte op de kaartjes: vier stappen, opgeslagen als index. */
export const TEKST_STAPPEN = [
  { schaal: 1, naam: 'Normaal' },
  { schaal: 1.15, naam: 'Groot' },
  { schaal: 1.3, naam: 'Extra groot' },
  { schaal: 1.45, naam: 'Maximaal' },
] as const;

const KEY = 'vrijdenkers.weergave.v1';

interface Opgeslagen {
  tekst: number;
  /** null: volg het apparaat (prefers-contrast: more). */
  contrast: boolean | null;
}

interface Weergave {
  tekst: number;
  tekstNaam: string;
  kleinerMogelijk: boolean;
  groterMogelijk: boolean;
  kleiner: () => void;
  groter: () => void;
  hoogContrast: boolean;
  setHoogContrast: (aan: boolean) => void;
}

function lees(): Opgeslagen {
  try {
    const ruw = window.localStorage.getItem(KEY);
    if (ruw) {
      const waarde = JSON.parse(ruw) as Partial<Opgeslagen>;
      const tekst = Number.isInteger(waarde.tekst) ? Math.min(Math.max(waarde.tekst!, 0), TEKST_STAPPEN.length - 1) : 0;
      return { tekst, contrast: typeof waarde.contrast === 'boolean' ? waarde.contrast : null };
    }
  } catch {
    // localStorage kan onbeschikbaar zijn: dan werken de standaardwaarden.
  }
  return { tekst: 0, contrast: null };
}

const WeergaveContext = createContext<Weergave | null>(null);

export function WeergaveProvider({ children }: { children: ReactNode }) {
  const [opgeslagen, setOpgeslagen] = useState<Opgeslagen>(lees);
  const [apparaatWilContrast, setApparaatWilContrast] = useState(
    () => window.matchMedia('(prefers-contrast: more)').matches,
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-contrast: more)');
    const onChange = () => setApparaatWilContrast(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const hoogContrast = opgeslagen.contrast ?? apparaatWilContrast;

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--kaart-schaal', String(TEKST_STAPPEN[opgeslagen.tekst].schaal));
    if (hoogContrast) root.dataset.contrast = 'hoog';
    else delete root.dataset.contrast;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(opgeslagen));
    } catch {
      // Negeer stilletjes (bv. privémodus).
    }
  }, [opgeslagen, hoogContrast]);

  const stap = useCallback(
    (delta: number) =>
      setOpgeslagen((huidig) => ({
        ...huidig,
        tekst: Math.min(Math.max(huidig.tekst + delta, 0), TEKST_STAPPEN.length - 1),
      })),
    [],
  );

  const waarde = useMemo<Weergave>(
    () => ({
      tekst: opgeslagen.tekst,
      tekstNaam: TEKST_STAPPEN[opgeslagen.tekst].naam,
      kleinerMogelijk: opgeslagen.tekst > 0,
      groterMogelijk: opgeslagen.tekst < TEKST_STAPPEN.length - 1,
      kleiner: () => stap(-1),
      groter: () => stap(1),
      hoogContrast,
      setHoogContrast: (aan) => setOpgeslagen((huidig) => ({ ...huidig, contrast: aan })),
    }),
    [opgeslagen.tekst, hoogContrast, stap],
  );

  return <WeergaveContext.Provider value={waarde}>{children}</WeergaveContext.Provider>;
}

export function useWeergave(): Weergave {
  const waarde = useContext(WeergaveContext);
  if (!waarde) throw new Error('useWeergave moet binnen WeergaveProvider staan');
  return waarde;
}
