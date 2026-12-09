import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { questionsData } from '../data/questionsData';

interface Rij {
  vraag: number;
  duim: 'up' | 'down';
  gezelschap: string;
  soort: string;
  editie: string;
  dag: string;
  aantal: number;
}

interface Overzicht {
  rijen: Rij[];
  toestellen: number;
}

type Sortering = 'omlaag' | 'omhoog' | 'positief' | 'negatief';

const SLEUTEL = 'vrijdenkers.beheer.sleutel';
const tekstVan = new Map(questionsData.map((q) => [q.id, q.text]));

const selectClass = 'rounded-full border border-line bg-surface px-4 py-2 text-[15px] text-ink';

/** Alleen voor het team: toont de verzamelde duimpjes. Staat op /beheer en vraagt om de sleutel. */
export default function Beheer() {
  const [sleutel, setSleutel] = useState(() => window.sessionStorage.getItem(SLEUTEL) ?? '');
  const [invoer, setInvoer] = useState('');
  const [data, setData] = useState<Overzicht | null>(null);
  const [fout, setFout] = useState('');
  const [laden, setLaden] = useState(false);
  const [editie, setEditie] = useState('');
  const [gezelschap, setGezelschap] = useState('');
  const [soort, setSoort] = useState('');
  const [sortering, setSortering] = useState<Sortering>('omlaag');

  useEffect(() => {
    document.title = 'Beheer · De Vrijdenkers';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  useEffect(() => {
    if (!sleutel) return;
    let afgebroken = false;
    setLaden(true);
    setFout('');
    fetch('/api/duimpjes-overzicht', { headers: { Authorization: `Bearer ${sleutel}` } })
      .then(async (response) => {
        if (afgebroken) return;
        if (response.status === 401) {
          window.sessionStorage.removeItem(SLEUTEL);
          setSleutel('');
          setFout('Die sleutel klopt niet.');
        } else if (response.status === 503) {
          setFout('In Netlify is nog geen DUIMPJES_SLEUTEL ingesteld.');
        } else if (!response.ok) {
          setFout('De cijfers konden niet worden opgehaald. Dit werkt alleen op Netlify, niet lokaal.');
        } else {
          setData((await response.json()) as Overzicht);
        }
      })
      .catch(() => !afgebroken && setFout('Geen verbinding.'))
      .finally(() => !afgebroken && setLaden(false));
    return () => {
      afgebroken = true;
    };
  }, [sleutel]);

  const inloggen = (e: FormEvent) => {
    e.preventDefault();
    const waarde = invoer.trim();
    if (!waarde) return;
    window.sessionStorage.setItem(SLEUTEL, waarde);
    setInvoer('');
    setSleutel(waarde);
  };

  const gezelschappen = useMemo(() => [...new Set((data?.rijen ?? []).map((r) => r.gezelschap))].sort(), [data]);
  const soorten = useMemo(() => [...new Set((data?.rijen ?? []).map((r) => r.soort))].sort(), [data]);

  const gefilterd = useMemo(
    () =>
      (data?.rijen ?? []).filter(
        (r) => (!editie || r.editie === editie) && (!gezelschap || r.gezelschap === gezelschap) && (!soort || r.soort === soort),
      ),
    [data, editie, gezelschap, soort],
  );

  const perVraag = useMemo(() => {
    const map = new Map<number, { vraag: number; omhoog: number; omlaag: number }>();
    for (const r of gefilterd) {
      const rij = map.get(r.vraag) ?? { vraag: r.vraag, omhoog: 0, omlaag: 0 };
      if (r.duim === 'up') rij.omhoog += r.aantal;
      else rij.omlaag += r.aantal;
      map.set(r.vraag, rij);
    }
    const lijst = [...map.values()];
    const aandeel = (r: { omhoog: number; omlaag: number }) => r.omhoog / (r.omhoog + r.omlaag);
    const volgorde: Record<Sortering, (a: (typeof lijst)[number], b: (typeof lijst)[number]) => number> = {
      omlaag: (a, b) => b.omlaag - a.omlaag || a.omhoog - b.omhoog,
      omhoog: (a, b) => b.omhoog - a.omhoog || a.omlaag - b.omlaag,
      positief: (a, b) => aandeel(b) - aandeel(a) || b.omhoog - a.omhoog,
      negatief: (a, b) => aandeel(a) - aandeel(b) || b.omlaag - a.omlaag,
    };
    return lijst.sort(volgorde[sortering]);
  }, [gefilterd, sortering]);

  const totaalOmhoog = perVraag.reduce((som, r) => som + r.omhoog, 0);
  const totaalOmlaag = perVraag.reduce((som, r) => som + r.omlaag, 0);

  const downloadCsv = () => {
    const regel = (velden: (string | number)[]) =>
      velden.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';');
    const kop = regel(['vraag', 'tekst', 'duim', 'gezelschap', 'soort gesprek', 'editie', 'dag', 'aantal']);
    const rijen = (data?.rijen ?? [])
      .toSorted((a, b) => a.vraag - b.vraag || a.dag.localeCompare(b.dag))
      .map((r) =>
        regel([r.vraag, tekstVan.get(r.vraag) ?? '', r.duim === 'up' ? 'omhoog' : 'omlaag', r.gezelschap, r.soort, r.editie, r.dag, r.aantal]),
      );
    // BOM erbij, zodat Excel de accenten goed leest.
    const blob = new Blob(['﻿' + [kop, ...rijen].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `duimpjes-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <main className="mx-auto min-h-dvh max-w-3xl px-5 py-8 text-ink">
      <h1 className="font-serif text-[32px] font-bold leading-[1.1]">Duimpjes</h1>
      <p className="mt-2 text-[15px] leading-[1.5] text-ink-soft">Alleen voor het team. Anoniem: we tellen toestellen, geen mensen.</p>

      {!sleutel && (
        <form onSubmit={inloggen} className="mt-8 flex max-w-sm flex-col gap-3">
          <label className="text-[15px] font-semibold" htmlFor="beheer-sleutel">
            Sleutel
          </label>
          <input
            id="beheer-sleutel"
            type="password"
            autoComplete="current-password"
            value={invoer}
            onChange={(e) => setInvoer(e.target.value)}
            className="w-full rounded-tile border border-line bg-surface px-4 py-3 text-base focus:border-ink focus:outline-none"
          />
          <button
            type="submit"
            disabled={!invoer.trim()}
            className="rounded-full bg-accent px-6 py-3.5 text-base font-semibold text-on-accent disabled:opacity-45"
          >
            Bekijk de cijfers
          </button>
        </form>
      )}

      {fout && (
        <p role="alert" className="mt-6 text-[15px] font-semibold text-accent">
          {fout}
        </p>
      )}
      {laden && <p className="mt-6 text-ink-soft">Laden…</p>}

      {data && sleutel && (
        <>
          <p className="mt-8 text-[17px]">
            <strong>{totaalOmhoog + totaalOmlaag}</strong> duimpjes ({totaalOmhoog} omhoog, {totaalOmlaag} omlaag) van{' '}
            <strong>{data.toestellen}</strong> toestellen, over <strong>{perVraag.length}</strong> vragen.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <select aria-label="Editie" value={editie} onChange={(e) => setEditie(e.target.value)} className={selectClass}>
              <option value="">Alle edities</option>
              <option value="normaal">Gewone editie</option>
              <option value="feestdagen">Feestdagen</option>
            </select>
            <select aria-label="Gezelschap" value={gezelschap} onChange={(e) => setGezelschap(e.target.value)} className={selectClass}>
              <option value="">Elk gezelschap</option>
              {gezelschappen.map((g) => (
                <option key={g} value={g}>
                  {g || 'Onbekend'}
                </option>
              ))}
            </select>
            <select aria-label="Soort gesprek" value={soort} onChange={(e) => setSoort(e.target.value)} className={selectClass}>
              <option value="">Elk soort gesprek</option>
              {soorten.map((s) => (
                <option key={s} value={s}>
                  {s ? s.replace('+', ' + ') : 'Onbekend'}
                </option>
              ))}
            </select>
            <select aria-label="Sorteren" value={sortering} onChange={(e) => setSortering(e.target.value as Sortering)} className={selectClass}>
              <option value="omlaag">Meeste duimen omlaag</option>
              <option value="omhoog">Meeste duimen omhoog</option>
              <option value="negatief">Laagste percentage positief</option>
              <option value="positief">Hoogste percentage positief</option>
            </select>
            <button
              type="button"
              onClick={downloadCsv}
              className="rounded-full border border-ink/40 px-4 py-2 text-[15px] font-semibold transition-colors hover:bg-ink/10"
            >
              Download alles (CSV)
            </button>
          </div>

          {perVraag.length === 0 ? (
            <p className="mt-8 text-ink-soft">Nog geen duimpjes binnen voor deze selectie.</p>
          ) : (
            <table className="mt-6 w-full border-collapse text-left text-[15px]">
              <thead>
                <tr className="border-b border-line text-ink-soft">
                  <th className="py-2 pr-3 font-semibold">Vraag</th>
                  <th className="px-2 py-2 text-right font-semibold" aria-label="Omhoog">
                    👍
                  </th>
                  <th className="px-2 py-2 text-right font-semibold" aria-label="Omlaag">
                    👎
                  </th>
                  <th className="py-2 pl-2 text-right font-semibold">Positief</th>
                </tr>
              </thead>
              <tbody>
                {perVraag.map((r) => (
                  <tr key={r.vraag} className="border-b border-line/60 align-top">
                    <td className="py-3 pr-3 leading-[1.4]">
                      {tekstVan.get(r.vraag) ?? `Vraag ${r.vraag}`} <span className="text-ink-soft">#{r.vraag}</span>
                    </td>
                    <td className="px-2 py-3 text-right tabular-nums">{r.omhoog}</td>
                    <td className="px-2 py-3 text-right tabular-nums">{r.omlaag}</td>
                    <td className="py-3 pl-2 text-right tabular-nums">{Math.round((r.omhoog / (r.omhoog + r.omlaag)) * 100)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </main>
  );
}
