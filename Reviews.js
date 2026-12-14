'use client';

// Avis clients : affichage + formulaire pour en laisser un (publié après validation par Hicham).

import { useState } from 'react';
import Reveal from './Reveal';

const Stars = ({ n }) => (
  <span className="stars" aria-label={`${n} sur 5`}>
    {'★'.repeat(n)}
    <span style={{ opacity: 0.25 }}>{'★'.repeat(5 - n)}</span>
  </span>
);

export default function Reviews({ reviews }) {
  const [form, setForm] = useState({ name: '', rating: 5, text: '', website: '' });
  const [state, setState] = useState({ sending: false, error: '', sent: false });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const average = reviews.length ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1) : null;

  async function submit(e) {
    e.preventDefault();
    setState({ sending: true, error: '', sent: false });
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erreur');
      setState({ sending: false, error: '', sent: true });
      setForm({ name: '', rating: 5, text: '', website: '' });
    } catch (err) {
      setState({ sending: false, error: err.message, sent: false });
    }
  }

  return (
    <section id="avis" className="section">
      <Reveal>
        <p className="eyebrow">Ils nous font confiance</p>
        <h2 className="section-title chrome">Avis clients</h2>
        {average && (
          <p className="lead">
            Note moyenne : {average} / 5 · {reviews.length} avis
          </p>
        )}
      </Reveal>

      {reviews.length ? (
        <div className="reviews">
          {reviews.map((r, i) => (
            <Reveal key={r.id} delay={(i % 3) * 100}>
              <figure className="review">
                <Stars n={r.rating} />
                <p>{r.text}</p>
                <small>{r.name}</small>
              </figure>
            </Reveal>
          ))}
        </div>
      ) : (
        <p className="empty">Aucun avis pour le moment. Soyez le premier à partager votre expérience.</p>
      )}

      <Reveal>
        <form className="panel" onSubmit={submit} style={{ marginTop: 50, maxWidth: 640 }}>
          <h3 style={{ fontSize: '1.1rem' }}>Laisser un avis</h3>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="rv-name">Prénom</label>
              <input id="rv-name" className="input" value={form.name} onChange={set('name')} maxLength={40} required />
            </div>
            <div className="field">
              <label htmlFor="rv-rating">Note</label>
              <select id="rv-rating" className="input" value={form.rating} onChange={set('rating')}>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {'★'.repeat(n)} ({n}/5)
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="rv-text">Votre avis</label>
            <textarea id="rv-text" className="input" value={form.text} onChange={set('text')} maxLength={600} required />
          </div>
          <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} />
          {state.error && <div className="msg error">{state.error}</div>}
          {state.sent && <div className="msg success">Merci ! Votre avis sera publié après validation.</div>}
          <div>
            <button className="btn" disabled={state.sending}>
              {state.sending ? 'Envoi…' : 'Envoyer mon avis'}
            </button>
          </div>
        </form>
      </Reveal>
    </section>
  );
}
