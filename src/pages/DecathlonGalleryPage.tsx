import { useEffect, useMemo, useState } from 'react';
import { ShareBar } from '../components/ShareBar';
import { useAccessibility } from '../context/useAccessibility';
import { DECATHLON_PRODUCTS, recommendBikeSize } from '../data/decathlonProducts';
import { getDecathlonAiSynthesis, sortReviewsByExpertise } from '../services/aiService';
import type { AiAdviceResult } from '../services/aiService';
import { playCasinoSound } from '../services/webAudio';
import type { BikeGeometryRow, UserExpertise } from '../types/museum';

const BIKE_HOTSPOTS = [
  { index: 0, cx: 155, cy: 130, short: '1', label: 'Transmission 1x12' },
  { index: 1, cx: 280, cy: 130, short: '2', label: 'Freins disques' },
  { index: 2, cx: 80, cy: 130, short: '3', label: 'Pneus 45 mm' },
  { index: 3, cx: 185, cy: 58, short: '4', label: 'Points d’ancrage' },
];

function InteractiveBikeSvg({
  row,
  activeHotspot,
  onSelectHotspot,
}: {
  row: BikeGeometryRow;
  activeHotspot: number;
  onSelectHotspot: (idx: number) => void;
}) {
  return (
    <svg
      viewBox="0 0 360 198"
      width="100%"
      height="198"
      role="img"
      aria-label={`Plan interactif du vélo Gravel taille ${row.size} : Reach ${row.reachMm} mm, Stack ${row.stackMm} mm, Empattement ${row.wheelbaseMm} mm`}
      style={{
        display: 'block',
        background: '#FAF5E8',
        border: '1.5px solid var(--border-strong)',
        borderRadius: '4px',
        marginBottom: '0.75rem',
      }}
    >
      {/* Sol gravier stylisé */}
      <line x1="20" y1="173" x2="340" y2="173" stroke="#D5C4A6" strokeWidth="2" />
      {/* Roues */}
      <circle cx="80" cy="130" r="42" fill="#FFFFFF" stroke="#6E6356" strokeWidth="3.5" />
      <circle cx="280" cy="130" r="42" fill="#FFFFFF" stroke="#6E6356" strokeWidth="3.5" />
      {/* Cadre aluminium & fourche carbone */}
      <g stroke="#1D558C" strokeWidth="3.5" fill="none" strokeLinejoin="round">
        <line x1="80" y1="130" x2="155" y2="130" />
        <line x1="80" y1="130" x2="132" y2="62" />
        <line x1="155" y1="130" x2="132" y2="62" />
        <line x1="132" y1="62" x2="235" y2="54" />
        <line x1="155" y1="130" x2="235" y2="54" />
        <line x1="235" y1="54" x2="280" y2="130" stroke="#8C5E1A" />
      </g>

      {/* Cotes dynamiques */}
      <g fontFamily="Consolas, monospace" fontSize="10.5" fontWeight="700">
        <text x="142" y="36" fill="#1D558C">
          Top Tube : {row.topTubeMm} mm
        </text>
        <text x="166" y="103" fill="#1C6B53">
          Reach {row.reachMm} / Stack {row.stackMm}
        </text>
        <text x="108" y="191" fill="#8C5E1A">
          Empattement : {row.wheelbaseMm} mm (Taille {row.size})
        </text>
      </g>

      {/* Points interactifs cliquables sur le vélo */}
      {BIKE_HOTSPOTS.map((spot) => {
        const selected = activeHotspot === spot.index;
        return (
          <g
            key={spot.short}
            role="button"
            tabIndex={0}
            aria-label={`Inspecter ${spot.label}`}
            style={{ cursor: 'pointer' }}
            onClick={() => onSelectHotspot(spot.index)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectHotspot(spot.index);
              }
            }}
          >
            <circle
              cx={spot.cx}
              cy={spot.cy}
              r={selected ? 13 : 10}
              fill={selected ? '#8C5E1A' : '#FFFFFF'}
              stroke="#8C5E1A"
              strokeWidth="2.5"
            />
            <text
              x={spot.cx}
              y={spot.cy + 4}
              textAnchor="middle"
              fontFamily="Consolas, monospace"
              fontSize="11"
              fontWeight="700"
              fill={selected ? '#FFFFFF' : '#8C5E1A'}
            >
              {spot.short}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Aile Sport & Ingénierie — Défi Decathlon « Description Produit Caméléon » (Niveaux 1 à 4)
 */
export function DecathlonGalleryPage() {
  const [selectedProductId, setSelectedProductId] = useState<string>(DECATHLON_PRODUCTS[1].id);
  const [expertise, setExpertise] = useState<UserExpertise>('beginner');
  const [selectedPackIndex, setSelectedPackIndex] = useState<number>(1);
  const [riderHeightCm, setRiderHeightCm] = useState<number>(177);
  const [selectedSize, setSelectedSize] = useState<BikeGeometryRow['size']>('M');
  const [selectedTerrainIdx, setSelectedTerrainIdx] = useState<number>(0);
  const [activeHotspot, setActiveHotspot] = useState<number>(0);
  const [aiSynthesis, setAiSynthesis] = useState<AiAdviceResult | null>(null);
  const [bagNotice, setBagNotice] = useState<string | null>(null);

  const { readingMode, toggleReadingMode, speakText, stopSpeaking, isSpeaking, speechSupported, muted } =
    useAccessibility();

  const product = useMemo(
    () => DECATHLON_PRODUCTS.find((p) => p.id === selectedProductId) ?? DECATHLON_PRODUCTS[0],
    [selectedProductId]
  );

  const recommendedSize = useMemo(() => recommendBikeSize(riderHeightCm), [riderHeightCm]);

  const activeGeometry = useMemo(() => {
    if (!product.geometry) return null;
    return product.geometry.find((g) => g.size === selectedSize) ?? product.geometry[2];
  }, [product.geometry, selectedSize]);

  const sortedReviews = useMemo(
    () => sortReviewsByExpertise(product.reviews, expertise),
    [product.reviews, expertise]
  );

  useEffect(() => {
    let cancelled = false;
    void getDecathlonAiSynthesis(product, expertise).then((res) => {
      if (!cancelled) setAiSynthesis(res);
    });
    return () => {
      cancelled = true;
    };
  }, [product, expertise]);

  const activePack = product.packOptions?.[selectedPackIndex] ?? product.packOptions?.[0];
  const activeComponent = product.components?.[activeHotspot] ?? product.components?.[0];

  const handleReadProduct = () => {
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    const pitch = expertise === 'expert' ? product.expertPitch : product.beginnerPitch;
    speakText(`${product.name}, ${product.priceEur.toFixed(2)} euros. ${pitch}`);
  };

  return (
    <section aria-labelledby="decathlon-title">
      <div className="hero-panel" style={{ borderTopColor: 'var(--accent-cobalt)' }}>
        <span className="eyebrow" style={{ color: 'var(--accent-cobalt)' }}>
          AILE SPORT &amp; INGÉNIERIE • VITRINE CAMÉLÉON (DECATHLON)
        </span>
        <h1 id="decathlon-title">Une page qui s’adapte à l’objet exposé</h1>
        <p style={{ maxWidth: '68ch' }}>
          Basculez entre deux objets exposés : une <strong>paire de chaussettes simple</strong> et
          un <strong>vélo Gravel technique</strong>. L’interface, les réglages interactifs, le
          discours IA et l’ordre des avis se transforment automatiquement.
        </p>

        {/* Sélecteur d'objet simple + Niveau IA */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginTop: '1rem',
            alignItems: 'center',
          }}
        >
          <div role="tablist" aria-label="Choisir l'objet Decathlon" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {DECATHLON_PRODUCTS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={item.id === product.id}
                className={`btn ${item.id === product.id ? 'btn-primary' : ''}`}
                onClick={() => {
                  playCasinoSound('chip', muted);
                  setSelectedProductId(item.id);
                  setBagNotice(null);
                }}
              >
                {item.archetype === 'simple'
                  ? 'Objet Essentiel : Chaussettes RCR 500'
                  : 'Équipement Technique : Gravel Van Rysel'}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Choisir le niveau d'explication IA"
            style={{ display: 'inline-flex', gap: '0.35rem', alignItems: 'center' }}
          >
            <span className="badge badge-cobalt">Explication IA :</span>
            <button
              type="button"
              className={`btn btn-sm ${expertise === 'beginner' ? 'btn-active' : ''}`}
              aria-pressed={expertise === 'beginner'}
              onClick={() => setExpertise('beginner')}
            >
              Profil Débutant
            </button>
            <button
              type="button"
              className={`btn btn-sm ${expertise === 'expert' ? 'btn-active' : ''}`}
              aria-pressed={expertise === 'expert'}
              onClick={() => setExpertise('expert')}
            >
              Profil Expert
            </button>
          </div>
        </div>
      </div>

      {/* Cartel principal de l'objet */}
      <article
        className={`card ${product.archetype === 'simple' ? 'card-accent-emerald' : 'card-accent-cobalt'}`}
        style={{ marginBottom: '1.5rem' }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.85rem' }}>
          <div>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
              <span className="badge badge-gold">
                Mode Caméléon : {product.archetype === 'simple' ? 'ESSENTIEL RAPIDE' : 'INGÉNIERIE AVANCÉE'}
              </span>
              <span className="badge">{product.brand}</span>
              <span className="badge badge-emerald">
                ★ {product.rating}/5 ({product.reviewCount} avis)
              </span>
            </div>
            <h2 style={{ fontSize: '1.65rem' }}>{product.name}</h2>
            <p style={{ marginBottom: '0.4rem' }}>{product.tagline}</p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.85rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-gold)' }}>
              {product.priceEur.toFixed(2)} €
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end', marginTop: '0.4rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-sm" onClick={toggleReadingMode}>
                {readingMode === 'clean' ? 'Lecture épurée : ON' : 'Mode lecture épurée'}
              </button>
              {speechSupported && (
                <button type="button" className="btn btn-sm" onClick={handleReadProduct}>
                  {isSpeaking ? 'Arrêter la voix' : 'Écouter la fiche'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Encadré Discours IA adapté (Niveau 4) */}
        <div
          style={{
            marginTop: '1rem',
            padding: '0.95rem 1.1rem',
            background: 'var(--accent-cobalt-dim)',
            border: '1px solid var(--accent-cobalt)',
            borderLeft: '4px solid var(--accent-cobalt)',
            borderRadius: '4px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <strong style={{ color: 'var(--accent-cobalt)', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
              DISCOURS ADAPTÉ PAR IA • {expertise === 'expert' ? 'MODE EXPERT TECHNIQUE' : 'MODE DÉBUTANT VULGARISÉ'}
            </strong>
            <span className="badge">
              {aiSynthesis?.provider === 'api' ? 'LLM Serveur' : 'Moteur IA Local'}
            </span>
          </div>
          <p style={{ margin: 0, color: 'var(--text-primary)' }}>
            {aiSynthesis?.text ?? (expertise === 'expert' ? product.expertPitch : product.beginnerPitch)}
          </p>
        </div>

        {/* 3 jauges essentielles */}
        <div className="grid-3" style={{ marginTop: '1rem' }}>
          {product.keyMetrics.map((metric) => (
            <div key={metric.label} style={{ background: 'var(--bg-elevated)', padding: '0.75rem', border: '1px solid var(--border-subtle)', borderRadius: '4px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.3rem' }}>
                <span>{metric.label}</span>
                <strong style={{ fontFamily: 'var(--font-mono)' }}>{metric.value}</strong>
              </div>
              <div className="meter-track" aria-hidden="true">
                <div className="meter-fill meter-fill-cobalt" style={{ width: `${metric.score}%` }} />
              </div>
            </div>
          ))}
        </div>
      </article>

      {/* MÉTAMORPHOSE NIVEAU 1 : CHAUSSETTES (SIMPLE) vs GRAVEL (INTERACTIF TECHNIQUE) */}
      {product.archetype === 'simple' ? (
        <div className="grid-2" style={{ marginBottom: '1.75rem' }}>
          <article className="card card-accent-emerald">
            <span className="eyebrow" style={{ color: 'var(--accent-emerald)' }}>
              FORMAT ESSENTIEL • CHOIX DE LOT SIMPLIFIÉ
            </span>
            <h3>Composez votre lot en un clic</h3>
            <p style={{ fontSize: '0.92rem' }}>
              Pour des chaussettes du quotidien, l’interface reste minimaliste : choisissez votre
              lot et voyez immédiatement le prix à la paire.
            </p>
            <div style={{ display: 'grid', gap: '0.55rem', marginBottom: '1rem' }}>
              {product.packOptions?.map((pack, idx) => (
                <button
                  key={pack.count}
                  type="button"
                  className={`btn ${selectedPackIndex === idx ? 'btn-active' : ''}`}
                  style={{ justifyContent: 'space-between' }}
                  onClick={() => setSelectedPackIndex(idx)}
                >
                  <span>{pack.label}</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>
                    {(pack.unitPrice * pack.count).toFixed(2)} € ({pack.unitPrice.toFixed(2)} €/paire
                    {pack.discountPct > 0 ? ` • -${pack.discountPct}%` : ''})
                  </span>
                </button>
              ))}
            </div>
            {activePack && (
              <button
                type="button"
                className="btn btn-emerald"
                style={{ width: '100%' }}
                onClick={() =>
                  setBagNotice(
                    `Sélection enregistrée : ${activePack.label} (${(
                      activePack.unitPrice * activePack.count
                    ).toFixed(2)} €) — démonstration sans paiement.`
                  )
                }
              >
                Sélectionner {activePack.label} — {(activePack.unitPrice * activePack.count).toFixed(2)} €
              </button>
            )}
            {bagNotice && (
              <p role="status" style={{ marginTop: '0.75rem', color: 'var(--accent-emerald)', fontWeight: 600, fontSize: '0.9rem' }}>
                {bagNotice}
              </p>
            )}
          </article>

          <article className="card">
            <span className="eyebrow">ENTRETIEN &amp; ACCESSOIRES UTILES</span>
            <h3>Pour durer plus de 150 sorties</h3>
            <ul style={{ paddingLeft: '1.15rem', color: 'var(--text-secondary)' }}>
              {product.careInstructions?.map((line) => (
                <li key={line} style={{ marginBottom: '0.45rem' }}>
                  {line}
                </li>
              ))}
            </ul>
            <h4 style={{ marginTop: '1rem' }}>Souvent associés</h4>
            <div style={{ display: 'grid', gap: '0.5rem' }}>
              {product.recommendedAccessories?.map((acc) => (
                <div
                  key={acc.name}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    padding: '0.65rem',
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '4px',
                    fontSize: '0.88rem',
                  }}
                >
                  <div>
                    <strong>{acc.name}</strong>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{acc.reason}</div>
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-gold)' }}>
                    {acc.priceEur.toFixed(2)} €
                  </span>
                </div>
              ))}
            </div>
          </article>
        </div>
      ) : (
        /* LAYOUT INTERACTIF POUR LE VÉLO GRAVEL VAN RYSEL */
        <div style={{ display: 'grid', gap: '1.5rem', marginBottom: '1.75rem' }}>
          <div className="grid-2">
            {/* Plan interactif du vélo avec points cliquables + curseur taille */}
            <article className="card card-accent-cobalt">
              <span className="eyebrow" style={{ color: 'var(--accent-cobalt)' }}>
                EXPLORATEUR INTERACTIF • CLIQUEZ SUR LES POINTS 1 À 4 DU VÉLO
              </span>
              <h3>Géométrie &amp; Guide des tailles ({selectedSize})</h3>

              <label style={{ display: 'block', marginBottom: '0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.3rem' }}>
                  <span>Faites glisser votre taille :</span>
                  <strong style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-gold)' }}>
                    {riderHeightCm} cm → Taille conseillée : {recommendedSize}
                  </strong>
                </div>
                <input
                  type="range"
                  min={155}
                  max={200}
                  value={riderHeightCm}
                  onChange={(e) => {
                    const nextH = Number(e.target.value);
                    setRiderHeightCm(nextH);
                    setSelectedSize(recommendBikeSize(nextH));
                  }}
                  style={{ width: '100%' }}
                  aria-label="Votre taille en centimètres"
                />
              </label>

              {activeGeometry && (
                <InteractiveBikeSvg
                  row={activeGeometry}
                  activeHotspot={activeHotspot}
                  onSelectHotspot={(idx) => {
                    playCasinoSound('chip', muted);
                    setActiveHotspot(idx);
                  }}
                />
              )}

              {/* Cartel du point cliqué sur le vélo */}
              {activeComponent && (
                <div
                  style={{
                    padding: '0.8rem',
                    background: 'var(--accent-gold-dim)',
                    border: '1px solid var(--accent-gold-bright)',
                    borderRadius: '4px',
                    marginBottom: '0.85rem',
                  }}
                >
                  <strong style={{ color: 'var(--accent-gold)' }}>
                    Point {activeHotspot + 1} — {activeComponent.group} :
                  </strong>{' '}
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.84rem' }}>
                    {activeComponent.spec}
                  </span>
                  {expertise === 'beginner' && (
                    <p style={{ margin: '0.3rem 0 0', fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                      En clair : {activeComponent.beginnerNote}
                    </p>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                {product.geometry?.map((g) => (
                  <button
                    key={g.size}
                    type="button"
                    className={`btn btn-sm ${selectedSize === g.size ? 'btn-active' : ''}`}
                    onClick={() => setSelectedSize(g.size)}
                  >
                    {g.size} ({g.riderHeightMin}–{g.riderHeightMax} cm)
                  </button>
                ))}
              </div>
            </article>

            {/* Atelier + Seconde Vie + Mise en situation terrain */}
            <div style={{ display: 'grid', gap: '1.15rem' }}>
              <div className="grid-2">
                {product.workshopStatus && (
                  <article className="card card-accent-gold">
                    <span className="eyebrow">ATELIER DECATHLON</span>
                    <h4>Réparabilité {product.workshopStatus.repairabilityIndex}/10</h4>
                    <p style={{ fontSize: '0.88rem', marginBottom: '0.45rem' }}>
                      {product.workshopStatus.delay}
                    </p>
                    <span className="badge badge-emerald">{product.workshopStatus.nextSlot}</span>
                  </article>
                )}

                {product.secondLife && (
                  <article className="card card-accent-emerald">
                    <span className="eyebrow" style={{ color: 'var(--accent-emerald)' }}>
                      SECONDE VIE • SOBRIÉTÉ
                    </span>
                    <h4>Dès {product.secondLife.fromPriceEur} € reconditionné</h4>
                    <p style={{ fontSize: '0.88rem', marginBottom: '0.45rem' }}>
                      Économise <strong>{product.secondLife.co2SavedKg} kg CO₂e</strong> vs neuf.
                    </p>
                    <span className="badge badge-gold">
                      Garantie {product.secondLife.warrantyMonths} mois Atelier
                    </span>
                  </article>
                )}
              </div>

              <article className="card">
                <span className="eyebrow">SIMULATEUR DE TERRAIN (NIVEAU 2)</span>
                <h3>Testez votre usage réel</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.85rem' }}>
                  {product.terrainScenarios?.map((sc, idx) => (
                    <button
                      key={sc.name}
                      type="button"
                      className={`btn btn-sm ${selectedTerrainIdx === idx ? 'btn-active' : ''}`}
                      onClick={() => setSelectedTerrainIdx(idx)}
                    >
                      {sc.name}
                    </button>
                  ))}
                </div>
                {product.terrainScenarios?.[selectedTerrainIdx] && (
                  <div style={{ background: 'var(--bg-elevated)', padding: '0.85rem', border: '1px solid var(--border-subtle)', borderRadius: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                      <strong>Aptitude</strong>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-emerald)' }}>
                        {product.terrainScenarios[selectedTerrainIdx].suitability}% • Pneus :{' '}
                        {product.terrainScenarios[selectedTerrainIdx].tireBar}
                      </span>
                    </div>
                    <div className="meter-track" style={{ marginBottom: '0.55rem' }}>
                      <div
                        className="meter-fill meter-fill-emerald"
                        style={{ width: `${product.terrainScenarios[selectedTerrainIdx].suitability}%` }}
                      />
                    </div>
                    <p style={{ margin: 0, fontSize: '0.9rem' }}>
                      {product.terrainScenarios[selectedTerrainIdx].note}
                    </p>
                  </div>
                )}
              </article>

              <article className="card">
                <span className="eyebrow">ACCESSOIRES COMPATIBLES</span>
                <div style={{ display: 'grid', gap: '0.45rem' }}>
                  {product.recommendedAccessories?.map((acc) => (
                    <div
                      key={acc.name}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.65rem',
                        padding: '0.55rem 0.7rem',
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '4px',
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: '0.9rem' }}>{acc.name}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{acc.reason}</div>
                      </div>
                      <span className="badge badge-gold">{acc.priceEur.toFixed(2)} €</span>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          </div>
        </div>
      )}

      {/* AVIS CLIENTS TRIÉS PAR IA SELON LE PROFIL */}
      <article className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
          <div>
            <span className="eyebrow">AVIS TRIÉS AUTOMATIQUEMENT POUR VOUS</span>
            <h3 style={{ marginBottom: 0 }}>
              Avis les plus utiles pour un profil « {expertise === 'expert' ? 'Expert' : 'Débutant'} »
            </h3>
          </div>
          <span className="badge badge-cobalt">Tri IA actif ({sortedReviews.length} avis)</span>
        </div>

        <div className="grid-2">
          {sortedReviews.map((rev) => (
            <div
              key={rev.id}
              style={{
                padding: '0.9rem',
                background: 'var(--bg-elevated)',
                border:
                  rev.profile === expertise
                    ? '1.5px solid var(--accent-cobalt)'
                    : '1px solid var(--border-subtle)',
                borderRadius: '4px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.35rem' }}>
                <strong>{rev.author}</strong>
                <div style={{ display: 'flex', gap: '0.35rem' }}>
                  <span className={`badge ${rev.profile === expertise ? 'badge-cobalt' : ''}`}>
                    {rev.profile === 'expert' ? 'Expert' : 'Débutant'}
                  </span>
                  <span className="badge badge-gold">{'★'.repeat(rev.rating)}</span>
                </div>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                Usage : {rev.usage} {rev.verified ? '• Achat vérifié' : ''}
              </div>
              <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{rev.title}</div>
              <p style={{ margin: 0, fontSize: '0.88rem' }}>{rev.comment}</p>
            </div>
          ))}
        </div>
      </article>

      <ShareBar title={`Aile Sport Caméléon — ${product.name}`} path="/galerie-sport" />
    </section>
  );
}
export default DecathlonGalleryPage;
