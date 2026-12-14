// Connexion de l'espace admin : un mot de passe, puis un "badge" (cookie) signé valable 12 h.

import crypto from 'crypto';
import { cookies } from 'next/headers';

const COOKIE = 'hb_admin';
const DURATION_MS = 12 * 60 * 60 * 1000;

const secret = () =>
  process.env.SESSION_SECRET || `fallback-${process.env.ADMIN_PASSWORD || 'dev'}`;

const sign = (value) =>
  crypto.createHmac('sha256', secret()).update(value).digest('hex');

const safeEqual = (a, b) => {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
};

export function checkPassword(input) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return safeEqual(sign(String(input || '')), sign(expected));
}

export async function createSession() {
  const expires = String(Date.now() + DURATION_MS);
  const jar = await cookies();
  jar.set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: DURATION_MS / 1000,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function isAdmin() {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) return false;
  const [expires, sig] = raw.split('.');
  if (!expires || !sig) return false;
  if (Number(expires) < Date.now()) return false;
  return safeEqual(sig, sign(expires));
}

// Freine les essais de mot de passe répétés (en mémoire, par adresse IP)
const attempts = new Map();
export function tooManyAttempts(ip) {
  const now = Date.now();
  const list = (attempts.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  attempts.set(ip, list);
  return list.length >= 8;
}
export function noteAttempt(ip) {
  attempts.set(ip, [...(attempts.get(ip) || []), Date.now()]);
}
