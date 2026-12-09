import { createHash, timingSafeEqual } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { overzicht } from '../lib/duimpjes.ts';

const hash = (waarde: string) => createHash('sha256').update(waarde).digest();

/** Geeft de getelde duimpjes aan het beheerscherm. Alleen met de sleutel uit DUIMPJES_SLEUTEL. */
export default async (req: Request): Promise<Response> => {
  const sleutel = process.env.DUIMPJES_SLEUTEL;
  if (!sleutel) return new Response('DUIMPJES_SLEUTEL is niet ingesteld in Netlify', { status: 503 });

  const gegeven = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!timingSafeEqual(hash(gegeven), hash(sleutel))) return new Response('Geen toegang', { status: 401 });

  const data = await overzicht(getStore({ name: 'duimpjes', consistency: 'strong' }));
  return Response.json(data, { headers: { 'Cache-Control': 'no-store' } });
};

export const config = { path: '/api/duimpjes-overzicht' };
