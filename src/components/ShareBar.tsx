import { useState } from 'react';

interface ShareBarProps {
  title: string;
  path?: string;
}

/**
 * Conforme by Design (IUT de Bayonne) — 2 social share buttons using PURE static URLs.
 * ZERO third-party SDK, ZERO tracking pixel, ZERO cookie, rel="noopener noreferrer".
 */
export function ShareBar({ title, path }: ShareBarProps) {
  const [copied, setCopied] = useState(false);

  const origin =
    typeof window !== 'undefined' && window.location.origin !== 'null'
      ? window.location.origin
      : 'https://musee-2046.netlify.app';
  const currentUrl = path
    ? `${origin}${path}`
    : typeof window !== 'undefined'
      ? window.location.href
      : origin;

  const encodedText = encodeURIComponent(`${title} — Le Musée des Souvenirs de 2046`);
  const encodedUrl = encodeURIComponent(currentUrl);

  const blueskyHref = `https://bsky.app/intent/compose?text=${encodedText}%20${encodedUrl}`;
  const linkedinHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(currentUrl);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <aside className="share-bar" aria-label="Partage sans traceur">
      <span className="badge badge-emerald">Partage sans traceur</span>
      <span style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
        Liens directs sans SDK ni cookie :
      </span>
      <a
        className="btn btn-sm"
        href={blueskyHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Partager sur Bluesky (nouvelle fenêtre, sans traceur)"
      >
        Partager sur Bluesky
      </a>
      <a
        className="btn btn-sm"
        href={linkedinHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Partager sur LinkedIn (nouvelle fenêtre, sans traceur)"
      >
        Partager sur LinkedIn
      </a>
      <button type="button" className="btn btn-sm" onClick={handleCopy}>
        {copied ? 'Lien copié' : 'Copier le lien'}
      </button>
    </aside>
  );
}
