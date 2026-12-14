import { SITE } from '@/site.config';
import Reveal from './Reveal';

const DAYS = [
  [1, 'Lundi'],
  [2, 'Mardi'],
  [3, 'Mercredi'],
  [4, 'Jeudi'],
  [5, 'Vendredi'],
  [6, 'Samedi'],
  [0, 'Dimanche'],
];

function hoursText(h) {
  if (!h || !h.open) return 'Fermé';
  if (h.breakStart && h.breakEnd) return `${h.start} – ${h.breakStart} · ${h.breakEnd} – ${h.end}`;
  return `${h.start} – ${h.end}`;
}

export default function Info({ settings, todayIndex }) {
  const query = encodeURIComponent(
    SITE.street.includes('renseigner')
      ? `${SITE.name} ${SITE.postalCode} ${SITE.city}`
      : `${SITE.street} ${SITE.postalCode} ${SITE.city}`
  );
  const socials = [
    ['Instagram', SITE.instagram],
    ['TikTok', SITE.tiktok],
    ['Facebook', SITE.facebook],
    ['Snapchat', SITE.snapchat],
  ].filter(([, url]) => url);
  const tel = SITE.phone.replace(/[^+\d]/g, '');

  return (
    <section id="infos" className="section">
      <Reveal>
        <p className="eyebrow">Nous trouver</p>
        <h2 className="section-title chrome">Infos pratiques</h2>
      </Reveal>
      <div className="info">
        <Reveal>
          <div className="info-box">
            <div>
              <h3>Adresse</h3>
              <p>
                {SITE.name}
                <br />
                {SITE.street}
                <br />
                {SITE.postalCode} {SITE.city}
              </p>
            </div>
            <div>
              <h3>Horaires</h3>
              {DAYS.map(([i, label]) => (
                <div key={i} className={`hours-row ${i === todayIndex ? 'today' : ''}`}>
                  <span>{label}</span>
                  <span>{hoursText(settings.hours[i])}</span>
                </div>
              ))}
              {settings.closedDates?.length > 0 && (
                <p style={{ marginTop: 10, color: 'var(--silver-dim)', fontSize: '0.85rem' }}>
                  Fermetures exceptionnelles : {settings.closedDates.map((d) => d.split('-').reverse().join('/')).join(', ')}
                </p>
              )}
            </div>
            <div>
              <h3>Contact</h3>
              <p>
                <a href={`tel:${tel}`}>{SITE.phone}</a>
                {SITE.email && (
                  <>
                    <br />
                    <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                  </>
                )}
              </p>
              {socials.length > 0 && (
                <div className="socials" style={{ marginTop: 14 }}>
                  {socials.map(([label, url]) => (
                    <a key={label} href={url} target="_blank" rel="noopener noreferrer">
                      {label}
                    </a>
                  ))}
                </div>
              )}
            </div>
            {SITE.practicalInfo.length > 0 && (
              <ul style={{ color: 'var(--silver-dim)', fontSize: '0.9rem', paddingLeft: 18 }}>
                {SITE.practicalInfo.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            )}
          </div>
        </Reveal>
        <Reveal delay={150}>
          <div className="map">
            <iframe
              title={`Plan d'accès ${SITE.name}`}
              src={`https://www.google.com/maps?q=${query}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
