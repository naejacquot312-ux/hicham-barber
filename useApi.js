'use client';

// Appel d'API pour l'admin : renvoie les données ou lève une erreur lisible.

export async function api(url, method = 'GET', body) {
  const res = await fetch(url, {
    method,
    cache: 'no-store',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) window.location.reload();
    throw new Error(data.error || 'Erreur');
  }
  return data;
}
