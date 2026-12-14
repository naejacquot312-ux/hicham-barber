'use client';

// Carte dont un reflet lumineux suit le curseur.

export default function GlowCard({ children, className = 'card' }) {
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--cx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--cy', `${e.clientY - r.top}px`);
  };
  return (
    <div className={className} onPointerMove={move}>
      {children}
    </div>
  );
}
