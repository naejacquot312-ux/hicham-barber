'use client';

import { useEffect, useState } from 'react';
import { api } from './useApi';

export default function ReviewsTab() {
  const [list, setList] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [form, setForm] = useState({ name: '', rating: 5, text: '' });

  useEffect(() => {
    api('/api/admin/reviews')
      .then((d) => setList(d.reviews))
      .catch((e) => setMsg({ type: 'error', text: e.message }));
  }, []);

  const run = async (fn) => {
    setMsg({ type: '', text: '' });
    try {
      setList((await fn()).reviews);
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  const pending = list ? list.filter((r) => !r.approved) : [];

  return (
    <div className="panel">
      <p style={{ color: 'var(--silver-dim)', fontSize: '0.88rem' }}>
        Les avis laissés par les clients arrivent ici « en attente ». Ils n’apparaissent sur le site qu’après votre validation.
      </p>
      {msg.text && <div className={`msg ${msg.type}`}>{msg.text}</div>}
      {list === null ? (
        <p className="empty">Chargement…</p>
      ) : list.length === 0 ? (
        <p className="empty">Aucun avis pour l’instant.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <tbody>
              {list.slice().reverse().map((r) => (
                <tr key={r.id}>
                  <td style={{ minWidth: 220 }}>
                    <b>{r.name}</b> · {'★'.repeat(r.rating)}
                    <br />
                    {r.text}
                  </td>
                  <td>
                    <span className={`badge ${r.approved ? 'ok' : 'off'}`}>{r.approved ? 'Publié' : 'En attente'}</span>
                  </td>
                  <td>
                    <div className="row">
                      <button className="btn ghost small" onClick={() => run(() => api('/api/admin/reviews', 'PATCH', { id: r.id, approved: !r.approved }))}>
                        {r.approved ? 'Masquer' : 'Publier'}
                      </button>
                      <button
                        className="btn danger small"
                        onClick={() => window.confirm('Supprimer cet avis ?') && run(() => api('/api/admin/reviews', 'DELETE', { id: r.id }))}
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pending.length > 0 && <div className="msg success">{pending.length} avis en attente de validation.</div>}

      <h3 style={{ fontSize: '1rem' }}>Ajouter un avis moi-même</h3>
      <form
        className="panel"
        style={{ marginTop: 0 }}
        onSubmit={(e) => {
          e.preventDefault();
          run(async () => {
            const d = await api('/api/admin/reviews', 'POST', form);
            setForm({ name: '', rating: 5, text: '' });
            return d;
          });
        }}
      >
        <div className="form-grid">
          <div className="field">
            <label>Prénom du client</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="field">
            <label>Note</label>
            <select className="input" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} / 5</option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <label>Avis (réellement donné par le client)</label>
          <textarea className="input" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} required />
        </div>
        <div><button className="btn small">Publier</button></div>
      </form>
    </div>
  );
}
