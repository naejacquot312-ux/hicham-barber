'use client';

// Tunnel de réservation : prestation → jour → heure → coordonnées → confirmation.

import { useEffect, useState } from 'react';
import Calendar from './Calendar';
import Reveal from './Reveal';
import { longDate } from '@/lib/format';

const STEPS = ['Prestation', 'Jour', 'Heure', 'Coordonnées'];

export default function Booking({ services }) {
  const [step, setStep] = useState(0);
  const [service, setService] = useState(null);
  const [dates, setDates] = useState(null); // null = chargement
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState(null);
  const [start, setStart] = useState('');
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', email: '', website: '' });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(null);
  const [copied, setCopied] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // Jours disponibles quand on choisit une prestation
  useEffect(() => {
    if (!service) return;
    let cancelled = false;
    setDates(null);
    fetch(`/api/availability?serviceId=${encodeURIComponent(service.id)}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => !cancelled && setDates(d.dates || []))
      .catch(() => !cancelled && setDates([]));
    return () => {
      cancelled = true;
    };
  }, [service]);

  // Heures libres quand on choisit un jour
  useEffect(() => {
    if (!service || !date) return;
    let cancelled = false;
    setSlots(null);
    fetch(`/api/availability?serviceId=${encodeURIComponent(service.id)}&date=${date}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => !cancelled && setSlots(d.slots || []))
      .catch(() => !cancelled && setSlots([]));
    return () => {
      cancelled = true;
    };
  }, [service, date]);

  const go = (n) => {
    setError('');
    setStep(n);
  };

  async function submit(e) {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, serviceId: service.id, date, start }),
      });
      const data = await res.json();
      if (!res.ok) {
        // créneau pris entre-temps : on revient au choix de l'heure
        if (res.status === 409) {
          setStart('');
          setSlots(null);
          const r = await fetch(`/api/availability?serviceId=${service.id}&date=${date}`, { cache: 'no-store' });
          setSlots((await r.json()).slots || []);
          setStep(2);
        }
        throw new Error(data.error || 'Une erreur est survenue.');
      }
      setDone(data.appointment);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  const link = done && typeof window !== 'undefined' ? `${window.location.origin}/rendez-vous/${done.token}` : '';

  function reset() {
    setDone(null);
    setStep(0);
    setService(null);
    setDate('');
    setStart('');
    setSlots(null);
    setForm({ firstName: '', lastName: '', phone: '', email: '', website: '' });
  }

  return (
    <section id="reservation" className="section">
      <Reveal>
        <p className="eyebrow">En ligne, en 1 minute</p>
        <h2 className="section-title chrome">Prendre rendez-vous</h2>
        <p className="lead">Choisissez votre prestation, votre créneau, et c’est confirmé. Aucun paiement en ligne : vous réglez directement au salon.</p>
      </Reveal>

      <div className="booking">
        {done ? (
          <div className="done" role="status">
            <div className="check">✓</div>
            <h3 style={{ fontSize: '1.5rem' }}>Rendez-vous confirmé</h3>
            <div className="recap" style={{ textAlign: 'left', width: '100%', maxWidth: 420 }}>
              <b>{done.serviceName}</b>
              <span style={{ textTransform: 'capitalize' }}>{longDate(done.date)}</span>
              <span>
                {done.start} – {done.end}
              </span>
              <small>Paiement au salon.</small>
            </div>
            <p style={{ color: 'var(--silver-dim)', maxWidth: 460 }}>
              Gardez ce lien : il vous permet de <strong>modifier ou annuler</strong> votre rendez-vous à tout moment.
            </p>
            <div className="linkbox">{link}</div>
            <div className="row" style={{ justifyContent: 'center' }}>
              <button
                className="btn ghost small"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(link);
                    setCopied(true);
                  } catch {
                    setCopied(false);
                  }
                }}
              >
                {copied ? 'Lien copié ✓' : 'Copier le lien'}
              </button>
              <a className="btn small" href={link}>
                Gérer mon rendez-vous
              </a>
            </div>
            <button className="btn ghost small" onClick={reset}>
              Nouvelle réservation
            </button>
          </div>
        ) : (
          <>
            <div className="steps" aria-hidden="true">
              {STEPS.map((s, i) => (
                <div key={s} className={`step-dot ${i <= step ? 'on' : ''}`}>
                  {i + 1}. {s}
                </div>
              ))}
            </div>

            {step === 0 && (
              <div className="pick-list">
                {services.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`pick ${service?.id === s.id ? 'sel' : ''}`}
                    onClick={() => {
                      setService(s);
                      setDate('');
                      setStart('');
                      go(1);
                    }}
                  >
                    <span>
                      <strong>{s.name}</strong>
                      <small>{s.duration} min</small>
                    </span>
                    <span className="p">{s.price === null || s.price === undefined ? '' : `${s.price} €`}</span>
                  </button>
                ))}
              </div>
            )}

            {step === 1 && (
              <>
                {dates === null && <p className="empty">Chargement des disponibilités…</p>}
                {dates && dates.length === 0 && (
                  <div className="msg error">Aucun créneau disponible pour le moment. Revenez bientôt ou appelez le salon.</div>
                )}
                {dates && dates.length > 0 && (
                  <Calendar
                    available={dates}
                    selected={date}
                    onSelect={(d) => {
                      setDate(d);
                      setStart('');
                      go(2);
                    }}
                  />
                )}
                <div className="nav-row">
                  <button className="btn ghost small" onClick={() => go(0)}>
                    ← Retour
                  </button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <p style={{ textTransform: 'capitalize', textAlign: 'center', color: 'var(--silver)' }}>{longDate(date)}</p>
                {slots === null && <p className="empty" style={{ textAlign: 'center' }}>Chargement des horaires…</p>}
                {slots && slots.length === 0 && (
                  <div className="msg error" style={{ marginTop: 16 }}>
                    Il n’y a plus de créneau ce jour-là. Merci de choisir un autre jour.
                  </div>
                )}
                {slots && slots.length > 0 && (
                  <div className="slots" role="group" aria-label="Horaires disponibles">
                    {slots.map((t) => (
                      <button
                        key={t}
                        type="button"
                        className={`slot ${start === t ? 'sel' : ''}`}
                        aria-pressed={start === t}
                        onClick={() => {
                          setStart(t);
                          go(3);
                        }}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                )}
                {error && <div className="msg error" style={{ marginTop: 16 }}>{error}</div>}
                <div className="nav-row">
                  <button className="btn ghost small" onClick={() => go(1)}>
                    ← Changer de jour
                  </button>
                </div>
              </>
            )}

            {step === 3 && (
              <form onSubmit={submit} style={{ display: 'grid', gap: 18 }}>
                <div className="recap">
                  <b>{service.name}</b>
                  <span style={{ textTransform: 'capitalize' }}>{longDate(date)} à {start}</span>
                  <small>
                    {service.duration} min · {service.price === null || service.price === undefined ? 'prix au salon' : `${service.price} €`} · paiement au salon
                  </small>
                </div>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="b-fn">Prénom</label>
                    <input id="b-fn" className="input" autoComplete="given-name" value={form.firstName} onChange={set('firstName')} maxLength={40} required />
                  </div>
                  <div className="field">
                    <label htmlFor="b-ln">Nom</label>
                    <input id="b-ln" className="input" autoComplete="family-name" value={form.lastName} onChange={set('lastName')} maxLength={40} required />
                  </div>
                  <div className="field">
                    <label htmlFor="b-ph">Téléphone</label>
                    <input id="b-ph" className="input" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} maxLength={20} required />
                  </div>
                  <div className="field">
                    <label htmlFor="b-em">E-mail (facultatif)</label>
                    <input id="b-em" className="input" type="email" autoComplete="email" value={form.email} onChange={set('email')} maxLength={100} />
                  </div>
                </div>
                <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} />
                {error && <div className="msg error">{error}</div>}
                <div className="nav-row" style={{ marginTop: 6 }}>
                  <button type="button" className="btn ghost small" onClick={() => go(2)}>
                    ← Retour
                  </button>
                  <button className="btn" disabled={sending}>
                    {sending ? 'Confirmation…' : 'Confirmer le rendez-vous'}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </section>
  );
}
