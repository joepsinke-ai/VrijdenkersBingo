import type { Edition, IntakeContext, InteractionStore, Rating } from '../types';

/**
 * Stuurt de duimpjes anoniem naar Netlify (functie `duimpje`), zodat we kunnen zien welke vragen
 * goed en minder goed vallen. Wat we meesturen: een willekeurig toestel-id (zodat één toestel een
 * vraag maar één keer telt), het vraagnummer, de duim, gezelschap, soort gesprek en editie.
 * Geen naam, geen e-mail, geen tekst.
 */

const TOESTEL_KEY = 'vrijdenkers.toestel.v1';
const VERSTUURD_KEY = 'vrijdenkers.duimpjes-verstuurd.v1';

/** Wat de server als laatste van dit toestel heeft: per vraag 'up', 'down' of 'none'. */
type Verstuurd = Record<number, Rating | 'none'>;

function toestelId(): string {
  try {
    const bestaand = window.localStorage.getItem(TOESTEL_KEY);
    if (bestaand) return bestaand;
    const nieuw = crypto.randomUUID();
    window.localStorage.setItem(TOESTEL_KEY, nieuw);
    return nieuw;
  } catch {
    // Zonder localStorage kunnen we niets onthouden: dan sturen we ook niets.
    return '';
  }
}

function leesVerstuurd(): Verstuurd | null {
  try {
    const ruw = window.localStorage.getItem(VERSTUURD_KEY);
    return ruw ? (JSON.parse(ruw) as Verstuurd) : null;
  } catch {
    return null;
  }
}

function schrijfVerstuurd(waarde: Verstuurd) {
  try {
    window.localStorage.setItem(VERSTUURD_KEY, JSON.stringify(waarde));
  } catch {
    // Niet onthouden is niet erg: de volgende keer sturen we het opnieuw (de server telt het maar één keer).
  }
}

async function stuur(vraag: number, duim: Rating | null, context: IntakeContext | null, editie: Edition): Promise<boolean> {
  const toestel = toestelId();
  if (!toestel) return false;
  try {
    const response = await fetch('/api/duimpje', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        toestel,
        vraag,
        duim,
        gezelschap: context?.company ?? '',
        soort: context?.moods ?? [],
        editie,
      }),
    });
    // Alleen 204 is "opgeslagen"; een andere 200 is bv. de startpagina in de dev-server.
    return response.status === 204;
  } catch {
    return false;
  }
}

let bezig = false;

/**
 * Stuurt alle duimen die de server nog niet kent. Wat niet lukt (geen verbinding) blijft liggen en
 * wordt bij de volgende wijziging of bij het terugkomen van het netwerk opnieuw geprobeerd.
 * De server onthoudt per toestel en vraag precies één duim, dus opnieuw sturen kan geen kwaad.
 */
export async function synchroniseerDuimpjes(
  store: () => InteractionStore,
  context: () => IntakeContext | null,
  editie: Edition,
): Promise<void> {
  if (bezig) return;
  bezig = true;
  try {
    let verstuurd = leesVerstuurd();
    if (!verstuurd) {
      // Eerste keer: duimen van vóór deze functie zijn niet met een gezelschap vastgelegd, die laten we buiten de telling.
      verstuurd = {};
      for (const [id, waarde] of Object.entries(store())) if (waarde.rating) verstuurd[Number(id)] = waarde.rating;
      schrijfVerstuurd(verstuurd);
    }
    for (;;) {
      const huidig = store();
      const id = Object.keys(huidig)
        .map(Number)
        .find((kandidaat) => (huidig[kandidaat].rating ?? 'none') !== (verstuurd![kandidaat] ?? 'none'));
      if (id === undefined) break;
      const duim = huidig[id].rating;
      if (!(await stuur(id, duim, context(), editie))) break;
      verstuurd = { ...verstuurd, [id]: duim ?? 'none' };
      schrijfVerstuurd(verstuurd);
    }
  } finally {
    bezig = false;
  }
}
