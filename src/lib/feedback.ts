import type { Edition, IntakeContext, Question } from '../types';

/** Waar iemand het feedbackvenster opende. */
export type FeedbackSource = 'startpagina' | 'onderbalk' | 'bewaard' | 'verzoek';

/** Duim omhoog of omlaag zoals iemand die bewust gaf, of 'none' als er niet op een duimpje is getikt. */
export type SeenResult = 'up' | 'down' | 'none';

/** Een vraag die iemand deze sessie zag, en wat hij ermee deed. */
export interface SeenQuestion {
  question: Question;
  result: SeenResult;
}

/** Wat het venster weet van de sessie; gaat anoniem mee met de feedback. */
export interface FeedbackSession {
  context: IntakeContext | null;
  edition: Edition;
  seen: SeenQuestion[];
}

/** Moet gelijk blijven aan de velden in public/__forms.html. */
export interface FeedbackFields {
  gesprek_ervaring: string;
  mist_of_beter: string;
  nog_eens_spelen: string;
  contact: string;
  akkoord_privacy: string;
  gezelschap: string;
  soort_gesprek: string;
  editie: string;
  bron: string;
  aantal_vragen: string;
  vragen: string;
}

const resultLabel: Record<SeenResult, string> = { up: '↑', down: '↓', none: 'geen duimpje' };

function shorten(text: string, max = 80) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** Eén leesbare regel per vraag, zodat het in het Netlify-dashboard en de mail te volgen is. */
export function describeSeen(seen: SeenQuestion[]): string {
  return seen.map(({ question, result }) => `#${question.id} ${shorten(question.text)} (${resultLabel[result]})`).join('\n');
}

export function sessionFields(session: FeedbackSession, source: FeedbackSource) {
  return {
    gezelschap: session.context?.company ?? '',
    soort_gesprek: session.context?.moods.join(', ') ?? '',
    editie: session.edition,
    bron: source,
    aantal_vragen: String(session.seen.length),
    vragen: describeSeen(session.seen),
  };
}

/** Verstuurt naar Netlify Forms. Werkt alleen op Netlify (productie en deploy previews). */
export async function submitFeedback(fields: FeedbackFields): Promise<boolean> {
  const body = new URLSearchParams({ 'form-name': 'feedback', ...fields });
  try {
    const response = await fetch('/__forms.html', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });
    return response.ok;
  } catch {
    return false;
  }
}
