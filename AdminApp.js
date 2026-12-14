'use client';

// Espace d'administration : connexion, puis 4 onglets.

import { useEffect, useState } from 'react';
import { Crown } from '../Logo';
import { SITE } from '@/site.config';
import AppointmentsTab from './AppointmentsTab';
import HoursTab from './HoursTab';
import ServicesTab from './ServicesTab';
import ReviewsTab from './ReviewsTab';

const TABS = [
  ['rdv', 'Rendez-vous'],
  ['hours', 'Horaires & congés'],
  ['services', 'Prestations'],
  ['reviews', 'Avis'],
];

export default function AdminApp() {
  const [admin, setAdmin] = useState(undefined);
  const [tab, setTab] = useState('rdv');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/session', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setAdmin(Boolean(d.admin)))
      .catch(() => setAdmin(false));
  }, []);

  async function login(e) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/admin/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error);
    setPassword('');
    setAdmin(true);
  }

  async function logout() {
    await fetch('/api/admin/session', { method: 'DELETE' });
    setAdmin(false);
  }

  const header = (
    <div className="row" style={{ justifyContent: 'space-between', marginBottom: 20 }}>
      <a href="/" className="nav-brand">
        <Crown />
        <span className="chrome">{SITE.name}</span>
      </a>
      {admin && (
        <button className="btn ghost small" onClick={logout}>
          Déconnexion
        </button>
      )}
    </div>
  );

  if (admin === undefined) return <div className="page">{header}<p className="empty">Chargement…</p></div>;

  if (!admin) {
    return (
      <div className="page" style={{ maxWidth: 480 }}>
        {header}
        <h1 className="section-title chrome" style={{ fontSize: '2rem' }}>Espace admin</h1>
        <form className="panel" onSubmit={login}>
          <div className="field">
            <label htmlFor="pw">Mot de passe</label>
            <input id="pw" className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <div className="msg error">{error}</div>}
          <button className="btn">Se connecter</button>
        </form>
      </div>
    );
  }

  return (
    <div className="page wide">
      {header}
      <h1 className="section-title chrome" style={{ fontSize: '2rem' }}>Espace admin</h1>
      <div className="tabs" role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={`tab ${tab === id ? 'on' : ''}`} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'rdv' && <AppointmentsTab onLogout={() => setAdmin(false)} />}
      {tab === 'hours' && <HoursTab />}
      {tab === 'services' && <ServicesTab />}
      {tab === 'reviews' && <ReviewsTab />}
    </div>
  );
}
