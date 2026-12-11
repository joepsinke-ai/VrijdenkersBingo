import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

/** Bij liggend lezen wordt de vraagtekst een stuk groter (en 90° gedraaid). */
export const LIGGEND_SCHAAL = 1.45;

const KEY = 'vrijdenkers.weergave.v1';

interface Opgeslagen {
  liggend: boolean;
  /** null: volg het apparaat (prefers-contrast: more). */
  contrast: boolean | null;
  /** null: volg het apparaat (prefers-color-scheme). */
  donker: boolean | null;
}

interface Weergave {
  liggend: boolean;
  setLiggend: (aan: boolean) => void;
  hoogContrast: boolean;
  setHoogContrast: (aan: boolean) => void;
  donker: boolean;
  setDonker: (aan: boolean) => void;
}

function lees(): Opgeslagen {
  try {
    const ruw = window.localStorage.getItem(KEY);
    if (ruw) {
      const waarde = JSON.parse(ruw) as Partial<Opgeslagen>;
      return {
        liggend: waarde.liggend === true,
        contrast: typeof waarde.contrast === 'boolean' ? waarde.contrast : null,
        donker: typeof waarde.donker === 'boolean' ? waarde.donker : null,
      };
    }
  } catch {
    // localStorage kan onbeschikbaar zijn: dan werken de standaardwaarden.
  }
  return { liggend: false, contrast: null, donker: null };
}

/** Of het apparaat aan deze media query voldoet, ook als dat tussendoor verandert. */
function useMedia(query: string): boolean {
  const [klopt, setKlopt] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setKlopt(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [query]);
  return klopt;
}

const WeergaveContext = createContext<Weergave | null>(null);

export function WeergaveProvider({ children }: { children: ReactNode }) {
  const [opgeslagen, setOpgeslagen] = useState<Opgeslagen>(lees);
  const apparaatWilContrast = useMedia('(prefers-contrast: more)');
  const apparaatIsDonker = useMedia('(prefers-color-scheme: dark)');

  const hoogContrast = opgeslagen.contrast ?? apparaatWilContrast;
  const donker = opgeslagen.donker ?? apparaatIsDonker;

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--kaart-schaal', String(opgeslagen.liggend ? LIGGEND_SCHAAL : 1));
    if (opgeslagen.liggend) root.dataset.liggend = 'ja';
    else delete root.dataset.liggend;
    if (hoogContrast) root.dataset.contrast = 'hoog';
    else delete root.dataset.contrast;
    root.dataset.mode = donker ? 'donker' : 'licht';
    // De kleur van de browserbalk volgt dezelfde keuze; de Feestdagen-editie zet daar zijn eigen kleur.
    if (root.dataset.theme !== 'feestdagen') {
      document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
        meta.setAttribute('content', donker ? '#1f1e1b' : '#f0eadc');
      });
    }
    try {
      window.localStorage.setItem(KEY, JSON.stringify(opgeslagen));
    } catch {
      // Negeer stilletjes (bv. privémodus).
    }
  }, [opgeslagen, hoogContrast, donker]);

  const waarde = useMemo<Weergave>(
    () => ({
      liggend: opgeslagen.liggend,
      setLiggend: (aan) => setOpgeslagen((huidig) => ({ ...huidig, liggend: aan })),
      hoogContrast,
      setHoogContrast: (aan) => setOpgeslagen((huidig) => ({ ...huidig, contrast: aan })),
      donker,
      setDonker: (aan) => setOpgeslagen((huidig) => ({ ...huidig, donker: aan })),
    }),
    [opgeslagen.liggend, hoogContrast, donker],
  );

  return <WeergaveContext.Provider value={waarde}>{children}</WeergaveContext.Provider>;
}

export function useWeergave(): Weergave {
  const waarde = useContext(WeergaveContext);
  if (!waarde) throw new Error('useWeergave moet binnen WeergaveProvider staan');
  return waarde;
}
