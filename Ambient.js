'use client';

// Halo de lumière argentée qui suit la souris ou le doigt.

import { useEffect } from 'react';

export default function Ambient() {
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    const move = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        root.style.setProperty('--mx', `${e.clientX}px`);
        root.style.setProperty('--my', `${e.clientY}px`);
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return <div className="ambient" aria-hidden="true" />;
}
