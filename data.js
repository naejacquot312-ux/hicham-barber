// Lecture / écriture des réglages, prestations et avis.

import { getDoc, setDoc } from './store';
import { DEFAULT_SETTINGS, DEFAULT_SERVICES } from './defaults';

export async function getSettings() {
  const saved = await getDoc('settings', null);
  return { ...DEFAULT_SETTINGS, ...(saved || {}), hours: { ...DEFAULT_SETTINGS.hours, ...(saved?.hours || {}) } };
}

export async function saveSettings(settings) {
  await setDoc('settings', settings);
}

export async function getServices({ onlyActive = false } = {}) {
  const list = await getDoc('services', DEFAULT_SERVICES);
  return onlyActive ? list.filter((s) => s.active !== false) : list;
}

export async function saveServices(services) {
  await setDoc('services', services);
}

export async function getReviews({ onlyApproved = false } = {}) {
  const list = await getDoc('reviews', []);
  return onlyApproved ? list.filter((r) => r.approved) : list;
}

export async function saveReviews(reviews) {
  await setDoc('reviews', reviews);
}
