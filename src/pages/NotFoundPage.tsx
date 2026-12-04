import { useNavigate } from 'react-router-dom';
import { useAccessibility } from '../context/useAccessibility';
import { playCasinoSound } from '../services/webAudio';

const RANDOM_DESTINATIONS = [
  { path: '/salles', label: 'Les Salles 2006–2046' },
  { path: '/table-souvenirs', label: 'Salon du Croupier (Casino IA)' },
  { path: '/galerie-sport', label: 'Aile Sport Caméléon (Decathlon)' },
  { path: '/stats', label: 'Fréquentation (/stats)' },
];

/**
 * Bonus CGI Casino — Page 404 thématisée « Tapis vert : cette archive a sauté »
 */
export function NotFoundPage() {
  const navigate = useNavigate();
  const { muted } = useAccessibility();

  const handleDiceRoll = () => {
    playCasinoSound('spin', muted);
    const pick = RANDOM_DESTINATIONS[Math.floor(Math.random() * RANDOM_DESTINATIONS.length)];
    navigate(pick.path);
  };

  return (
    <section className="casino-felt" aria-labelledby="not-found-title">
      <span className="eyebrow" style={{ color: '#F3D289' }}>
        ERREUR 404 • SALON DU TAPIS VERT
      </span>
      <h1 id="not-found-title">Tapis vert : cette archive a sauté</h1>
      <p style={{ maxWidth: '62ch' }}>
        Cette galerie de 2046 s’est effacée de notre mémoire. Aucun jeton n’a été perdu : lancez un
        coup de dé pour entrer dans une autre salle du musée !
      </p>

      <div
        style={{
          display: 'inline-flex',
          gap: '0.75rem',
          padding: '0.85rem 1.1rem',
          background: '#FAF5E8',
          border: '2px solid #B8842D',
          borderRadius: '4px',
          margin: '0.65rem 0 1.2rem',
          fontFamily: 'var(--font-mono)',
        }}
        aria-hidden="true"
      >
        <span className="badge badge-gold">4♠</span>
        <span className="badge badge-ruby">0♦</span>
        <span className="badge badge-gold">4♣</span>
      </div>

      <div className="hero-actions">
        <button type="button" className="btn btn-primary" onClick={handleDiceRoll}>
          Coup de dé : ouvrir une salle au hasard
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            playCasinoSound('chip', muted);
            navigate('/');
          }}
        >
          Retourner au Hall d’Entrée
        </button>
      </div>
    </section>
  );
}
export default NotFoundPage;
