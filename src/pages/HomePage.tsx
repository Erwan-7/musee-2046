import { Link } from 'react-router-dom';
import { InteractiveFloorPlan } from '../components/InteractiveFloorPlan';
import { MuseumCanvas3D } from '../components/MuseumCanvas3D';
import { ShareBar } from '../components/ShareBar';
import { useMemoryTokens } from '../context/useMemoryTokens';
import { EXHIBITS } from '../data/museumData';

export function HomePage() {
  const { restoredIds, badges } = useMemoryTokens();
  const restorationPct = Math.round((restoredIds.length / EXHIBITS.length) * 100);

  return (
    <section aria-labelledby="home-title">
      {/* En-tête concis et chaleureux avant l'entrée 2.5D */}
      <div className="hero-panel" style={{ padding: '1.45rem 1.75rem', marginBottom: '1.4rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <span className="eyebrow">BIENVENUE AU PALAIS DES ARCHIVES • 2006 – 2046</span>
            <h1 id="home-title" style={{ marginBottom: '0.35rem' }}>
              Le Musée des Souvenirs de 2046
            </h1>
            <p style={{ maxWidth: '64ch', marginBottom: 0 }}>
              De retour de votre voyage en 2046, marchez librement en <strong>3D temps réel</strong>{' '}
              dans le palais ci-dessous, attrapez les orbes dorés et cliquez sur les tableaux pour
              revivre les <strong>12 grandes histoires humaines</strong>.
            </p>
          </div>

          <div style={{ minWidth: '240px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
                marginBottom: '0.3rem',
              }}
            >
              <span>SOUVENIRS RESTAURÉS</span>
              <strong>
                {restoredIds.length}/{EXHIBITS.length} ({restorationPct}%)
              </strong>
            </div>
            <div
              className="meter-track"
              role="progressbar"
              aria-valuenow={restorationPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="meter-fill" style={{ width: `${restorationPct}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* ENTRÉE IMMERSIVE 3D TEMPS RÉEL : ON MARCHE DANS LE MUSÉE ! */}
      <MuseumCanvas3D initialHall="entrance" />

      {/* Plan architectural interactif vu de dessus */}
      <InteractiveFloorPlan />

      {/* Passeport & Transparence */}
      <div className="grid-2">
        <article className="card">
          <span className="eyebrow">VOTRE PASSEPORT DE VISITEUR</span>
          <h3>Badges collectionnés ({badges.length})</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
            {badges.map((b) => (
              <span key={b.id} className="badge badge-gold" title={b.description}>
                ★ {b.label}
              </span>
            ))}
          </div>
          <p style={{ fontSize: '0.86rem', marginTop: '0.8rem', marginBottom: 0 }}>
            Secret du musée : tapez <code>777</code> au clavier pour recevoir le bonus Jackpot du
            Croupier.
          </p>
        </article>

        <article className="card">
          <span className="eyebrow">UN MUSÉE LÉGER &amp; RESPECTUEUX</span>
          <h3>Conçu pour être rapide, ouvert et privé</h3>
          <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.15rem', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            <li>
              <strong>Zéro cookie, zéro pistage :</strong> compteur public sur{' '}
              <Link to="/stats">Fréquentation (/stats)</Link> et <Link to="/legal">RGPD &amp; Légal</Link>.
            </li>
            <li>
              <strong>3D WebGL légère (objectif &lt; 300 Mo RAM) :</strong> Three.js chargé à la demande,
              textures générées par code (0 image) et sons Web Audio 0 Ko.
            </li>
            <li>
              <strong>Accessible à tous :</strong> lecture épurée, contraste AAA et audioguide en un
              clic en haut de page.
            </li>
          </ul>
        </article>
      </div>

      <ShareBar title="Entrez dans le Musée 2.5D des Souvenirs de 2046" path="/" />
    </section>
  );
}
export default HomePage;
