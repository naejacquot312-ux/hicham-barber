// E-mail de confirmation (facultatif). Fonctionne seulement si RESEND_API_KEY est rempli.
// Si ce n'est pas configuré, le site fonctionne très bien sans : on n'envoie simplement rien.

import { SITE } from '@/site.config';

export async function sendConfirmation({ to, appointment }) {
  if (!process.env.RESEND_API_KEY || !to) return;
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const link = `${base}/rendez-vous/${appointment.token}`;
  const [y, m, d] = appointment.date.split('-');
  const html = `
    <div style="font-family:Arial,sans-serif;background:#0a0a0b;color:#e8e8ea;padding:32px">
      <h2 style="letter-spacing:3px">${SITE.name}</h2>
      <p>Bonjour ${escapeHtml(appointment.firstName)}, votre rendez-vous est confirmé.</p>
      <p><strong>${escapeHtml(appointment.serviceName)}</strong><br>
      ${d}/${m}/${y} à ${appointment.start}</p>
      <p>Paiement directement au salon.</p>
      <p><a style="color:#cfd3d8" href="${link}">Modifier ou annuler mon rendez-vous</a></p>
    </div>`;
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || 'onboarding@resend.dev',
        to,
        subject: `Rendez-vous confirmé le ${d}/${m}/${y} à ${appointment.start}`,
        html,
      }),
    });
  } catch {
    // un e-mail qui échoue ne doit jamais bloquer la réservation
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
