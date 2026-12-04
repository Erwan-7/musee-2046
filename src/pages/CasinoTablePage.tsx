import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShareBar } from '../components/ShareBar';
import { useAccessibility } from '../context/useAccessibility';
import { useMemoryTokens } from '../context/useMemoryTokens';
import { BLUFF_CARDS, ROULETTE_SLICES } from '../data/casinoData';
import { getCasinoCroupierHint, getRouletteRecommendation } from '../services/aiService';
import type { AiAdviceResult } from '../services/aiService';
import { playCasinoSound } from '../services/webAudio';

const STAKE_OPTIONS = [10, 20, 35] as const;

/**
 * Salon du Croupier — Défi CGI « All in sur l'expérience utilisateur » (Casino + IA, 0 € réel)
 */
export function CasinoTablePage() {
  const { tokens, streak, bluffWins, badges, recordBluffResult, triggerJackpot, jackpotUnlocked } =
    useMemoryTokens();
  const { muted } = useAccessibility();

  const [cardIndex, setCardIndex] = useState(0);
  const [stake, setStake] = useState<number>(20);
  const [croupierHint, setCroupierHint] = useState<AiAdviceResult | null>(null);
  const [loadingHint, setLoadingHint] = useState(false);
  const [roundOutcome, setRoundOutcome] = useState<{
    won: boolean;
    delta: number;
    explanation: string;
  } | null>(null);

  const [mood, setMood] = useState<'curieux' | 'ingenieur' | 'joueur'>('curieux');
  const [wheelAngle, setWheelAngle] = useState(0);
  const [selectedSliceIndex, setSelectedSliceIndex] = useState<number | null>(null);
  const [rouletteAdvice, setRouletteAdvice] = useState<AiAdviceResult | null>(null);

  const currentCard = BLUFF_CARDS[cardIndex % BLUFF_CARDS.length];
  const selectedSlice =
    selectedSliceIndex !== null ? ROULETTE_SLICES[selectedSliceIndex] : null;

  const handleAskCroupier = async () => {
    setLoadingHint(true);
    playCasinoSound('card', muted);
    const hint = await getCasinoCroupierHint(currentCard);
    setCroupierHint(hint);
    setLoadingHint(false);
  };

  const handleGuess = (guessedAuthentic: boolean) => {
    if (roundOutcome) return;
    const won = guessedAuthentic === currentCard.isAuthentic;
    const effectiveStake = Math.min(stake, tokens);
    const delta = recordBluffResult(won, effectiveStake);
    setRoundOutcome({
      won,
      delta,
      explanation: currentCard.revealExplanation,
    });
  };

  const handleNextCard = () => {
    playCasinoSound('card', muted);
    setCardIndex((prev) => (prev + 1) % BLUFF_CARDS.length);
    setCroupierHint(null);
    setRoundOutcome(null);
  };

  const handleSpinRoulette = async () => {
    playCasinoSound('spin', muted);
    const nextIdx = Math.floor(Math.random() * ROULETTE_SLICES.length);
    const sliceDeg = 360 / ROULETTE_SLICES.length;
    setWheelAngle((prev) => prev + 720 + nextIdx * sliceDeg);
    setSelectedSliceIndex(nextIdx);
    const slice = ROULETTE_SLICES[nextIdx];
    const advice = await getRouletteRecommendation(mood, slice.label);
    setRouletteAdvice(advice);
  };

  return (
    <section aria-labelledby="casino-title">
      {/* Bannière Salon Antique sur tapis vert */}
      <div className="casino-felt" style={{ marginBottom: '1.75rem' }}>
        <span className="eyebrow" style={{ color: '#F3D289' }}>
          SALON DU CROUPIER • JEU DE MÉMOIRE &amp; IA (0 € D’ARGENT RÉEL)
        </span>
        <h1 id="casino-title">Vrai Souvenir de 2046 ou Bluff de l’IA ?</h1>
        <p style={{ maxWidth: '66ch' }}>
          <strong>Règle simple en 2 gestes :</strong> choisissez une mise en jetons gratuits,
          lisez l’archive ci-dessous, puis devinez si c’est une <em>vraie avancée</em> ou une{' '}
          <em>invention délirante de l’IA</em>. Vos gains servent à restaurer les salles du musée !
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', marginTop: '0.85rem', alignItems: 'center' }}>
          <span className="badge badge-gold">● {tokens} Jetons de Mémoire</span>
          <span className="badge badge-emerald">
            Série : {streak} {streak >= 3 ? '(Gains x2 !)' : ''}
          </span>
          <span className="badge">Manches gagnées : {bluffWins}</span>
          <button
            type="button"
            className="btn btn-sm"
            onClick={triggerJackpot}
            title="Easter Egg Casino 777 (ou tapez 777 au clavier)"
          >
            {jackpotUnlocked ? 'Jackpot 777 actif ★' : 'Clin d’œil 777'}
          </button>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.75rem' }}>
        {/* JEU 1 : CARTE ARCHIVE OU BLUFF IA */}
        <article className="card card-accent-emerald" aria-labelledby="bluff-heading">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span className="eyebrow" style={{ color: 'var(--accent-emerald)' }}>
              CARTE {(cardIndex % BLUFF_CARDS.length) + 1} / {BLUFF_CARDS.length} • ANNÉE {currentCard.year}
            </span>
            <span className="badge badge-gold">Fiabilité estimée : {currentCard.confidenceBase}%</span>
          </div>
          <h2 id="bluff-heading">{currentCard.title}</h2>

          {/* Carte parchemin encadrée */}
          <blockquote
            style={{
              margin: '0.85rem 0 1.1rem',
              padding: '1.1rem',
              background: '#FAF5E8',
              border: '1.5px solid var(--accent-gold-bright)',
              borderLeft: '5px solid var(--accent-emerald)',
              borderRadius: '4px',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-serif)',
              fontSize: '1.08rem',
            }}
          >
            « {currentCard.claim} »
          </blockquote>

          {/* Étape 1 : Jetons cliquables */}
          <div style={{ marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
              1. Touchez un jeton pour choisir votre mise :
            </span>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {STAKE_OPTIONS.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  disabled={Boolean(roundOutcome)}
                  className={`poker-chip ${stake === amount ? 'active' : ''}`}
                  onClick={() => {
                    setStake(amount);
                    playCasinoSound('chip', muted);
                  }}
                >
                  Miser {amount} jetons
                </button>
              ))}
            </div>
          </div>

          {/* Indice Croupier IA */}
          <div style={{ marginBottom: '1rem' }}>
            <button
              type="button"
              className="btn btn-sm"
              disabled={loadingHint}
              onClick={() => void handleAskCroupier()}
            >
              {loadingHint ? 'Le Croupier IA réfléchit…' : 'Demander l’avis du Croupier IA'}
            </button>
            {croupierHint && (
              <div
                role="status"
                style={{
                  marginTop: '0.65rem',
                  padding: '0.75rem',
                  background: 'var(--accent-cobalt-dim)',
                  border: '1px solid var(--accent-cobalt)',
                  borderRadius: '4px',
                  fontSize: '0.88rem',
                }}
              >
                <strong style={{ color: 'var(--accent-cobalt)' }}>
                  Croupier IA ({croupierHint.provider === 'api' ? 'LLM Serveur' : 'Moteur Local'}) :
                </strong>{' '}
                {croupierHint.text}
              </div>
            )}
          </div>

          {/* Étape 2 : Verdict */}
          {!roundOutcome ? (
            <div>
              <span style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                2. Votre verdict :
              </span>
              <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-emerald"
                  style={{ flex: 1 }}
                  onClick={() => handleGuess(true)}
                >
                  Archive Authentique ♠
                </button>
                <button
                  type="button"
                  className="btn btn-ruby"
                  style={{ flex: 1 }}
                  onClick={() => handleGuess(false)}
                >
                  Bluff / Hallucination IA ♦
                </button>
              </div>
            </div>
          ) : (
            <div
              role="status"
              style={{
                padding: '0.95rem',
                borderRadius: '4px',
                background: roundOutcome.won ? 'var(--accent-emerald-dim)' : 'var(--accent-ruby-dim)',
                border: `1.5px solid ${roundOutcome.won ? 'var(--accent-emerald)' : 'var(--accent-ruby)'}`,
              }}
            >
              <strong style={{ display: 'block', marginBottom: '0.35rem', color: 'var(--text-primary)' }}>
                {roundOutcome.won
                  ? `Gagné ! +${roundOutcome.delta} Jetons de Mémoire`
                  : `Piégé par le bluff ! ${roundOutcome.delta} Jetons (minimum 10 conservés)`}
              </strong>
              <p style={{ margin: '0 0 0.85rem', color: 'var(--text-primary)', fontSize: '0.92rem' }}>
                {roundOutcome.explanation}
              </p>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleNextCard}>
                  Tirer la carte suivante →
                </button>
                <Link to={`/salles?salle=${currentCard.linkedHallId}`} className="btn btn-sm">
                  Visiter la salle liée
                </Link>
              </div>
            </div>
          )}
        </article>

        {/* JEU 2 : ROULETTE TEMPORELLE IA */}
        <article className="card card-accent-gold" aria-labelledby="roulette-heading">
          <span className="eyebrow">ROULETTE TEMPORELLE • GUIDÉE PAR IA</span>
          <h2 id="roulette-heading">Vous ne savez pas par quelle salle commencer ?</h2>
          <p style={{ fontSize: '0.92rem' }}>
            Choisissez votre humeur, faites tourner la roue et laissez l’IA vous préparer une étape
            sur mesure dans le musée.
          </p>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
            {(['curieux', 'ingenieur', 'joueur'] as const).map((m) => (
              <button
                key={m}
                type="button"
                className={`btn btn-sm ${mood === m ? 'btn-active' : ''}`}
                aria-pressed={mood === m}
                onClick={() => setMood(m)}
              >
                Profil : {m === 'curieux' ? 'Curieux' : m === 'ingenieur' ? 'Ingénieur' : 'Joueur'}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '0.4rem 0 1rem' }}>
            {/* Pointeur triangulaire fixe */}
            <div style={{ color: 'var(--accent-ruby)', fontWeight: 700, fontSize: '1.1rem', lineHeight: 1 }} aria-hidden="true">
              ▼
            </div>
            <svg
              viewBox="0 0 200 200"
              width="180"
              height="180"
              role="img"
              aria-label="Roulette temporelle du Musée 2046"
              style={{
                transform: `rotate(${wheelAngle}deg)`,
                transition: 'transform 700ms cubic-bezier(0.2, 0.85, 0.25, 1)',
              }}
            >
              <circle cx="100" cy="100" r="92" fill="#FAF5E8" stroke="#9A6B27" strokeWidth="5" />
              {ROULETTE_SLICES.map((slice, idx) => {
                const startAngle = (idx * 60 - 90) * (Math.PI / 180);
                const endAngle = ((idx + 1) * 60 - 90) * (Math.PI / 180);
                const x1 = 100 + 87 * Math.cos(startAngle);
                const y1 = 100 + 87 * Math.sin(startAngle);
                const x2 = 100 + 87 * Math.cos(endAngle);
                const y2 = 100 + 87 * Math.sin(endAngle);
                return (
                  <path
                    key={slice.id}
                    d={`M 100 100 L ${x1} ${y1} A 87 87 0 0 1 ${x2} ${y2} Z`}
                    fill={slice.color}
                    fillOpacity="0.22"
                    stroke="#9A6B27"
                    strokeWidth="1.5"
                  />
                );
              })}
              <circle cx="100" cy="100" r="24" fill="#FFFFFF" stroke="#9A6B27" strokeWidth="3" />
              <text
                x="100"
                y="105"
                textAnchor="middle"
                fill="#8C5E1A"
                fontFamily="Georgia, serif"
                fontSize="13"
                fontWeight="700"
              >
                2046
              </text>
            </svg>

            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: '0.85rem' }}
              onClick={() => void handleSpinRoulette()}
            >
              Lancer la Roulette Temporelle (Coup de dé)
            </button>
          </div>

          {selectedSlice && (
            <div
              role="status"
              style={{
                padding: '0.9rem',
                background: 'var(--bg-elevated)',
                border: '1.5px solid var(--accent-gold-bright)',
                borderRadius: '4px',
              }}
            >
              <span className="badge badge-gold" style={{ marginBottom: '0.4rem' }}>
                Destination tirée : {selectedSlice.label}
              </span>
              <p style={{ margin: '0.35rem 0 0.5rem', color: 'var(--text-primary)', fontSize: '0.92rem' }}>
                {selectedSlice.pitch}
              </p>
              {rouletteAdvice && (
                <p style={{ margin: '0 0 0.75rem', fontSize: '0.86rem', color: 'var(--accent-cobalt)' }}>
                  <strong>Conseil IA :</strong> {rouletteAdvice.text}
                </p>
              )}
              <Link to={selectedSlice.route} className="btn btn-emerald btn-sm">
                Entrer dans cette salle →
              </Link>
            </div>
          )}
        </article>
      </div>

      {/* Badges Croupier */}
      <article className="card">
        <span className="eyebrow">VOS BADGES DE VISITEUR &amp; CROUPIER</span>
        <h3>Collection débloquée ({badges.length})</h3>
        <div className="grid-4" style={{ marginTop: '0.75rem' }}>
          {badges.map((badge) => (
            <div
              key={badge.id}
              style={{
                padding: '0.75rem',
                background: 'var(--accent-gold-dim)',
                border: '1px solid var(--accent-gold-bright)',
                borderRadius: '4px',
              }}
            >
              <strong style={{ color: 'var(--accent-gold)', display: 'block' }}>★ {badge.label}</strong>
              <span style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                {badge.description}
              </span>
            </div>
          ))}
        </div>
      </article>

      <ShareBar title="Jouez au Salon du Croupier — Musée 2046" path="/table-souvenirs" />
    </section>
  );
}
export default CasinoTablePage;
