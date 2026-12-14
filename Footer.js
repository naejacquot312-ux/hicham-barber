import { SITE } from '@/site.config';
import { Crown } from './Logo';

export default function Footer() {
  return (
    <footer className="footer">
      <Crown className="" />
      <span className="title chrome" style={{ fontSize: '1.1rem', letterSpacing: '0.3em' }}>
        {SITE.name}
      </span>
      <span>
        {SITE.street} · {SITE.postalCode} {SITE.city}
      </span>
      <span>© {new Date().getFullYear()} {SITE.name}. Tous droits réservés.</span>
    </footer>
  );
}
