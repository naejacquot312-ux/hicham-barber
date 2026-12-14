// Petits outils partagés par les routes de l'API.

import { NextResponse } from 'next/server';
import { isAdmin } from './auth';

export const ok = (data = {}, status = 200) => NextResponse.json(data, { status });
export const fail = (message, status = 400) => NextResponse.json({ error: message }, { status });

// Enveloppe : attrape les erreurs et renvoie un message propre
export function handler(fn, { admin = false } = {}) {
  return async (request, context) => {
    try {
      if (admin && !(await isAdmin())) return fail('Accès refusé.', 401);
      return await fn(request, context);
    } catch (e) {
      if (e?.status) return fail(e.message, e.status);
      console.error(e);
      return fail(e?.message || 'Une erreur est survenue.', 500);
    }
  };
}

export const readJson = async (request) => {
  try {
    return await request.json();
  } catch {
    return {};
  }
};
