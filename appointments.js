// Toute la logique des rendez-vous : créer, retrouver, modifier, annuler.

import crypto from 'crypto';
import { getDoc, setDoc, withLock } from './store';
import { getSettings, getServices } from './data';
import { computeSlots, isValidDate, parisNow, toHHMM, toMin } from './slots';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const getAllAppointments = () => getDoc('appointments', []);

const clean = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const digits = (v) => String(v).replace(/\D/g, '');

const isUpcoming = (a) => {
  const now = parisNow();
  return a.date > now.date || (a.date === now.date && toMin(a.start) >= now.minutes);
};

// Ce que le client a le droit de voir (jamais les infos des autres clients)
export const publicView = (a) => ({
  token: a.token,
  serviceId: a.serviceId,
  serviceName: a.serviceName,
  date: a.date,
  start: a.start,
  end: a.end,
  firstName: a.firstName,
  status: a.status,
  upcoming: a.status === 'confirmed' && isUpcoming(a),
});

export async function createAppointment(input) {
  const firstName = clean(input.firstName, 40);
  const lastName = clean(input.lastName, 40);
  const phone = clean(input.phone, 20);
  const email = clean(input.email, 100);

  if (!firstName || !lastName) throw new HttpError(400, 'Merci de renseigner votre prénom et votre nom.');
  if (!/^[+0-9 .()-]{8,20}$/.test(phone) || digits(phone).length < 8)
    throw new HttpError(400, 'Le numéro de téléphone semble incorrect.');
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    throw new HttpError(400, "L'adresse e-mail semble incorrecte.");
  if (!isValidDate(input.date) || !/^\d{2}:\d{2}$/.test(input.start || ''))
    throw new HttpError(400, 'Date ou heure invalide.');

  const services = await getServices({ onlyActive: true });
  const service = services.find((s) => s.id === input.serviceId);
  if (!service) throw new HttpError(400, "Cette prestation n'existe pas.");
  const settings = await getSettings();

  return withLock(async () => {
    const all = await getAllAppointments();

    const upcomingForPhone = all.filter(
      (a) => a.status === 'confirmed' && isUpcoming(a) && digits(a.phone) === digits(phone)
    );
    if (!input.byAdmin && upcomingForPhone.length >= 3)
      throw new HttpError(400, 'Ce numéro a déjà 3 rendez-vous à venir.');

    const free = computeSlots({ date: input.date, duration: service.duration, settings, appointments: all });
    const adminOverride = input.byAdmin && isValidDate(input.date);
    if (!free.includes(input.start) && !adminOverride)
      throw new HttpError(409, "Ce créneau vient d'être pris. Merci d'en choisir un autre.");
    if (adminOverride) {
      const s = toMin(input.start);
      const e = s + service.duration;
      const clash = all.some(
        (a) => a.status === 'confirmed' && a.date === input.date && s < toMin(a.end) && e > toMin(a.start)
      );
      if (clash) throw new HttpError(409, 'Ce créneau est déjà occupé.');
    }

    const end = toHHMM(toMin(input.start) + service.duration);
    const appointment = {
      id: crypto.randomUUID(),
      token: crypto.randomBytes(16).toString('hex'),
      serviceId: service.id,
      serviceName: service.name,
      price: service.price,
      date: input.date,
      start: input.start,
      end,
      firstName,
      lastName,
      phone,
      email,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    await setDoc('appointments', [...all, appointment]);
    return appointment;
  });
}

export async function getByToken(token) {
  if (!/^[a-f0-9]{32}$/.test(token || '')) return null;
  const all = await getAllAppointments();
  return all.find((a) => a.token === token) || null;
}

export async function cancelByToken(token) {
  return withLock(async () => {
    const all = await getAllAppointments();
    const a = all.find((x) => x.token === token);
    if (!a) throw new HttpError(404, 'Rendez-vous introuvable.');
    if (a.status !== 'confirmed') throw new HttpError(400, 'Ce rendez-vous est déjà annulé.');
    if (!isUpcoming(a)) throw new HttpError(400, 'Ce rendez-vous est passé.');
    a.status = 'cancelled';
    a.cancelledAt = new Date().toISOString();
    await setDoc('appointments', all);
    return a;
  });
}

export async function rescheduleByToken(token, { date, start }) {
  if (!isValidDate(date) || !/^\d{2}:\d{2}$/.test(start || ''))
    throw new HttpError(400, 'Date ou heure invalide.');
  const settings = await getSettings();
  return withLock(async () => {
    const all = await getAllAppointments();
    const a = all.find((x) => x.token === token);
    if (!a) throw new HttpError(404, 'Rendez-vous introuvable.');
    if (a.status !== 'confirmed' || !isUpcoming(a))
      throw new HttpError(400, 'Ce rendez-vous ne peut plus être modifié.');
    const duration = toMin(a.end) - toMin(a.start);
    const free = computeSlots({ date, duration, settings, appointments: all, ignoreId: a.id });
    if (!free.includes(start)) throw new HttpError(409, "Ce créneau n'est plus disponible.");
    a.date = date;
    a.start = start;
    a.end = toHHMM(toMin(start) + duration);
    a.modifiedAt = new Date().toISOString();
    await setDoc('appointments', all);
    return a;
  });
}

// ----- Espace admin -----
export async function adminSetStatus(id, status) {
  return withLock(async () => {
    const all = await getAllAppointments();
    const a = all.find((x) => x.id === id);
    if (!a) throw new HttpError(404, 'Rendez-vous introuvable.');
    a.status = status;
    await setDoc('appointments', all);
    return a;
  });
}

export async function adminDelete(id) {
  return withLock(async () => {
    const all = await getAllAppointments();
    await setDoc('appointments', all.filter((x) => x.id !== id));
  });
}
