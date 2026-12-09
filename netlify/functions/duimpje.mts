import { getStore } from '@netlify/blobs';
import { bewaar, leesMelding } from '../lib/duimpjes.ts';

/** Ontvangt één duim (of het weghalen ervan) van de app. Anoniem: alleen een willekeurig toestel-id. */
export default async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') return new Response('Alleen POST', { status: 405 });

  const tekst = await req.text();
  if (tekst.length > 1000) return new Response('Te groot', { status: 413 });

  let invoer: unknown;
  try {
    invoer = JSON.parse(tekst);
  } catch {
    return new Response('Geen geldige JSON', { status: 400 });
  }
  const melding = leesMelding(invoer);
  if (!melding) return new Response('Onbekende waarden', { status: 400 });

  await bewaar(getStore({ name: 'duimpjes', consistency: 'strong' }), melding);
  return new Response(null, { status: 204 });
};

export const config = { path: '/api/duimpje' };
