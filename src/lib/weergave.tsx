import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

/** Bij liggend lezen wordt de vraagtekst een stuk groter (en 90° gedraaid). */
export const LIGGEND_SCHAAL = 1.45;

const KEY = 'vrijdenkers.weergave.v1';

interface Opgeslagen {
  liggend: boolean;
  /** null: volg het apparaat (prefers-contrast: more). */
  contrast: boolean | null;
}

interface Weergave {
  liggend: boolean;
  setLiggend: (aan: boolean) => void;
  hoogContrast: boolean;
  setHoogContrast: (aan: boolean) => void;
}

function lees(): Opgeslagen {
  try {
    const ruw = window.localStorage.getItem(KEY);
    if (ruw) {
      const waarde = JSON.parse(ruw) as Partial<Opgeslagen>;
      return { liggend: waarde.liggend === true, contrast: typeof waarde.contrast === 'boolean' ? waarde.contrast : null };
    }
  } catch {
    // localStorage kan onbeschikbaar zijn: dan werken de standaardwaarden.
  }
  return { liggend: false, contrast: null };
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
    root.style.setProperty('--kaart-schaal', String(opgeslagen.liggend ? LIGGEND_SCHAAL : 1));
    if (opgeslagen.liggend) root.dataset.liggend = 'ja';
    else delete root.dataset.liggend;
    if (hoogContrast) root.dataset.contrast = 'hoog';
    else delete root.dataset.contrast;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(opgeslagen));
    } catch {
      // Negeer stilletjes (bv. privémodus).
    }
  }, [opgeslagen, hoogContrast]);

  const waarde = useMemo<Weergave>(
    () => ({
      liggend: opgeslagen.liggend,
      setLiggend: (aan) => setOpgeslagen((huidig) => ({ ...huidig, liggend: aan })),
      hoogContrast,
      setHoogContrast: (aan) => setOpgeslagen((huidig) => ({ ...huidig, contrast: aan })),
    }),
    [opgeslagen.liggend, hoogContrast],
  );

  return <WeergaveContext.Provider value={waarde}>{children}</WeergaveContext.Provider>;
}

export function useWeergave(): Weergave {
  const waarde = useContext(WeergaveContext);
  if (!waarde) throw new Error('useWeergave moet binnen WeergaveProvider staan');
  return waarde;
}
