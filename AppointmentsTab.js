'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './useApi';
import { longDate, shortDate } from '@/lib/format';

const todayParis = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());

export default function AppointmentsTab() {
  const [list, setList] = useState(null);
  const [services, setServices] = useState([]);
  const [filter, setFilter] = useState('upcoming'); // upcoming | past | cancelled | all
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ serviceId: '', date: '', start: '', firstName: '', lastName: '', phone: '', email: '' });

  const load = useCallback(async () => {
    const [a, s] = await Promise.all([api('/api/admin/appointments'), api('/api/admin/settings')]);
    setList(a.appointments);
    setServices(s.services.filter((x) => x.active !== false));
  }, []);

  useEffect(() => {
    load().catch((e) => setMsg({ type: 'error', text: e.message }));
  }, [load]);

  const today = todayParis();
  const shown = useMemo(() => {
    if (!list) return [];
    const f = {
      upcoming: (a) => a.status === 'confirmed' && a.date >= today,
      past: (a) => a.status === 'confirmed' && a.date < today,
      cancelled: (a) => a.status === 'cancelled',
      all: () => true,
    }[filter];
    const out = list.filter(f);
    return filter === 'past' || filter === 'cancelled' ? out.reverse() : out;
  }, [list, filter, today]);

  const run = async (fn, okText) => {
    setMsg({ type: '', text: '' });
    try {
      await fn();
      await load();
      if (okText) setMsg({ type: 'success', text: okText });
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function add(e) {
    e.preventDefault();
    await run(async () => {
      await api('/api/admin/appointments', 'POST', form);
      setAdding(false);
      setForm({ serviceId: '', date: '', start: '', firstName: '', lastName: '', phone: '', email: '' });
    }, 'Rendez-vous ajouté.');
  }

  const counts = list ? list.filter((a) => a.status === 'confirmed' && a.date >= today).length : 0;

  return (
    <div className="panel">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div className="row">
          {[
            ['upcoming', `À venir (${counts})`],
            ['past', 'Passés'],
            ['cancelled', 'Annulés'],
            ['all', 'Tous'],
          ].map(([id, label]) => (
            <button key={id} className={`btn small ${filter === id ? '' : 'ghost'}`} onClick={() => setFilter(id)}>
              {label}
            </button>
          ))}
        </div>
        <button className="btn small" onClick={() => setAdding((v) => !v)}>
          {adding ? 'Fermer' : '+ Ajouter un rendez-vous'}
        </button>
      </div>

      {msg.text && <div className={`msg ${msg.type}`}>{msg.text}</div>}

      {adding && (
        <form onSubmit={add} className="panel" style={{ marginTop: 0 }}>
          <p style={{ color: 'var(--silver-dim)', fontSize: '0.85rem' }}>
            Pour un client qui appelle ou passe au salon. Le créneau doit être libre.
          </p>
          <div className="form-grid">
            <div className="field">
              <label>Prestation</label>
              <select className="input" value={form.serviceId} onChange={set('serviceId')} required>
                <option value="">Choisir…</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.duration} min)</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Date</label>
              <input className="input" type="date" min={today} value={form.date} onChange={set('date')} required />
            </div>
            <div className="field">
              <label>Heure</label>
              <input className="input" type="time" value={form.start} onChange={set('start')} required />
            </div>
            <div className="field">
              <label>Téléphone</label>
              <input className="input" type="tel" value={form.phone} onChange={set('phone')} required />
            </div>
            <div className="field">
              <label>Prénom</label>
              <input className="input" value={form.firstName} onChange={set('firstName')} required />
            </div>
            <div className="field">
              <label>Nom</label>
              <input className="input" value={form.lastName} onChange={set('lastName')} required />
            </div>
          </div>
          <div><button className="btn small">Enregistrer</button></div>
        </form>
      )}

      {list === null ? (
        <p className="empty">Chargement…</p>
      ) : shown.length === 0 ? (
        <p className="empty">Aucun rendez-vous dans cette liste.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Quand</th>
                <th>Client</th>
                <th>Prestation</th>
                <th>Statut</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {shown.map((a) => (
                <tr key={a.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <b style={{ textTransform: 'capitalize' }}>{longDate(a.date).replace(/ \d{4}$/, '')}</b>
                    <br />
                    {a.start} – {a.end}
                  </td>
                  <td>
                    {a.firstName} {a.lastName}
                    <br />
                    <a href={`tel:${a.phone}`} style={{ color: 'var(--silver)' }}>{a.phone}</a>
                    {a.email && <><br /><small>{a.email}</small></>}
                  </td>
                  <td>
                    {a.serviceName}
                    {a.price != null && <><br /><small>{a.price} €</small></>}
                  </td>
                  <td>
                    <span className={`badge ${a.status === 'confirmed' ? 'ok' : 'off'}`}>
                      {a.status === 'confirmed' ? 'Confirmé' : 'Annulé'}
                    </span>
                  </td>
                  <td>
                    <div className="row">
                      {a.status === 'confirmed' ? (
                        <button
                          className="btn danger small"
                          onClick={() =>
                            window.confirm(`Annuler le rendez-vous de ${a.firstName} (${shortDate(a.date)} ${a.start}) ?`) &&
                            run(() => api('/api/admin/appointments', 'PATCH', { id: a.id, status: 'cancelled' }), 'Rendez-vous annulé.')
                          }
                        >
                          Annuler
                        </button>
                      ) : (
                        <button
                          className="btn ghost small"
                          onClick={() => run(() => api('/api/admin/appointments', 'PATCH', { id: a.id, status: 'confirmed' }), 'Rendez-vous rétabli.')}
                        >
                          Rétablir
                        </button>
                      )}
                      <button
                        className="btn ghost small"
                        aria-label="Supprimer définitivement"
                        onClick={() =>
                          window.confirm('Supprimer définitivement ce rendez-vous ?') &&
                          run(() => api('/api/admin/appointments', 'DELETE', { id: a.id }), 'Rendez-vous supprimé.')
                        }
                      >
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
