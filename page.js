import Manage from '@/components/Manage';
import { Crown } from '@/components/Logo';
import { SITE } from '@/site.config';

export const metadata = { title: `Mon rendez-vous — ${SITE.name}`, robots: { index: false } };

export default async function Page({ params }) {
  const { token } = await params;
  return (
    <div className="page">
      <a href="/" className="nav-brand" style={{ marginBottom: 30 }}>
        <Crown />
        <span className="chrome">{SITE.name}</span>
      </a>
      <p className="eyebrow">Votre rendez-vous</p>
      <h1 className="section-title chrome">Gérer mon rendez-vous</h1>
      <Manage token={token} />
    </div>
  );
}
