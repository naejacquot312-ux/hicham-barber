'use client';

// Calendrier mensuel : seuls les jours avec des créneaux libres sont cliquables.

import { useMemo, useState } from 'react';

const DOW = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export default function Calendar({ available, selected, onSelect }) {
  const set = useMemo(() => new Set(available), [available]);
  const first = available[0];
  const [cursor, setCursor] = useState(() => {
    const base = first ? new Date(first + 'T12:00:00Z') : new Date();
    return { y: base.getUTCFullYear(), m: base.getUTCMonth() };
  });

  const monthStart = new Date(Date.UTC(cursor.y, cursor.m, 1, 12));
  const daysInMonth = new Date(Date.UTC(cursor.y, cursor.m + 1, 0, 12)).getUTCDate();
  const offset = (monthStart.getUTCDay() + 6) % 7; // lundi = 0
  const label = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(monthStart);

  const last = available[available.length - 1];
  const minKey = first ? first.slice(0, 7) : null;
  const maxKey = last ? last.slice(0, 7) : null;
  const key = `${cursor.y}-${String(cursor.m + 1).padStart(2, '0')}`;

  const go = (delta) => {
    const d = new Date(Date.UTC(cursor.y, cursor.m + delta, 1, 12));
    setCursor({ y: d.getUTCFullYear(), m: d.getUTCMonth() });
  };

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(<span key={`e${i}`} className="day empty" />);
  for (let d = 1; d <= daysInMonth; d++) {
    const date = `${key}-${String(d).padStart(2, '0')}`;
    const free = set.has(date);
    cells.push(
      <button
        key={date}
        type="button"
        className={`day ${free ? 'free' : ''} ${selected === date ? 'sel' : ''}`}
        disabled={!free}
        aria-pressed={selected === date}
        aria-label={`${d} ${label}${free ? '' : ', indisponible'}`}
        onClick={() => onSelect(date)}
      >
        {d}
      </button>
    );
  }

  return (
    <div className="cal">
      <div className="cal-head">
        <button type="button" aria-label="Mois précédent" onClick={() => go(-1)} disabled={!minKey || key <= minKey}>
          ‹
        </button>
        <span className="cal-title">{label}</span>
        <button type="button" aria-label="Mois suivant" onClick={() => go(1)} disabled={!maxKey || key >= maxKey}>
          ›
        </button>
      </div>
      <div className="cal-grid">
        {DOW.map((d) => (
          <span key={d} className="cal-dow">
            {d}
          </span>
        ))}
        {cells}
      </div>
    </div>
  );
}
