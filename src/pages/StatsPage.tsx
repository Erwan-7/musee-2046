import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShareBar } from '../components/ShareBar';
import { fetchAnalyticsSnapshot, recordPageVisit } from '../services/analytics';
import type { AnalyticsSnapshot } from '../types/museum';

/**
 * Conforme by Design (IUT de Bayonne) — Public Audience Measurement Dashboard (/stats)
 * Allows the jury to perform a "Visite Témoin" and immediately verify the recorded counter.
 */
export function StatsPage() {
  const [snapshot, setSnapshot] = useState<AnalyticsSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [witnessFeedback, setWitnessFeedback] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    const data = await fetchAnalyticsSnapshot();
    setSnapshot(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void fetchAnalyticsSnapshot().then((data) => {
      if (active) {
        setSnapshot(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleWitnessTest = async () => {
    const entry = await recordPageVisit('/visite-temoin-jury');
    setWitnessFeedback(
      `Visite témoin enregistrée : { path: "${entry.path}", date: "${entry.date}" } — aucune IP, aucun cookie.`
    );
    await loadStats();
  };

  const pathEntries = snapshot
    ? Object.entries(snapshot.byPath).sort((a, b) => b[1] - a[1])
    : [];
  const maxPathCount = pathEntries.reduce((max, [, count]) => Math.max(max, count), 1);

  const dateEntries = snapshot
    ? Object.entries(snapshot.byDate).sort((a, b) => a[0].localeCompare(b[0]))
    : [];

  return (
    <section aria-labelledby="stats-title">
      <div className="hero-panel">
        <span className="eyebrow">CONFORME BY DESIGN • MESURE D’AUDIENCE EXEMPTÉE CNIL</span>
        <h1 id="stats-title">Statistiques Publiques &amp; Visite Témoin (/stats)</h1>
        <p style={{ maxWidth: '68ch' }}>
          Ce compteur maison mesure uniquement la fréquentation agrégée par page et par jour{' '}
          <code>{'{ path, date }'}</code>. Aucune adresse IP n’est stockée, aucun cookie n’est
          déposé, aucune empreinte navigateur (fingerprinting) n’est calculée. Conformément aux
          lignes directrices CNIL (délibération n° 2020-091), cette mesure strictement nécessaire est
          exemptée de consentement préalable.
        </p>
        <div className="hero-actions">
          <button type="button" className="btn btn-emerald" onClick={() => void handleWitnessTest()}>
            Déclencher une visite témoin (/visite-temoin-jury)
          </button>
          <button type="button" className="btn" onClick={() => void loadStats()}>
            Actualiser les compteurs
          </button>
          <Link to="/legal" className="btn">
            Consulter le Registre RGPD
          </Link>
        </div>
        {witnessFeedback && (
          <p
            role="status"
            style={{
              marginTop: '1rem',
              padding: '0.65rem 0.9rem',
              background: 'var(--accent-emerald-dim)',
              border: '1px solid var(--accent-emerald)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.84rem',
            }}
          >
            {witnessFeedback}
          </p>
        )}
      </div>

      {loading && !snapshot ? (
        <p role="status">Chargement des statistiques anonymisées…</p>
      ) : (
        <>
          <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
            <article className="card card-accent-emerald">
              <span className="eyebrow">Total des vues</span>
              <div style={{ fontSize: '2rem', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                {snapshot?.totalVisits ?? 0}
              </div>
              <small style={{ color: 'var(--text-muted)' }}>
                Source : {snapshot?.source === 'api' ? 'Endpoint /api/analytics' : 'Compteur session locale'}
              </small>
            </article>

            <article className="card card-accent-gold">
              <span className="eyebrow">Routes mesurées</span>
              <div style={{ fontSize: '2rem', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                {pathEntries.length}
              </div>
              <small style={{ color: 'var(--text-muted)' }}>Chemins normalisés sans query-string</small>
            </article>

            <article className="card card-accent-cobalt">
              <span className="eyebrow">Cookies / Traceurs</span>
              <div style={{ fontSize: '2rem', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                0
              </div>
              <small style={{ color: 'var(--text-muted)' }}>0 cookie • 0 IP • 0 SDK tiers</small>
            </article>

            <article className="card">
              <span className="eyebrow">Dernière visite</span>
              <div style={{ fontSize: '0.95rem', fontFamily: 'var(--font-mono)', marginTop: '0.3rem' }}>
                {snapshot?.lastRecorded
                  ? `${snapshot.lastRecorded.path} (${snapshot.lastRecorded.date})`
                  : 'Aucune'}
              </div>
              <small style={{ color: 'var(--text-muted)' }}>Horodatage ramené au jour UTC</small>
            </article>
          </div>

          <div className="grid-2">
            <article className="card">
              <h2>Répartition par page visitée</h2>
              {pathEntries.length === 0 ? (
                <p>Naviguez sur le musée pour voir les compteurs s’incrémenter en direct.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {pathEntries.map(([path, count]) => {
                    const widthPct = Math.max(8, Math.round((count / maxPathCount) * 100));
                    return (
                      <div key={path}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.85rem',
                            marginBottom: '0.25rem',
                          }}
                        >
                          <span>{path}</span>
                          <strong>{count} vue(s)</strong>
                        </div>
                        <div className="meter-track" aria-hidden="true">
                          <div
                            className="meter-fill meter-fill-emerald"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </article>

            <article className="card">
              <h2>Volume agrégé par jour (UTC)</h2>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date (AAAA-MM-JJ)</th>
                    <th>Pages vues</th>
                    <th>Données personnelles</th>
                  </tr>
                </thead>
                <tbody>
                  {dateEntries.map(([date, count]) => (
                    <tr key={date}>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{date}</td>
                      <td>
                        <strong>{count}</strong>
                      </td>
                      <td>
                        <span className="badge badge-emerald">Aucune</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div
                style={{
                  marginTop: '1.25rem',
                  padding: '0.85rem',
                  background: 'var(--bg-gallery)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.86rem',
                }}
              >
                <strong>Protocole de Visite Témoin pour le jury :</strong>
                <ol style={{ margin: '0.4rem 0 0 1.2rem', color: 'var(--text-secondary)' }}>
                  <li>Visitez n’importe quelle page (ex. <code>/galerie-sport</code> ou <code>/table-souvenirs</code>).</li>
                  <li>Revenez sur <code>/stats</code> et cliquez sur « Actualiser les compteurs ».</li>
                  <li>Vérifiez dans l’onglet Réseau (DevTools) qu’aucune requête tierce ne part et que le POST vers <code>/api/analytics</code> ne contient que <code>path</code> et <code>date</code>.</li>
                </ol>
              </div>
            </article>
          </div>
        </>
      )}

      <ShareBar title="Statistiques d'audience Privacy by Design" path="/stats" />
    </section>
  );
}
export default StatsPage;
