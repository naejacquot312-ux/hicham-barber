// Calcul des créneaux disponibles. Toutes les heures sont celles de Paris.

export const toMin = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const toHHMM = (min) =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

// Date et heure actuelles à Paris
export function parisNow() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t).value;
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

export const isValidDate = (s) =>
  typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + 'T12:00:00Z'));

export const weekdayOf = (dateStr) => new Date(dateStr + 'T12:00:00Z').getUTCDay();

export function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// Périodes d'ouverture d'un jour (en minutes), pause déjeuner retirée
function openRanges(dateStr, settings) {
  if ((settings.closedDates || []).includes(dateStr)) return [];
  const h = settings.hours?.[weekdayOf(dateStr)];
  if (!h || !h.open || !h.start || !h.end) return [];
  const start = toMin(h.start);
  const end = toMin(h.end);
  if (end <= start) return [];
  if (h.breakStart && h.breakEnd) {
    const bs = toMin(h.breakStart);
    const be = toMin(h.breakEnd);
    if (bs > start && be > bs && be < end) {
      return [
        [start, bs],
        [be, end],
      ];
    }
  }
  return [[start, end]];
}

// Liste des heures de début possibles pour un jour et une durée donnés
export function computeSlots({ date, duration, settings, appointments, ignoreId = null }) {
  if (!isValidDate(date)) return [];
  const now = parisNow();
  if (date < now.date) return [];
  if (date > addDays(now.date, settings.maxDaysAhead)) return [];

  const busy = appointments
    .filter((a) => a.date === date && a.status === 'confirmed' && a.id !== ignoreId)
    .map((a) => [toMin(a.start), toMin(a.end)]);

  const step = Math.max(5, settings.slotStep || 15);
  const slots = [];
  for (const [rs, re] of openRanges(date, settings)) {
    for (let s = rs; s + duration <= re; s += step) {
      if (date === now.date && s < now.minutes + (settings.minNoticeMinutes || 0)) continue;
      const e = s + duration;
      if (busy.some(([bs, be]) => s < be && e > bs)) continue;
      slots.push(toHHMM(s));
    }
  }
  return slots;
}

// Jours qui ont au moins un créneau libre
export function availableDates({ duration, settings, appointments }) {
  const today = parisNow().date;
  const out = [];
  for (let i = 0; i <= settings.maxDaysAhead; i++) {
    const date = addDays(today, i);
    if (computeSlots({ date, duration, settings, appointments }).length) out.push(date);
  }
  return out;
}
