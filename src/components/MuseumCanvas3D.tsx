import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAccessibility } from '../context/useAccessibility';
import { useMemoryTokens } from '../context/useMemoryTokens';
import { EXHIBITS, MUSEUM_HALLS } from '../data/museumData';
import { TELEPORT_POINTS, getZoneForZ } from '../engine/museum3d';
import type { HoverInfo, MuseumSceneController, ZoneInfo } from '../engine/museumScene';
import { playCasinoSound } from '../services/webAudio';
import type { Exhibit, HallId } from '../types/museum';
import { SchematicArt } from './SchematicArt';

interface MuseumCanvas3DProps {
  initialHall?: HallId | 'entrance';
}

/**
 * Visite 3D WebGL (Three.js) style Louvre : pyramide de verre, galeries voûtées, tableaux dorés.
 * Le moteur est chargé à la demande (import dynamique) pour garder la page d'accueil légère.
 */
export function MuseumCanvas3D({ initialHall = 'entrance' }: MuseumCanvas3DProps) {
  const navigate = useNavigate();
  const { readingMode, muted, speakText, speechSupported } = useAccessibility();
  const { tokens, restoredIds, restoreExhibit, addTokens } = useMemoryTokens();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controllerRef = useRef<MuseumSceneController | null>(null);

  const [startZ] = useState(() => TELEPORT_POINTS.find((t) => t.id === initialHall)?.z ?? -11);
  const [zone, setZone] = useState<ZoneInfo>(() => getZoneForZ(startZ));
  const [hovered, setHovered] = useState<HoverInfo | null>(null);
  const [selectedExhibit, setSelectedExhibit] = useState<Exhibit | null>(null);
  const [orbsCollected, setOrbsCollected] = useState(0);
  const [stampedIds, setStampedIds] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  // Callbacks toujours à jour, sans reconstruire la scène 3D
  const latest = useRef({
    mutedValue: muted,
    restored: restoredIds,
    reading: readingMode,
    addTokens,
    navigate,
  });
  useEffect(() => {
    latest.current = { mutedValue: muted, restored: restoredIds, reading: readingMode, addTokens, navigate };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    let cancelled = false;

    import('../engine/museumScene')
      .then(({ createMuseumScene }) => {
        if (cancelled) return;
        try {
          controllerRef.current = createMuseumScene({
            canvas,
            exhibits: EXHIBITS,
            restoredIds: latest.current.restored,
            startZ,
            reducedMotion: latest.current.reading === 'clean',
            callbacks: {
              onZoneChange: (z) => setZone(z),
              onHover: (info) =>
                setHovered((prev) =>
                  prev?.label === info?.label && prev?.sublabel === info?.sublabel ? prev : info
                ),
              onSelectExhibit: (ex) => {
                playCasinoSound('card', latest.current.mutedValue);
                setSelectedExhibit(ex);
                setToast(null);
              },
              onPortal: (route) => {
                playCasinoSound('win', latest.current.mutedValue);
                latest.current.navigate(route);
              },
              onOrbCollected: (total) => {
                latest.current.addTokens(5);
                setOrbsCollected(total);
                setToast('Orbe de Mémoire attrapé ! +5 Jetons de Mémoire');
              },
              onStep: () => playCasinoSound('chip', latest.current.mutedValue),
            },
          });
        } catch {
          window.setTimeout(() => setWebglFailed(true), 0);
        }
      })
      .catch(() => {
        window.setTimeout(() => setWebglFailed(true), 0);
      });

    return () => {
      cancelled = true;
      controllerRef.current?.dispose();
      controllerRef.current = null;
    };
  }, [startZ]);

  useEffect(() => {
    controllerRef.current?.setRestored(restoredIds);
  }, [restoredIds]);

  useEffect(() => {
    controllerRef.current?.setReducedMotion(readingMode === 'clean');
  }, [readingMode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setSelectedExhibit(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onFs = (): void => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const teleportTo = useCallback((z: number, label: string) => {
    controllerRef.current?.teleport(z);
    setZone(getZoneForZ(z));
    setSelectedExhibit(null);
    playCasinoSound('chip', latest.current.mutedValue);
    setToast(`Téléporté vers : ${label}`);
  }, []);

  const setHeldKey = (key: string, pressed: boolean): void => {
    controllerRef.current?.setKey(key, pressed);
  };

  const handleToggleFullscreen = async (): Promise<void> => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement && containerRef.current.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // plein écran refusé par le navigateur
    }
  };

  const handleRestoreSelected = (ex: Exhibit): void => {
    const ok = restoreExhibit(ex.id, ex.tokenCost);
    setToast(
      ok
        ? `Tableau « ${ex.title} » restauré dans la galerie !`
        : `Il vous faut ${ex.tokenCost} jetons (${tokens} disponibles). Attrapez des orbes dorés ou jouez au Salon du Croupier !`
    );
  };

  const handleStampSelected = (ex: Exhibit): void => {
    if (stampedIds.includes(ex.id)) return;
    setStampedIds((prev) => [...prev, ex.id]);
    addTokens(10);
    setToast(`Histoire « ${ex.title} » tamponnée dans votre carnet ! +10 Jetons.`);
  };

  const hallInfo = MUSEUM_HALLS.find((h) => h.id === zone.id) ?? null;

  return (
    <section aria-label="Visite 3D du Musée des Souvenirs de 2046">
      <div ref={containerRef} className="museum-stage-wrap" style={{ background: '#F7F1E3' }}>
        <div className="museum-stage-hud">
          <div>
            <span className="eyebrow" style={{ marginBottom: '0.1rem', color: zone.accent }}>
              MUSÉE 3D • ZQSD / FLÈCHES POUR MARCHER • GLISSER POUR REGARDER • MAJ POUR COURIR
            </span>
            <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.14rem' }}>{zone.label}</strong>
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span className="badge badge-gold">Orbes 3D : {orbsCollected} / 6</span>
            <span className="badge badge-emerald">
              Tableaux nets : {restoredIds.length} / {EXHIBITS.length}
            </span>
            <button type="button" className="btn btn-sm" onClick={() => void handleToggleFullscreen()}>
              {isFullscreen ? 'Quitter plein écran' : 'Plein écran ⛶'}
            </button>
          </div>
        </div>

        <div style={{ position: 'relative', width: '100%', height: isFullscreen ? '78vh' : '540px' }}>
          <canvas
            ref={canvasRef}
            aria-label="Vue 3D interactive à la première personne du Musée de 2046"
            style={{
              width: '100%',
              height: '100%',
              display: 'block',
              cursor: hovered ? 'pointer' : 'grab',
              touchAction: 'none',
              background: 'linear-gradient(#9CC7E6, #F7EFDD)',
            }}
          />

          {webglFailed && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1.5rem',
                background: 'rgba(255, 253, 248, 0.96)',
                textAlign: 'center',
              }}
            >
              <div>
                <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem' }}>
                  La 3D n’a pas pu démarrer sur cet appareil (WebGL indisponible).
                </strong>
                <p style={{ margin: '0.6rem 0 0' }}>
                  Le musée reste visitable en mode liste sur la page <Link to="/salles">Salles</Link>,
                  au Salon du Croupier et dans l’Aile Sport.
                </p>
              </div>
            </div>
          )}

          {/* Réticule central */}
          {!webglFailed && (
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: 10,
                height: 10,
                marginLeft: -5,
                marginTop: -5,
                borderRadius: '50%',
                border: '2px solid rgba(140, 94, 26, 0.7)',
                pointerEvents: 'none',
              }}
            />
          )}

          {hovered && !selectedExhibit && !webglFailed && (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                bottom: '16px',
                transform: 'translateX(-50%)',
                background: 'rgba(255, 253, 248, 0.96)',
                border: '2px solid #9A6B27',
                borderRadius: '6px',
                padding: '0.55rem 1rem',
                boxShadow: '0 8px 24px rgba(54,39,18,0.2)',
                pointerEvents: 'none',
                textAlign: 'center',
                maxWidth: '90%',
              }}
            >
              <strong style={{ fontFamily: 'var(--font-serif)', color: '#1F1B16', display: 'block' }}>
                {hovered.label}
              </strong>
              <span style={{ fontSize: '0.82rem', color: '#8C5E1A', fontWeight: 600 }}>
                {hovered.sublabel} • touche E
              </span>
            </div>
          )}

          {selectedExhibit && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="canvas-story-title"
              style={{
                position: 'absolute',
                inset: '14px',
                overflowY: 'auto',
                background: 'rgba(255, 253, 248, 0.98)',
                border: '3px solid #9A6B27',
                borderRadius: '6px',
                padding: '1.35rem',
                boxShadow: '0 16px 40px rgba(31, 27, 22, 0.35)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span className="eyebrow">
                  HISTOIRE DE L’ŒUVRE • ANNÉE {selectedExhibit.year} • {selectedExhibit.category}
                </span>
                <button type="button" className="btn btn-sm" onClick={() => setSelectedExhibit(null)}>
                  Revenir dans la galerie 3D ✕
                </button>
              </div>

              <h2 id="canvas-story-title" style={{ fontSize: '1.5rem' }}>
                {selectedExhibit.title}
              </h2>
              <p style={{ fontStyle: 'italic', color: 'var(--text-muted)', marginBottom: '0.9rem' }}>
                {selectedExhibit.subtitle} — {selectedExhibit.origin}
              </p>

              {restoredIds.includes(selectedExhibit.id) ? (
                <div className="grid-2" style={{ alignItems: 'start' }}>
                  <div>
                    <SchematicArt type={selectedExhibit.schematicType} label={selectedExhibit.title} />
                    <div
                      style={{
                        padding: '0.8rem',
                        background: 'var(--accent-gold-dim)',
                        border: '1px solid var(--accent-gold-bright)',
                        borderRadius: '4px',
                        fontSize: '0.88rem',
                      }}
                    >
                      <strong style={{ color: 'var(--accent-gold)', display: 'block' }}>
                        L’anecdote du conservateur :
                      </strong>
                      {selectedExhibit.anecdote}
                    </div>
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.12rem' }}>La Grande Histoire</h3>
                    <p style={{ color: 'var(--text-primary)' }}>{selectedExhibit.story}</p>
                    <p style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>
                      Impact : {selectedExhibit.impact}
                    </p>
                    <div className="hero-actions">
                      <button
                        type="button"
                        className="btn btn-emerald btn-sm"
                        disabled={stampedIds.includes(selectedExhibit.id)}
                        onClick={() => handleStampSelected(selectedExhibit)}
                      >
                        {stampedIds.includes(selectedExhibit.id)
                          ? 'Histoire tamponnée ✓'
                          : 'Tamponner mon carnet (+10 jetons)'}
                      </button>
                      {speechSupported && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            speakText(`${selectedExhibit.year}, ${selectedExhibit.title}. ${selectedExhibit.story}`)
                          }
                        >
                          Écouter l’audioguide
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid-2" style={{ alignItems: 'center' }}>
                  <div className="memory-faded" aria-hidden="true">
                    <SchematicArt type={selectedExhibit.schematicType} label={selectedExhibit.title} />
                  </div>
                  <div>
                    <p style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>
                      Ce tableau de {selectedExhibit.year} est encore voilé dans votre mémoire…
                    </p>
                    <p>
                      <em>Indice :</em> {selectedExhibit.fadingClue}
                    </p>
                    <button type="button" className="btn btn-primary" onClick={() => handleRestoreSelected(selectedExhibit)}>
                      Restaurer ce tableau ({selectedExhibit.tokenCost} jetons)
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="museum-walk-bar">
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', alignItems: 'center' }}>
            {(
              [
                ['arrowleft', '↺ Gauche', false],
                ['arrowup', '↑ Avancer', true],
                ['arrowdown', '↓ Reculer', false],
                ['arrowright', '↻ Droite', false],
              ] as const
            ).map(([key, label, primary]) => (
              <button
                key={key}
                type="button"
                className={`btn btn-sm ${primary ? 'btn-primary' : ''}`}
                onPointerDown={() => setHeldKey(key, true)}
                onPointerUp={() => setHeldKey(key, false)}
                onPointerLeave={() => setHeldKey(key, false)}
              >
                {label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>Téléportation :</span>
            {TELEPORT_POINTS.map((tp) => (
              <button
                key={tp.id}
                type="button"
                className={`btn btn-sm ${zone.id === tp.id ? 'btn-active' : ''}`}
                onClick={() => teleportTo(tp.z, tp.label)}
              >
                {tp.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="curator-scroll" role="region" aria-label="Récit du conservateur">
        <span className="eyebrow" style={{ color: zone.accent }}>
          RÉCIT DU CONSERVATEUR • {zone.label}
        </span>
        <p style={{ margin: 0, color: 'var(--text-primary)' }}>
          {hallInfo
            ? hallInfo.curatorIntro
            : 'Vous voici dans le Hall Napoléon, sous la pyramide de verre. Les deux portes dorées mènent au Salon du Croupier (à gauche) et à l’Aile Sport (à droite). Au fond, la grande arche ouvre sur les 4 galeries de 2006 à 2046 : avancez avec Z / ↑, attrapez les orbes dorés (+5 jetons) et cliquez sur les tableaux.'}
        </p>
      </div>

      {toast && (
        <div
          role="status"
          className="card"
          style={{
            marginBottom: '1.25rem',
            background: 'var(--accent-gold-dim)',
            borderColor: 'var(--accent-gold-bright)',
            padding: '0.75rem 1rem',
          }}
        >
          {toast}
        </div>
      )}
    </section>
  );
}
export default MuseumCanvas3D;
