/**
 * Gedeelde logica voor het verzamelen van duimpjes. Geen Netlify-afhankelijkheden, zodat het te testen is.
 *
 * Opslag: één blob per toestel én vraag. De sleutel bevat alles wat we willen tellen, dus uitlezen
 * kan met alleen een lijst van sleutels. Een toestel heeft per vraag maximaal één duim; een nieuwe
 * duim vervangt de oude, en de duim weghalen verwijdert de sleutel.
 *
 *   v / {vraag} / {toestel} / {u|d} / {gezelschap} / {soort} / {editie} / {dag}
 */

export const GEZELSCHAPPEN = ['Hechte vrienden', 'Nieuwe kennissen', 'Familie', "Met z'n tweeën", "Collega's", 'Alleen'] as const;
export const SOORTEN = ['Luchtig', 'Verdiepend'] as const;
export const EDITIES = ['normaal', 'feestdagen'] as const;

export interface DuimMelding {
  toestel: string;
  vraag: number;
  /** null: de duim is weer weggehaald. */
  duim: 'up' | 'down' | null;
  gezelschap: string;
  soort: string[];
  editie: string;
}

export interface DuimStore {
  list(options: { prefix: string }): Promise<{ blobs: { key: string }[] }>;
  set(key: string, value: string): Promise<unknown>;
  delete(key: string): Promise<unknown>;
}

const TOESTEL = /^[A-Za-z0-9-]{8,64}$/;

/** Controleert wat de browser stuurt. Geeft null bij alles wat niet klopt. */
export function leesMelding(invoer: unknown): DuimMelding | null {
  if (typeof invoer !== 'object' || invoer === null) return null;
  const m = invoer as Record<string, unknown>;
  const { toestel, vraag, duim, gezelschap, soort, editie } = m;

  if (typeof toestel !== 'string' || !TOESTEL.test(toestel)) return null;
  if (typeof vraag !== 'number' || !Number.isInteger(vraag) || vraag < 1 || vraag > 9999) return null;
  if (duim !== 'up' && duim !== 'down' && duim !== null) return null;
  if (typeof editie !== 'string' || !(EDITIES as readonly string[]).includes(editie)) return null;
  if (gezelschap !== '' && !(typeof gezelschap === 'string' && (GEZELSCHAPPEN as readonly string[]).includes(gezelschap))) return null;
  if (!Array.isArray(soort) || soort.length > SOORTEN.length) return null;
  if (!soort.every((s) => typeof s === 'string' && (SOORTEN as readonly string[]).includes(s))) return null;

  return { toestel, vraag, duim, gezelschap: gezelschap as string, soort: [...new Set(soort as string[])].sort(), editie };
}

const dag = (nu: Date) => nu.toISOString().slice(0, 10);

export function sleutel(m: DuimMelding & { duim: 'up' | 'down' }, nu: Date): string {
  const delen = [
    'v',
    String(m.vraag),
    m.toestel,
    m.duim === 'up' ? 'u' : 'd',
    encodeURIComponent(m.gezelschap),
    encodeURIComponent(m.soort.join('+')),
    m.editie,
    dag(nu),
  ];
  return delen.join('/');
}

/** Slaat de duim op en haalt eerdere duimen van hetzelfde toestel voor dezelfde vraag weg. */
export async function bewaar(store: DuimStore, m: DuimMelding, nu: Date = new Date()): Promise<void> {
  const { blobs } = await store.list({ prefix: `v/${m.vraag}/${m.toestel}/` });
  const nieuw = m.duim ? sleutel({ ...m, duim: m.duim }, nu) : null;
  // Eerst schrijven, dan opruimen: bij een storing blijft er liever twee dan nul over.
  if (nieuw) await store.set(nieuw, '1');
  for (const { key } of blobs) if (key !== nieuw) await store.delete(key);
}

export interface Rij {
  vraag: number;
  duim: 'up' | 'down';
  gezelschap: string;
  soort: string;
  editie: string;
  dag: string;
  aantal: number;
}

/** Telt de duimen per combinatie van vraag, duim, gezelschap, soort, editie en dag. */
export async function overzicht(store: DuimStore): Promise<{ rijen: Rij[]; toestellen: number }> {
  const { blobs } = await store.list({ prefix: 'v/' });
  const groepen = new Map<string, Rij>();
  const toestellen = new Set<string>();
  for (const { key } of blobs) {
    const [, vraag, toestel, duim, gezelschap, soort, editie, datum] = key.split('/');
    if (!datum) continue;
    toestellen.add(toestel);
    const rij: Rij = {
      vraag: Number(vraag),
      duim: duim === 'u' ? 'up' : 'down',
      gezelschap: decodeURIComponent(gezelschap),
      soort: decodeURIComponent(soort),
      editie,
      dag: datum,
      aantal: 1,
    };
    const id = [vraag, duim, gezelschap, soort, editie, datum].join('/');
    const bestaand = groepen.get(id);
    if (bestaand) bestaand.aantal += 1;
    else groepen.set(id, rij);
  }
  return { rijen: [...groepen.values()], toestellen: toestellen.size };
}
