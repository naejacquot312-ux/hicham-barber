import { SITE } from '@/site.config';
import Reveal from './Reveal';

export default function Gallery() {
  const photos = SITE.gallery;
  // Tant qu'il n'y a pas de photos, on affiche des emplacements élégants
  const tiles = photos.length ? photos : Array.from({ length: 6 }, () => null);
  return (
    <section id="galerie" className="section">
      <Reveal>
        <p className="eyebrow">Réalisations</p>
        <h2 className="section-title chrome">Galerie</h2>
        {!photos.length && (
          <p className="lead">Les photos des coupes arrivent bientôt.</p>
        )}
      </Reveal>
      <div className="gallery">
        {tiles.map((file, i) => (
          <Reveal key={file || i} delay={(i % 3) * 100}>
            <div className="tile">
              {file ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/gallery/${file}`} alt={`Réalisation ${i + 1} — ${SITE.name}`} loading="lazy" />
              ) : (
                <span>Photo à venir</span>
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
