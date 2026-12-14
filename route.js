// Avis clients : lecture publique, et dépôt d'un avis (publié après validation par Hicham).

import crypto from 'crypto';
import { handler, ok, fail, readJson } from '@/lib/api';
import { getReviews, saveReviews } from '@/lib/data';
import { withLock } from '@/lib/store';

export const dynamic = 'force-dynamic';

export const GET = handler(async () => {
  const list = await getReviews({ onlyApproved: true });
  return ok({ reviews: list.map(({ id, name, rating, text, date }) => ({ id, name, rating, text, date })) });
});

export const POST = handler(async (request) => {
  const body = await readJson(request);
  if (body.website) return ok({ sent: true });
  const name = String(body.name || '').trim().slice(0, 40);
  const text = String(body.text || '').trim().slice(0, 600);
  const rating = Math.round(Number(body.rating));
  if (!name || text.length < 10) return fail('Merci de renseigner votre prénom et un avis un peu plus détaillé.');
  if (!(rating >= 1 && rating <= 5)) return fail('Merci de choisir une note de 1 à 5.');

  await withLock(async () => {
    const list = await getReviews();
    if (list.filter((r) => !r.approved).length >= 50) throw Object.assign(new Error('Trop d’avis en attente.'), { status: 429 });
    list.push({
      id: crypto.randomUUID(),
      name,
      text,
      rating,
      date: new Date().toISOString().slice(0, 10),
      approved: false,
    });
    await saveReviews(list);
  });
  return ok({ sent: true }, 201);
});
