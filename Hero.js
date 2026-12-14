import { SITE } from '@/site.config';
import Logo from './Logo';
import Clipper3D from './Clipper3D';
import Reveal from './Reveal';

export default function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero-glow" />
      <div className="hero-text">
        <Reveal className="hero-logo">
          <Logo />
        </Reveal>
        <Reveal delay={150}>
          <p className="hero-tag">{SITE.tagline}</p>
        </Reveal>
        <Reveal delay={300}>
          <a href="#reservation" className="btn">
            Prendre rendez-vous
          </a>
        </Reveal>
        <Reveal delay={450}>
          <p className="hero-meta">
            {SITE.city} · {SITE.postalCode}
          </p>
        </Reveal>
      </div>
      <Reveal delay={200}>
        <Clipper3D />
      </Reveal>
    </section>
  );
}
