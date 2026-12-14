import Reveal from './Reveal';
import GlowCard from './GlowCard';

export default function Services({ services }) {
  return (
    <section id="prestations" className="section">
      <Reveal>
        <p className="eyebrow">Savoir-faire</p>
        <h2 className="section-title chrome">Prestations</h2>
        <p className="lead">Chaque prestation est réalisée avec précision. Le règlement se fait directement au salon.</p>
      </Reveal>
      <div className="services">
        {services.map((s, i) => (
          <Reveal key={s.id} delay={i * 120}>
            <GlowCard>
              <span className="card-num">0{i + 1}</span>
              <h3>{s.name}</h3>
              <p>{s.description}</p>
              <div className="card-foot">
                <span className="price">{s.price === null || s.price === undefined ? '—' : `${s.price} €`}</span>
                <span className="duration">{s.duration} min</span>
              </div>
              <a href={`#reservation`} className="btn ghost small">
                Réserver
              </a>
            </GlowCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
