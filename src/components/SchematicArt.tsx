import type { Exhibit } from '../types/museum';

interface SchematicArtProps {
  type: Exhibit['schematicType'];
  accent?: string;
  label: string;
}

/**
 * Gravure / Planche technique antique en SVG pur (< 1 Ko, style parchemin gravé, Red Bull < 300 Mo).
 */
export function SchematicArt({ type, accent = '#8C5E1A', label }: SchematicArtProps) {
  return (
    <svg
      viewBox="0 0 240 112"
      width="100%"
      height="112"
      role="img"
      aria-label={`Gravure technique : ${label}`}
      style={{
        display: 'block',
        background: '#FAF5E8',
        border: '1px solid var(--border-subtle)',
        borderRadius: '4px',
        marginBottom: '0.8rem',
      }}
    >
      <defs>
        <pattern id={`antique-grid-${type}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E9DFC9" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="240" height="112" fill={`url(#antique-grid-${type})`} />
      <rect x="6" y="6" width="228" height="100" fill="none" stroke="#D7C7AA" strokeWidth="1" />

      {type === 'network' && (
        <g stroke={accent} strokeWidth="2.2" fill="none">
          <line x1="40" y1="56" x2="100" y2="28" />
          <line x1="40" y1="56" x2="100" y2="84" />
          <line x1="100" y1="28" x2="170" y2="44" />
          <line x1="100" y1="84" x2="170" y2="44" />
          <line x1="170" y1="44" x2="210" y2="76" />
          <circle cx="40" cy="56" r="7" fill="#FAF5E8" />
          <circle cx="100" cy="28" r="6" fill={accent} />
          <circle cx="100" cy="84" r="6" fill="#FAF5E8" />
          <circle cx="170" cy="44" r="8" fill="#FAF5E8" />
          <circle cx="210" cy="76" r="5" fill={accent} />
        </g>
      )}

      {type === 'dna' && (
        <g stroke={accent} strokeWidth="2.2" fill="none">
          <path d="M25 32 Q65 86 105 32 T185 32 T222 56" />
          <path d="M25 80 Q65 26 105 80 T185 80 T222 56" stroke="#1C6B53" />
          <line x1="65" y1="44" x2="65" y2="68" stroke="#9A8A70" />
          <line x1="105" y1="32" x2="105" y2="80" stroke="#9A8A70" />
          <line x1="145" y1="44" x2="145" y2="68" stroke="#9A8A70" />
        </g>
      )}

      {type === 'solar' && (
        <g stroke={accent} strokeWidth="2.2" fill="none">
          <circle cx="52" cy="56" r="18" fill="#F5E5C0" />
          <rect x="108" y="28" width="96" height="54" fill="#FFFDF8" />
          <line x1="140" y1="28" x2="140" y2="82" />
          <line x1="172" y1="28" x2="172" y2="82" />
          <line x1="108" y1="55" x2="204" y2="55" />
          <path d="M76 56 L102 56" stroke="#1C6B53" strokeDasharray="4 3" />
        </g>
      )}

      {type === 'bio' && (
        <g stroke={accent} strokeWidth="2.2" fill="none">
          <polygon points="75,24 110,44 110,80 75,98 40,80 40,44" fill="#FFFDF8" />
          <polygon points="155,20 190,40 190,76 155,95 120,76 120,40" stroke="#1C6B53" fill="#F2F9F6" />
          <circle cx="75" cy="61" r="8" fill={accent} />
          <circle cx="155" cy="57" r="8" fill="#1C6B53" />
        </g>
      )}

      {type === 'neural' && (
        <g stroke={accent} strokeWidth="2.2" fill="none">
          <rect x="35" y="33" width="46" height="46" fill="#FFFDF8" />
          <path d="M81 56 C110 56 112 31 140 31 L200 31" />
          <path d="M81 56 C110 56 112 81 140 81 L200 81" stroke="#1D558C" />
          <circle cx="58" cy="56" r="9" fill={accent} />
          <circle cx="200" cy="31" r="5" fill={accent} />
          <circle cx="200" cy="81" r="5" fill="#1D558C" />
        </g>
      )}

      {type === 'quantum' && (
        <g stroke={accent} strokeWidth="2" fill="none">
          <ellipse cx="120" cy="56" rx="64" ry="22" />
          <ellipse cx="120" cy="56" rx="64" ry="22" transform="rotate(60 120 56)" stroke="#1C6B53" />
          <ellipse cx="120" cy="56" rx="64" ry="22" transform="rotate(-60 120 56)" stroke="#1D558C" />
          <circle cx="120" cy="56" r="7" fill={accent} />
        </g>
      )}
    </svg>
  );
}
