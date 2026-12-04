import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MuseumCanvas3D } from '../components/MuseumCanvas3D';
import { SchematicArt } from '../components/SchematicArt';
import { ShareBar } from '../components/ShareBar';
import { useAccessibility } from '../context/useAccessibility';
import { useMemoryTokens } from '../context/useMemoryTokens';
import { EXHIBITS, MUSEUM_HALLS } from '../data/museumData';
import { playCasinoSound } from '../services/webAudio';
import type { HallId } from '../types/museum';

export function HallsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialHall = (searchParams.get('salle') as HallId | 'all' | null) ?? 'all';
  const [selectedHall, setSelectedHall] = useState<HallId | 'all'>(
    MUSEUM_HALLS.some((h) => h.id === initialHall) ? initialHall : 'all'
  );
  const [query, setQuery] = useState('');
  const [guidedIndex, setGuidedIndex] = useState<number | null>(null);
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [stampedIds, setStampedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const { tokens, restoredIds, restoreExhibit, addTokens } = useMemoryTokens();
  const { speakText, speechSupported, muted } = useAccessibility();

  const handleHallSelect = (hall: HallId | 'all') => {
    setSelectedHall(hall);
    setGuidedIndex(null);
    playCasinoSound('chip', muted);
    if (hall === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ salle: hall });
    }
  };

  const filteredExhibits = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXHIBITS.filter((ex) => {
      if (selectedHall !== 'all' && ex.hallId !== selectedHall) return false;
      if (!q) return true;
      return (
        ex.title.toLowerCase().includes(q) ||
        ex.category.toLowerCase().includes(q) ||
        ex.summary.toLowerCase().includes(q) ||
        String(ex.year).includes(q)
      );
    });
  }, [query, selectedHall]);

  const guidedExhibit = guidedIndex !== null ? EXHIBITS[guidedIndex] : null;
  const inspectedExhibit = inspectedId ? EXHIBITS.find((e) => e.id === inspectedId) ?? null : null;

  const handleRestore = (exhibitId: string, cost: number, title: string) => {
    const ok = restoreExhibit(exhibitId, cost);
    if (ok) {
      setFeedback(`Archive « ${title} » restaurée durablement dans votre mémoire !`);
    } else {
      setFeedback(
        `Pas assez de Jetons de Mémoire (${tokens} disponibles, ${cost} requis). Gagnez-en au Salon du Croupier !`
      );
    }
  };

  const handleStampPassport = (exhibitId: string, title: string) => {
    if (stampedIds.includes(exhibitId)) return;
    setStampedIds((prev) => [...prev, exhibitId]);
    addTokens(10);
    setFeedback(`Passeport tamponné pour « ${title} » ! +10 Jetons de Mémoire offerts.`);
  };

  const openInspection = (exhibitId: string) => {
    setInspectedId(exhibitId);
    setGuidedIndex(null);
    playCasinoSound('card', muted);
  };

  return (
    <section aria-labelledby="halls-title">
      <div className="hero-panel">
        <span className="eyebrow">PARCOURS PERMANENT • 2006 – 2046</span>
        <h1 id="halls-title">Les Salles des Réussites Humaines</h1>
        <p style={{ maxWidth: '68ch' }}>
          Cliquez sur une année dans la <strong>frise chronologique</strong> ou touchez une œuvre
          pour ouvrir son cartel interactif. Restaurez les archives floutées avec vos jetons et
          tamponnez votre passeport pour gagner <strong>+10 jetons</strong> par découverte.
        </p>

        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setInspectedId(null);
              setGuidedIndex(guidedIndex === null ? 0 : null);
            }}
          >
            {guidedIndex === null ? 'Lancer la visite guidée (12 étapes)' : 'Quitter la visite guidée'}
          </button>
          <Link to="/table-souvenirs" className="btn btn-emerald">
            Gagner des jetons au Salon du Croupier
          </Link>
        </div>
      </div>

      {/* Visite 3D temps réel directement dans la salle choisie */}
      <MuseumCanvas3D
        key={selectedHall}
        initialHall={selectedHall === 'all' ? 'communs' : selectedHall}
      />

      {/* Frise chronologique interactive 2006 -> 2046 */}
      <div className="timeline-rail" role="navigation" aria-label="Frise chronologique interactive 2006 à 2046">
        <span style={{ alignSelf: 'center', fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-muted)', paddingRight: '0.35rem' }}>
          FRISE :
        </span>
        {EXHIBITS.map((ex) => {
          const isRestored = restoredIds.includes(ex.id);
          const isSelected = inspectedId === ex.id;
          return (
            <button
              key={ex.id}
              type="button"
              className={`timeline-stop ${isSelected ? 'selected' : isRestored ? 'restored' : ''}`}
              onClick={() => openInspection(ex.id)}
              title={`${ex.year} — ${ex.title}`}
            >
              {ex.year} {isRestored ? '✓' : '◌'}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          role="status"
          className="card"
          style={{
            marginBottom: '1.25rem',
            borderColor: 'var(--accent-gold-bright)',
            background: 'var(--accent-gold-dim)',
          }}
        >
          {feedback}
        </div>
      )}

      {/* Cartel d'Inspection Interactif (quand on clique une œuvre ou une année) */}
      {inspectedExhibit && (
        <article className="inspection-panel" aria-labelledby="inspect-heading">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span className="eyebrow">
              CARTEL D’INSPECTION • ANNÉE {inspectedExhibit.year} • {inspectedExhibit.category}
            </span>
            <button type="button" className="btn btn-sm" onClick={() => setInspectedId(null)}>
              Fermer le cartel ✕
            </button>
          </div>
          <h2 id="inspect-heading">{inspectedExhibit.title}</h2>
          <p style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>
            {inspectedExhibit.subtitle} — {inspectedExhibit.origin}
          </p>
          <div className="grid-2" style={{ alignItems: 'center' }}>
            <div>
              <SchematicArt type={inspectedExhibit.schematicType} label={inspectedExhibit.title} />
            </div>
            <div>
              {restoredIds.includes(inspectedExhibit.id) ? (
                <>
                  <p style={{ color: 'var(--text-primary)' }}>{inspectedExhibit.story}</p>
                  <p
                    style={{
                      padding: '0.65rem 0.85rem',
                      background: 'var(--accent-gold-dim)',
                      border: '1px solid var(--accent-gold-bright)',
                      borderRadius: '4px',
                      fontSize: '0.88rem',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <strong>Anecdote :</strong> {inspectedExhibit.anecdote}
                  </p>
                  <p style={{ color: 'var(--accent-emerald)', fontWeight: 600 }}>
                    Impact humain : {inspectedExhibit.impact}
                  </p>
                  <div className="hero-actions">
                    <button
                      type="button"
                      className="btn btn-emerald btn-sm"
                      disabled={stampedIds.includes(inspectedExhibit.id)}
                      onClick={() => handleStampPassport(inspectedExhibit.id, inspectedExhibit.title)}
                    >
                      {stampedIds.includes(inspectedExhibit.id)
                        ? 'Œuvre tamponnée ✓'
                        : 'Tamponner mon passeport (+10 jetons)'}
                    </button>
                    {speechSupported && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() =>
                          speakText(
                            `${inspectedExhibit.year}, ${inspectedExhibit.title}. ${inspectedExhibit.summary}`
                          )
                        }
                      >
                        Écouter l’audioguide
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <p className="memory-faded" aria-hidden="true">
                    {inspectedExhibit.summary}
                  </p>
                  <p style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>
                    Indice : {inspectedExhibit.fadingClue}
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() =>
                      handleRestore(inspectedExhibit.id, inspectedExhibit.tokenCost, inspectedExhibit.title)
                    }
                  >
                    Restaurer cette archive ({inspectedExhibit.tokenCost} jetons)
                  </button>
                </>
              )}
            </div>
          </div>
        </article>
      )}

      {/* Mode Visite Guidée pas à pas */}
      {guidedExhibit && (
        <article className="inspection-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span className="eyebrow">
              VISITE GUIDÉE • ÉTAPE {(guidedIndex ?? 0) + 1} / {EXHIBITS.length} • ANNÉE {guidedExhibit.year}
            </span>
            <span className={`badge ${guidedExhibit.status === 'real' ? 'badge-emerald' : 'badge-cobalt'}`}>
              {guidedExhibit.status === 'real' ? 'Réussite historique' : 'Souvenir de 2046'}
            </span>
          </div>
          <h2>{guidedExhibit.title}</h2>
          <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{guidedExhibit.subtitle}</p>
          <SchematicArt type={guidedExhibit.schematicType} label={guidedExhibit.title} />
          <p>{guidedExhibit.summary}</p>
          <p style={{ fontSize: '0.92rem' }}>
            <strong>Impact humain :</strong> {guidedExhibit.impact}
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn"
              disabled={(guidedIndex ?? 0) <= 0}
              onClick={() => setGuidedIndex((i) => Math.max(0, (i ?? 0) - 1))}
            >
              ← Archive précédente
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={(guidedIndex ?? 0) >= EXHIBITS.length - 1}
              onClick={() => setGuidedIndex((i) => Math.min(EXHIBITS.length - 1, (i ?? 0) + 1))}
            >
              Archive suivante →
            </button>
            {speechSupported && (
              <button
                type="button"
                className="btn"
                onClick={() =>
                  speakText(
                    `${guidedExhibit.year}, ${guidedExhibit.title}. ${guidedExhibit.summary} Impact : ${guidedExhibit.impact}`
                  )
                }
              >
                Écouter le guide audio
              </button>
            )}
          </div>
        </article>
      )}

      {/* Filtres par Salle & Recherche */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '1.25rem',
        }}
      >
        <div role="tablist" aria-label="Filtrer par salle chronologique" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          <button
            type="button"
            role="tab"
            aria-selected={selectedHall === 'all'}
            className={`btn btn-sm ${selectedHall === 'all' ? 'btn-active' : ''}`}
            onClick={() => handleHallSelect('all')}
          >
            Toutes les salles ({EXHIBITS.length})
          </button>
          {MUSEUM_HALLS.map((hall) => (
            <button
              key={hall.id}
              type="button"
              role="tab"
              aria-selected={selectedHall === hall.id}
              className={`btn btn-sm ${selectedHall === hall.id ? 'btn-active' : ''}`}
              onClick={() => handleHallSelect(hall.id)}
            >
              {hall.roman} ({hall.period})
            </button>
          ))}
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>Rechercher :</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="2046, ARNm, solaire…"
            style={{
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1.5px solid var(--border-strong)',
              padding: '0.4rem 0.65rem',
              borderRadius: '4px',
            }}
          />
        </label>
      </div>

      {/* Galerie d'œuvres interactives */}
      {filteredExhibits.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0 }}>Aucune archive ne correspond à « {query} ».</p>
        </div>
      ) : (
        <div className="grid-3">
          {filteredExhibits.map((exhibit) => {
            const hall = MUSEUM_HALLS.find((h) => h.id === exhibit.hallId);
            const isRestored = restoredIds.includes(exhibit.id);
            return (
              <article
                key={exhibit.id}
                className="card card-interactive"
                style={{
                  borderTop: `4px solid ${hall?.accent ?? 'var(--accent-gold)'}`,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.45rem' }}>
                  <span className="badge badge-gold">{exhibit.year}</span>
                  <span className={`badge ${exhibit.status === 'real' ? 'badge-emerald' : 'badge-cobalt'}`}>
                    {exhibit.status === 'real' ? 'Réel' : 'Vision 2046'}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.14rem' }}>{exhibit.title}</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
                  {exhibit.category} • {exhibit.origin}
                </p>

                <SchematicArt
                  type={exhibit.schematicType}
                  accent={hall?.accent}
                  label={exhibit.title}
                />

                {isRestored ? (
                  <>
                    <p style={{ fontSize: '0.92rem' }}>{exhibit.summary}</p>
                    <p style={{ fontSize: '0.86rem', color: 'var(--accent-emerald)', fontWeight: 600, marginTop: 'auto' }}>
                      Impact : {exhibit.impact}
                    </p>
                    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.6rem' }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => openInspection(exhibit.id)}
                      >
                        Ouvrir le cartel
                      </button>
                      {speechSupported && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => speakText(`${exhibit.year}, ${exhibit.title}. ${exhibit.summary}`)}
                        >
                          Écouter
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <div style={{ marginTop: 'auto' }}>
                    <p className="memory-faded" aria-hidden="true" style={{ fontSize: '0.9rem' }}>
                      {exhibit.summary}
                    </p>
                    <p style={{ fontSize: '0.84rem', color: 'var(--accent-gold)' }}>
                      <em>Souvenir flouté :</em> {exhibit.fadingClue}
                    </p>
                    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => handleRestore(exhibit.id, exhibit.tokenCost, exhibit.title)}
                      >
                        Restaurer l’archive ({exhibit.tokenCost} jetons)
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => openInspection(exhibit.id)}
                      >
                        Inspecter
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <ShareBar title="Les Salles 2006–2046 du Musée des Souvenirs" path="/salles" />
    </section>
  );
}
export default HallsPage;
