'use client';

import { useEffect, useState } from 'react';
import { api } from './useApi';

export default function ServicesTab() {
  const [list, setList] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api('/api/admin/settings')
      .then((d) => setList(d.services))
      .catch((e) => setMsg({ type: 'error', text: e.message }));
  }, []);

  if (!list) return <div className="panel">{msg.text ? <div className="msg error">{msg.text}</div> : <p className="empty">Chargement…</p>}</div>;

  const edit = (i, k, v) => setList(list.map((s, j) => (j === i ? { ...s, [k]: v } : s)));

  async function save() {
    setSaving(true);
    setMsg({ type: '', text: '' });
    try {
      const d = await api('/api/admin/settings', 'PUT', { services: list });
      setList(d.services);
      setMsg({ type: 'success', text: 'Prestations enregistrées. Le site est à jour.' });
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    }
    setSaving(false);
  }

  return (
    <div className="panel">
      <p style={{ color: 'var(--silver-dim)', fontSize: '0.88rem' }}>
        Modifiez les noms, descriptions, prix et durées. La durée détermine la place prise dans l’agenda. Une prestation « masquée » n’apparaît plus sur le site, mais les anciens rendez-vous sont conservés.
      </p>
      {list.map((s, i) => (
        <div key={s.id + i} className="panel" style={{ marginTop: 0 }}>
          <div className="form-grid">
            <div className="field">
              <label>Nom</label>
              <input className="input" value={s.name} onChange={(e) => edit(i, 'name', e.target.value)} maxLength={60} />
            </div>
            <div className="row" style={{ alignItems: 'flex-end' }}>
              <div className="field" style={{ flex: 1 }}>
                <label>Prix (€)</label>
                <input className="input" type="number" min="0" step="0.5" value={s.price ?? ''} onChange={(e) => edit(i, 'price', e.target.value)} />
              </div>
              <div className="field" style={{ flex: 1 }}>
                <label>Durée (min)</label>
                <input className="input" type="number" min="5" step="5" value={s.duration} onChange={(e) => edit(i, 'duration', e.target.value)} />
              </div>
            </div>
          </div>
          <div className="field">
            <label>Description</label>
            <textarea className="input" style={{ minHeight: 80 }} value={s.description} onChange={(e) => edit(i, 'description', e.target.value)} maxLength={300} />
          </div>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <label className="toggle">
              <input type="checkbox" checked={s.active !== false} onChange={(e) => edit(i, 'active', e.target.checked)} />
              Visible sur le site
            </label>
            <button
              className="btn danger small"
              onClick={() => window.confirm('Retirer cette prestation de la liste ?') && setList(list.filter((_, j) => j !== i))}
            >
              Supprimer
            </button>
          </div>
        </div>
      ))}
      <div className="row">
        <button
          className="btn ghost small"
          onClick={() => setList([...list, { id: '', name: 'Nouvelle prestation', description: '', price: 0, duration: 30, active: true }])}
        >
          + Ajouter une prestation
        </button>
      </div>
      {msg.text && <div className={`msg ${msg.type}`}>{msg.text}</div>}
      <div>
        <button className="btn" onClick={save} disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</button>
      </div>
    </div>
  );
}
