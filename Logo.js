// Logo HICHAM BARBER : couronne chromée au-dessus du nom.
// Si tu as renseigné logoImage dans site.config.js, ton fichier est utilisé à la place.

import { SITE } from '@/site.config';

export function Crown({ className }) {
  return (
    <svg className={className} viewBox="0 0 120 72" role="img" aria-label="Couronne">
      <path
        d="M10 56 L16 20 L38 40 L60 8 L82 40 L104 20 L110 56 Z"
        fill="url(#chromeGrad)"
        stroke="#f4f6f8"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <rect x="9" y="58" width="102" height="9" rx="2.5" fill="url(#chromeGrad)" stroke="#f4f6f8" strokeWidth="1" />
      {[[16, 17], [60, 5], [104, 17]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="4.2" fill="url(#chromeGrad)" stroke="#f4f6f8" strokeWidth="1" />
      ))}
      <path d="M38 40 L60 52 L82 40" fill="none" stroke="#0a0a0b" strokeOpacity="0.35" strokeWidth="1.4" />
    </svg>
  );
}

export default function Logo({ sub = true }) {
  if (SITE.logoImage) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={SITE.logoImage} alt={SITE.name} />;
  }
  const [first, ...rest] = SITE.name.split(' ');
  return (
    <div className="logo">
      <Crown />
      <div className="logo-name chrome" aria-label={SITE.name}>
        {first}
        <br />
        {rest.join(' ')}
      </div>
      {sub && <div className="logo-sub">{SITE.city}</div>}
    </div>
  );
}
