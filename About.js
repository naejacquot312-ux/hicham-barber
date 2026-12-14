import { SITE } from '@/site.config';
import Reveal from './Reveal';
import { Crown } from './Logo';

export default function About() {
  return (
    <section id="barber" className="section">
      <div className="about">
        <Reveal>
          <div className="about-visual">
            {/* Pour une vraie photo de Hicham : dépose-la dans public/hicham.jpg puis remplace le bloc ci-dessous par <img src="/hicham.jpg" alt="Hicham" /> */}
            <Crown />
          </div>
        </Reveal>
        <Reveal delay={150}>
          <p className="eyebrow">{SITE.barberTitle}</p>
          <h2 className="section-title chrome">{SITE.barberName}</h2>
          {SITE.barberBio.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
