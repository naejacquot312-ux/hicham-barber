'use client';

import { useEffect, useState } from 'react';
import { api } from './useApi';
import { shortDate } from '@/lib/format';

const DAYS = [
  [1, 'Lundi'],
  [2, 'Mardi'],
  [3, 'Mercredi'],
  [4, 'Jeudi'],
  [5, 'Vendredi'],
  [6, 'Samedi'],
  [0, 'Dimanche'],
];

export default function HoursTab() {
  const [s, setS] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [newClosed, setNewClosed] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api('/api/admin/settings')
      .then((d) => setS(d.settings))
      .catch((e) => setMsg({ type: 'error', text: e.message }));
  }, []);

  if (!s) return <div className="panel">{msg.text ? <div className="msg error">{msg.text}</div> : <p className="empty">Chargement…</p>}</div>;

  const setDay = (i, k, v) => setS({ ...s, hours: { ...s.hours, [i]: { ...s.hours[i], [k]: v } } });

  async function save() {
    setSaving(true);
    setMsg({ type: '', text: '' });
    try {
      const d = await api('/api/admin/settings', 'PUT', { settings: s });
      setS(d.settings);
      setMsg({ type: 'success', text: 'Horaires enregistrés. Le site est à jour.' });
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    }
    setSaving(false);
  }

  return (
    <div className="panel">
      <h3 style={{ fontSize: '1rem' }}>Horaires d’ouverture</h3>
      <div>
        {DAYS.map(([i, label]) => {
          const h = s.hours[i];
          return (
            <div key={i} className="hours-edit">
              <b>{label}</b>
              <label className="toggle">
                <input type="checkbox" checked={h.open} onChange={(e) => setDay(i, 'open', e.target.checked)} />
                Ouvert
              </label>
              {[
                ['start', 'Ouverture'],
                ['end', 'Fermeture'],
                ['breakStart', 'Pause début'],
                ['breakEnd', 'Pause fin'],
              ].map(([k, ph]) => (
                <input key={k} className="input" type="time" aria-label={`${label} ${ph}`} title={ph} disabled={!h.open} value={h[k] || ''} onChange={(e) => setDay(i, k, e.target.value)} />
              ))}
            </div>
          );
        })}
        <p style={{ color: 'var(--silver-dim)', fontSize: '0.8rem', marginTop: 10 }}>
          Colonnes : ouverture · fermeture · début de pause · fin de pause (laisser vide s’il n’y a pas de pause).
        </p>
      </div>

      <h3 style={{ fontSize: '1rem' }}>Réglages</h3>
      <div className="form-grid">
        <div className="field">
          <label>Un créneau toutes les (minutes)</label>
          <input className="input" type="number" min="5" max="120" value={s.slotStep} onChange={(e) => setS({ ...s, slotStep: e.target.value })} />
        </div>
        <div className="field">
          <label>Réservable jusqu’à (jours à l’avance)</label>
          <input className="input" type="number" min="1" max="365" value={s.maxDaysAhead} onChange={(e) => setS({ ...s, maxDaysAhead: e.target.value })} />
        </div>
        <div className="field">
          <label>Délai minimum avant un rendez-vous (minutes)</label>
          <input className="input" type="number" min="0" max="2880" value={s.minNoticeMinutes} onChange={(e) => setS({ ...s, minNoticeMinutes: e.target.value })} />
        </div>
      </div>

      <h3 style={{ fontSize: '1rem' }}>Congés et jours fermés</h3>
      <div className="row">
        {s.closedDates.length === 0 && <span className="empty" style={{ margin: 0 }}>Aucun jour fermé.</span>}
        {s.closedDates.map((d) => (
          <span key={d} className="chip">
            {shortDate(d)}
            <button aria-label={`Retirer le ${shortDate(d)}`} onClick={() => setS({ ...s, closedDates: s.closedDates.filter((x) => x !== d) })}>✕</button>
          </span>
        ))}
      </div>
      <div className="row">
        <input className="input" type="date" style={{ maxWidth: 220 }} value={newClosed} onChange={(e) => setNewClosed(e.target.value)} />
        <button
          className="btn ghost small"
          onClick={() => {
            if (newClosed && !s.closedDates.includes(newClosed)) setS({ ...s, closedDates: [...s.closedDates, newClosed].sort() });
            setNewClosed('');
          }}
        >
          Ajouter ce jour
        </button>
      </div>

      {msg.text && <div className={`msg ${msg.type}`}>{msg.text}</div>}
      <div>
        <button className="btn" onClick={save} disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>
    </div>
  );
}
