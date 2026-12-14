// Petit "coffre-fort" de données.
// - Sans configuration : tout est gardé dans le fichier data/db.json (parfait pour tester chez toi).
// - Avec SUPABASE_URL et SUPABASE_SERVICE_KEY : tout est gardé dans Supabase (pour le site en ligne).

import fs from 'fs/promises';
import path from 'path';

const FILE = path.join(process.cwd(), 'data', 'db.json');
const useSupabase = () =>
  Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY);

// ---------- Mode Supabase ----------
async function sb(pathAndQuery, options = {}) {
  const res = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${pathAndQuery}`, {
    ...options,
    cache: 'no-store',
    headers: {
      apikey: process.env.SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    throw new Error(`Supabase a répondu ${res.status} : ${await res.text()}`);
  }
  return res;
}

// ---------- Mode fichier ----------
async function readFileDb() {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8'));
  } catch {
    return {};
  }
}

async function writeFileDb(db) {
  try {
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    const tmp = FILE + '.tmp';
    await fs.writeFile(tmp, JSON.stringify(db, null, 2));
    await fs.rename(tmp, FILE);
  } catch (e) {
    throw new Error(
      "Impossible d'écrire les données. En ligne, il faut brancher Supabase (voir le guide)."
    );
  }
}

// ---------- Fonctions utilisées par le reste du site ----------
export async function getDoc(key, fallback) {
  if (useSupabase()) {
    const res = await sb(`kv?key=eq.${encodeURIComponent(key)}&select=value`);
    const rows = await res.json();
    return rows.length ? rows[0].value : fallback;
  }
  const db = await readFileDb();
  return key in db ? db[key] : fallback;
}

export async function setDoc(key, value) {
  if (useSupabase()) {
    await sb('kv', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({ key, value }),
    });
    return;
  }
  const db = await readFileDb();
  db[key] = value;
  await writeFileDb(db);
}

// File d'attente : évite que deux réservations simultanées s'écrasent.
let queue = Promise.resolve();
export function withLock(task) {
  const run = queue.then(task, task);
  queue = run.catch(() => {});
  return run;
}
