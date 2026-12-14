'use client';

// Le client retrouve son rendez-vous grâce à son lien personnel : il peut le déplacer ou l'annuler.

import { useCallback, useEffect, useState } from 'react';
import Calendar from './Calendar';
import { longDate } from '@/lib/format';

export default function Manage({ token }) {
  const [a, setA] = useState(undefined); // undefined = chargement, null = introuvable
  const [mode, setMode] = useState('view'); // view | move
  const [dates, setDates] = useState(null);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/appointments/${token}`, { cache: 'no-store' });
    setA(res.ok ? (await res.json()).appointment : null);
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  async function startMove() {
    setMsg({ type: '', text: '' });
    setMode('move');
    setDate('');
    setSlots(null);
    setDates(null);
    const res = await fetch(`/api/availability?ignoreToken=${token}`, { cache: 'no-store' });
    setDates((await res.json()).dates || []);
  }

  async function pickDate(d) {
    setDate(d);
    setSlots(null);
    const res = await fetch(`/api/availability?ignoreToken=${token}&date=${d}`, { cache: 'no-store' });
    setSlots((await res.json()).slots || []);
  }

  async function move(start) {
    setBusy(true);
    setMsg({ type: '', text: '' });
    const res = await fetch(`/api/appointments/${token}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, start }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setMsg({ type: 'error', text: data.error });
    setA(data.appointment);
    setMode('view');
    setMsg({ type: 'success', text: 'Votre rendez-vous a bien été déplacé.' });
  }

  async function cancel() {
    if (!window.confirm('Voulez-vous vraiment annuler ce rendez-vous ?')) return;
    setBusy(true);
    const res = await fetch(`/api/appointments/${token}`, { method: 'DELETE' });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) return setMsg({ type: 'error', text: data.error });
    setA(data.appointment);
    setMsg({ type: 'success', text: 'Votre rendez-vous a été annulé.' });
  }

  if (a === undefined) return <p className="empty">Chargement…</p>;
  if (a === null)
    return (
      <div className="panel">
        <div className="msg error">Ce lien ne correspond à aucun rendez-vous.</div>
        <a href="/" className="btn ghost small" style={{ justifySelf: 'start' }}>Retour au site</a>
      </div>
    );

  return (
    <div className="panel">
      {msg.text && <div className={`msg ${msg.type}`} role="status">{msg.text}</div>}

      <div className="recap">
        <span>
          <b>{a.serviceName}</b>{' '}
          <span className={`badge ${a.status === 'confirmed' ? 'ok' : 'off'}`}>
            {a.status === 'confirmed' ? 'Confirmé' : 'Annulé'}
          </span>
        </span>
        <span style={{ textTransform: 'capitalize' }}>{longDate(a.date)}</span>
        <span>
          {a.start} – {a.end}
        </span>
        <small>Au nom de {a.firstName} · paiement au salon</small>
      </div>

      {a.status === 'confirmed' && a.upcoming && mode === 'view' && (
        <div className="row">
          <button className="btn small" onClick={startMove} disabled={busy}>
            Modifier la date ou l’heure
          </button>
          <button className="btn danger small" onClick={cancel} disabled={busy}>
            Annuler le rendez-vous
          </button>
        </div>
      )}
      {a.status === 'confirmed' && !a.upcoming && <p className="empty">Ce rendez-vous est passé.</p>}
      {a.status === 'cancelled' && (
        <a href="/#reservation" className="btn small" style={{ justifySelf: 'start' }}>
          Reprendre rendez-vous
        </a>
      )}

      {mode === 'move' && (
        <>
          <h3 style={{ fontSize: '1rem' }}>Choisissez un nouveau créneau</h3>
          {dates === null && <p className="empty">Chargement…</p>}
          {dates && dates.length === 0 && <div className="msg error">Aucune disponibilité pour le moment.</div>}
          {dates && dates.length > 0 && <Calendar available={dates} selected={date} onSelect={pickDate} />}
          {date && (
            <>
              <p style={{ textTransform: 'capitalize', textAlign: 'center' }}>{longDate(date)}</p>
              {slots === null && <p className="empty">Chargement…</p>}
              {slots && !slots.length && <div className="msg error">Plus de créneau ce jour-là.</div>}
              {slots && slots.length > 0 && (
                <div className="slots">
                  {slots.map((t) => (
                    <button key={t} className="slot" disabled={busy} onClick={() => move(t)}>
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
          <div>
            <button className="btn ghost small" onClick={() => setMode('view')}>
              Annuler la modification
            </button>
          </div>
        </>
      )}
    </div>
  );
}
