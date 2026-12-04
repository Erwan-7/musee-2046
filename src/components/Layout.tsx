import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAccessibility } from '../context/useAccessibility';
import { useMemoryTokens } from '../context/useMemoryTokens';
import { recordPageVisit } from '../services/analytics';
import { readMemorySnapshot } from '../services/memoryMonitor';
import type { MemorySnapshot } from '../services/memoryMonitor';

export function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const {
    fontScale,
    setFontScale,
    contrast,
    toggleContrast,
    readingMode,
    toggleReadingMode,
    muted,
    toggleMuted,
    isSpeaking,
    speakText,
    stopSpeaking,
    speechSupported,
  } = useAccessibility();

  const { tokens, jackpotUnlocked, badges } = useMemoryTokens();
  const [memory, setMemory] = useState<MemorySnapshot>(() => readMemorySnapshot());

  // Mesure d'audience Privacy by Design : uniquement { path, date }
  useEffect(() => {
    void recordPageVisit(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMemory(readMemorySnapshot());
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const handleReadPage = () => {
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    const mainEl = document.getElementById('main-content');
    const text = mainEl?.innerText?.slice(0, 1400) ?? document.title;
    speakText(text);
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Aller directement au contenu
      </a>

      {jackpotUnlocked && (
        <div className="jackpot-banner" role="status" aria-live="polite">
          JACKPOT 777 DÉBLOQUÉ — +777 Jetons de Mémoire offerts pour restaurer le musée (0 € réel)
        </div>
      )}

      {/* Barre Confort de Visite (claire et simple pour tous les publics) */}
      <div className="a11y-ribbon" role="region" aria-label="Options de confort et d'accessibilité">
        <div className="container a11y-ribbon-inner">
          <div className="a11y-controls">
            <span style={{ fontWeight: 700, color: 'var(--text-muted)' }}>Confort :</span>
            <button
              type="button"
              className={`btn btn-sm ${readingMode === 'clean' ? 'btn-active' : ''}`}
              onClick={toggleReadingMode}
              aria-pressed={readingMode === 'clean'}
            >
              {readingMode === 'clean' ? 'Lecture épurée : ON' : 'Lecture épurée'}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${contrast === 'aaa' ? 'btn-active' : ''}`}
              onClick={toggleContrast}
              aria-pressed={contrast === 'aaa'}
            >
              {contrast === 'aaa' ? 'Contraste AAA : ON' : 'Contraste AAA'}
            </button>
            <span aria-label="Taille du texte" style={{ display: 'inline-flex', gap: '0.25rem' }}>
              {([1, 1.15, 1.3] as const).map((scale) => (
                <button
                  key={scale}
                  type="button"
                  className={`btn btn-sm ${fontScale === scale ? 'btn-active' : ''}`}
                  onClick={() => setFontScale(scale)}
                  aria-pressed={fontScale === scale}
                >
                  A{scale === 1 ? '' : scale === 1.15 ? '+' : '++'}
                </button>
              ))}
            </span>
            {speechSupported && (
              <button
                type="button"
                className={`btn btn-sm ${isSpeaking ? 'btn-active' : ''}`}
                onClick={handleReadPage}
              >
                {isSpeaking ? 'Arrêter l’audioguide' : 'Audioguide'}
              </button>
            )}
            <button
              type="button"
              className="btn btn-sm"
              onClick={toggleMuted}
              aria-pressed={muted}
            >
              {muted ? 'Sons : Muet' : 'Sons : Actifs'}
            </button>
          </div>
          <span className="ram-indicator" title="Application légère sous 300 Mo de RAM et sans cookie">
            RAM : {memory.label} • 0 cookie
          </span>
        </div>
      </div>

      {/* Fronton / Navigation principale */}
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-link" aria-label="Hall d'entrée du Musée des Souvenirs de 2046">
            <svg width="38" height="38" viewBox="0 0 64 64" aria-hidden="true">
              <rect width="64" height="64" fill="#FAF6EE" stroke="#9A6B27" strokeWidth="3" />
              <path d="M12 24L32 12L52 24H12Z" fill="#9A6B27" />
              <rect x="16" y="28" width="5" height="20" fill="#1F1B16" />
              <rect x="29.5" y="28" width="5" height="20" fill="#1F1B16" />
              <rect x="43" y="28" width="5" height="20" fill="#1F1B16" />
              <rect x="12" y="50" width="40" height="4" fill="#9A6B27" />
            </svg>
            <div>
              <span className="brand-title">Musée des Souvenirs 2046</span>
              <span className="brand-sub">Galerie Interactive • 2006 – 2046</span>
            </div>
          </Link>

          <nav className="main-nav" aria-label="Navigation du musée">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Hall d’Entrée
            </NavLink>
            <NavLink to="/salles" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Les Salles
            </NavLink>
            <NavLink to="/table-souvenirs" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Salon du Croupier
            </NavLink>
            <NavLink to="/galerie-sport" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Aile Sport
            </NavLink>
            <NavLink to="/stats" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Fréquentation
            </NavLink>
            <NavLink to="/legal" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              RGPD &amp; Légal
            </NavLink>
          </nav>

          <div
            className="token-pill"
            title={`${badges.length} badge(s) — Jetons gratuits sans argent réel`}
            aria-label={`Solde : ${tokens} Jetons de Mémoire`}
          >
            <span>● {tokens} jetons</span>
            <span style={{ opacity: 0.8 }}>• {badges.length} ★</span>
          </div>
        </div>
      </header>

      <main id="main-content" className="main-content container">
        {children}
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <strong>Le Musée des Souvenirs de 2046</strong> — 20e Nuit de l’Info (2026).
            <div style={{ color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Musée interactif frugal • 0 cookie • 0 police externe • 0 € d’argent réel.
            </div>
          </div>
          <nav className="footer-links" aria-label="Liens utiles">
            <Link to="/legal">Mentions légales</Link>
            <Link to="/legal#confidentialite">Confidentialité</Link>
            <Link to="/stats">Compteur public (/stats)</Link>
            <Link to="/archive-introuvable">Page 404 Tapis Vert</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
