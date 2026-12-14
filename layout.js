import { Cinzel, Inter } from 'next/font/google';
import './globals.css';
import { SITE } from '@/site.config';
import Ambient from '@/components/Ambient';

const cinzel = Cinzel({ subsets: ['latin'], variable: '--font-cinzel', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const metadata = {
  title: `${SITE.name} — Barber shop à ${SITE.city}`,
  description: `${SITE.name}, barber shop à ${SITE.city} (${SITE.postalCode}). Coupes, tailles de barbe et rasage dans une ambiance soignée. Réservez en ligne, paiement au salon.`,
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  openGraph: {
    title: SITE.name,
    description: SITE.tagline,
    locale: 'fr_FR',
    type: 'website',
  },
};

export const viewport = { themeColor: '#0a0a0b', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${cinzel.variable} ${inter.variable}`}>
      <body>
        {/* Dégradé chromé réutilisé par tous les logos (défini une seule fois) */}
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="chromeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.3" stopColor="#d7dbe1" />
              <stop offset="0.5" stopColor="#7b818a" />
              <stop offset="0.64" stopColor="#e4e7ec" />
              <stop offset="1" stopColor="#8e959e" />
            </linearGradient>
          </defs>
        </svg>
        <Ambient />
        {children}
      </body>
    </html>
  );
}
