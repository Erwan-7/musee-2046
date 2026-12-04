import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccessibility } from '../context/useAccessibility';
import { useMemoryTokens } from '../context/useMemoryTokens';
import { EXHIBITS } from '../data/museumData';
import { playCasinoSound } from '../services/webAudio';

interface FloorRoom {
  id: string;
  label: string;
  sublabel: string;
  route: string;
  description: string;
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  stroke: string;
  hallKey?: string;
}

const FLOOR_ROOMS: FloorRoom[] = [
  {
    id: 'communs',
    label: 'Salle I',
    sublabel: '2006 – 2016',
    route: '/salles?salle=communs',
    description: 'Les pionniers ouverts : cartographie citoyenne, FabLabs et CRISPR-Cas9.',
    x: 24,
    y: 26,
    w: 170,
    h: 100,
    fill: '#F7EBD3',
    stroke: '#8C5E1A',
    hallKey: 'communs',
  },
  {
    id: 'resilience',
    label: 'Salle II',
    sublabel: '2017 – 2026',
    route: '/salles?salle=resilience',
    description: 'Santé ouverte, énergie solaire partagée et 20e Nuit de l’Info.',
    x: 214,
    y: 26,
    w: 170,
    h: 100,
    fill: '#E2F3EC',
    stroke: '#1C6B53',
    hallKey: 'resilience',
  },
  {
    id: 'symbiose',
    label: 'Salle III',
    sublabel: '2027 – 2036',
    route: '/salles?salle=symbiose',
    description: 'Souvenirs du futur proche : béton vivant, eau solaire et langues rares.',
    x: 404,
    y: 26,
    w: 170,
    h: 100,
    fill: '#E3EFFA',
    stroke: '#1D558C',
    hallKey: 'symbiose',
  },
  {
    id: 'horizon',
    label: 'Salle IV',
    sublabel: '2037 – 2046',
    route: '/salles?salle=horizon',
    description: 'Vos souvenirs les plus fragiles de 2046 : océans, prothèses et mémorial en verre.',
    x: 594,
    y: 26,
    w: 170,
    h: 100,
    fill: '#FAE6E9',
    stroke: '#9E2A3B',
    hallKey: 'horizon',
  },
  {
    id: 'casino',
    label: 'Salon du Croupier',
    sublabel: 'Jeu Vrai / Bluff IA',
    route: '/table-souvenirs',
    description: 'Misez vos Jetons de Mémoire gratuits, démasquez l’IA et tournez la Roulette Temporelle.',
    x: 24,
    y: 162,
    w: 250,
    h: 98,
    fill: '#174C3C',
    stroke: '#B8842D',
  },
  {
    id: 'sport',
    label: 'Aile Sport Caméléon',
    sublabel: 'Chaussettes vs Gravel',
    route: '/galerie-sport',
    description: 'Touchez les composants du vélo Gravel Van Rysel et comparez l’affichage Débutant / Expert.',
    x: 514,
    y: 162,
    w: 250,
    h: 98,
    fill: '#E3EFFA',
    stroke: '#1D558C',
  },
];

/**
 * Plan architectural interactif du Musée (SVG pur < 3 Ko — clic ou clavier pour entrer dans chaque aile).
 */
export function InteractiveFloorPlan() {
  const navigate = useNavigate();
  const { muted } = useAccessibility();
  const { restoredIds } = useMemoryTokens();
  const [hoveredRoom, setHoveredRoom] = useState<FloorRoom>(FLOOR_ROOMS[0]);

  const enterRoom = (room: FloorRoom) => {
    playCasinoSound('chip', muted);
    navigate(room.route);
  };

  const getHallProgress = (hallKey?: string): string | null => {
    if (!hallKey) return null;
    const total = EXHIBITS.filter((e) => e.hallId === hallKey).length;
    const done = EXHIBITS.filter((e) => e.hallId === hallKey && restoredIds.includes(e.id)).length;
    return `${done}/${total} restaurées`;
  };

  return (
    <div className="card card-accent-gold" style={{ marginBottom: '1.85rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.75rem' }}>
        <div>
          <span className="eyebrow">PLAN INTERACTIF DU PALAIS</span>
          <h2 style={{ marginBottom: '0.15rem' }}>Cliquez sur une salle pour y entrer</h2>
        </div>
        <span className="badge badge-gold">Survolez ou cliquez sur une pièce</span>
      </div>

      <svg
        viewBox="0 0 788 282"
        width="100%"
        role="group"
        aria-label="Plan interactif des salles du Musée des Souvenirs de 2046"
        style={{
          display: 'block',
          background: '#FAF5E8',
          border: '2px solid var(--border-strong)',
          borderRadius: '4px',
          marginBottom: '0.95rem',
        }}
      >
        {/* Couloirs de marbre reliant les ailes */}
        <rect x="10" y="10" width="768" height="262" fill="none" stroke="#D5C4A6" strokeWidth="2" />
        <line x1="109" y1="126" x2="109" y2="144" stroke="#B8A382" strokeWidth="4" />
        <line x1="299" y1="126" x2="299" y2="144" stroke="#B8A382" strokeWidth="4" />
        <line x1="489" y1="126" x2="489" y2="144" stroke="#B8A382" strokeWidth="4" />
        <line x1="679" y1="126" x2="679" y2="144" stroke="#B8A382" strokeWidth="4" />
        <line x1="109" y1="144" x2="679" y2="144" stroke="#B8A382" strokeWidth="4" />

        {/* Rotonde Centrale (Vous êtes ici) */}
        <circle cx="394" cy="211" r="46" fill="#FFFFFF" stroke="#9A6B27" strokeWidth="2.5" />
        <circle cx="394" cy="211" r="38" fill="none" stroke="#E2D3B8" strokeWidth="1" strokeDasharray="3 3" />
        <text x="394" y="206" textAnchor="middle" fontFamily="Georgia, serif" fontSize="12" fontWeight="700" fill="#1F1B16">
          ROTONDE
        </text>
        <text x="394" y="222" textAnchor="middle" fontFamily="Consolas, monospace" fontSize="9.5" fill="#8C5E1A">
          Vous êtes ici
        </text>

        {/* Salles cliquables */}
        {FLOOR_ROOMS.map((room) => {
          const isActive = hoveredRoom.id === room.id;
          const isDark = room.id === 'casino';
          const progress = getHallProgress(room.hallKey);
          return (
            <g
              key={room.id}
              className="floorplan-room"
              role="button"
              tabIndex={0}
              aria-label={`Entrer dans ${room.label} (${room.sublabel})`}
              onMouseEnter={() => setHoveredRoom(room)}
              onFocus={() => setHoveredRoom(room)}
              onClick={() => enterRoom(room)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  enterRoom(room);
                }
              }}
            >
              <rect
                x={room.x}
                y={room.y}
                width={room.w}
                height={room.h}
                rx="4"
                fill={room.fill}
                stroke={room.stroke}
                strokeWidth={isActive ? 3.5 : 2}
              />
              <text
                x={room.x + room.w / 2}
                y={room.y + 38}
                textAnchor="middle"
                fontFamily="Georgia, serif"
                fontSize="15"
                fontWeight="700"
                fill={isDark ? '#FAF6EE' : '#1F1B16'}
              >
                {room.label}
              </text>
              <text
                x={room.x + room.w / 2}
                y={room.y + 58}
                textAnchor="middle"
                fontFamily="Consolas, monospace"
                fontSize="11"
                fill={isDark ? '#F3D289' : room.stroke}
              >
                {room.sublabel}
              </text>
              {progress && (
                <text
                  x={room.x + room.w / 2}
                  y={room.y + 80}
                  textAnchor="middle"
                  fontFamily="Segoe UI, sans-serif"
                  fontSize="10.5"
                  fill="#4E453B"
                >
                  {progress}
                </text>
              )}
              {!progress && (
                <text
                  x={room.x + room.w / 2}
                  y={room.y + 80}
                  textAnchor="middle"
                  fontFamily="Segoe UI, sans-serif"
                  fontSize="10.5"
                  fill={isDark ? '#D1ECE1' : '#4E453B'}
                >
                  Cliquer pour ouvrir →
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Cartel d'aperçu dynamique sous le plan */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.85rem',
          padding: '0.85rem 1rem',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '4px',
        }}
      >
        <div>
          <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem' }}>
            {hoveredRoom.label} — {hoveredRoom.sublabel}
          </strong>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.92rem' }}>{hoveredRoom.description}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => enterRoom(hoveredRoom)}>
          Entrer dans cette salle →
        </button>
      </div>
    </div>
  );
}
