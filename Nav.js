'use client';

import { useEffect, useState } from 'react';
import { SITE } from '@/site.config';
import { Crown } from './Logo';

const LINKS = [
  ['#prestations', 'Prestations'],
  ['#barber', 'Le barber'],
  ['#galerie', 'Galerie'],
  ['#avis', 'Avis'],
  ['#infos', 'Infos'],
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <a href="#top" className="nav-brand" onClick={() => setOpen(false)}>
        <Crown />
        <span className="chrome">{SITE.name}</span>
      </a>
      <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Navigation principale">
        {LINKS.map(([href, label]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
        <a href="#reservation" className="btn small" onClick={() => setOpen(false)}>
          Réserver
        </a>
      </nav>
      <button
        className="burger"
        aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span style={open ? { transform: 'translateY(7px) rotate(45deg)' } : undefined} />
        <span style={open ? { opacity: 0 } : undefined} />
        <span style={open ? { transform: 'translateY(-7px) rotate(-45deg)' } : undefined} />
      </button>
    </header>
  );
}
