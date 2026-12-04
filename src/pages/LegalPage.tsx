import { Link } from 'react-router-dom';
import { ShareBar } from '../components/ShareBar';

/**
 * Conforme by Design (IUT de Bayonne)
 * Mentions Légales (LCEN art. 6) + Politique de Confidentialité (RGPD art. 12–13)
 * + Registre des Traitements (RGPD art. 30) — 100% fidèle au comportement technique réel du site.
 */
export function LegalPage() {
  return (
    <section aria-labelledby="legal-title">
      <div className="hero-panel">
        <span className="eyebrow">CONFORME BY DESIGN • TRANSPARENCE JURIDIQUE EXACTE</span>
        <h1 id="legal-title">Mentions Légales, Confidentialité &amp; Registre RGPD</h1>
        <p style={{ maxWidth: '70ch' }}>
          Ce document décrit avec une exactitude stricte le fonctionnement technique réel du{' '}
          <strong>Musée des Souvenirs de 2046</strong>. Aucun texte générique copié-collé : chaque
          traitement listé correspond au code déployé et vérifiable publiquement sur GitHub.
        </p>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <article className="card card-accent-gold" id="mentions">
          <h2>1. Mentions Légales (LCEN — Loi n° 2004-575)</h2>
          <dl style={{ margin: 0, display: 'grid', gap: '0.65rem' }}>
            <div>
              <dt style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>Éditeur du site</dt>
              <dd style={{ margin: 0, color: 'var(--text-secondary)' }}>
                Projet étudiant « Musée des Souvenirs de 2046 » réalisé dans le cadre de la Nuit de
                l’Info 2026 (20e édition) — Responsable de publication : Erwan (dépôt public{' '}
                <code>github.com/Erwan-7/musee-2046</code>).
              </dd>
            </div>
            <div>
              <dt style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>Contact &amp; Droits RGPD</dt>
              <dd style={{ margin: 0, color: 'var(--text-secondary)' }}>
                Courriel : <code>epicardalvarez@gmail.com</code> (délai de réponse maximal : 1 mois,
                art. 12.3 RGPD).
              </dd>
            </div>
            <div>
              <dt style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>Hébergeur &amp; Sous-traitant</dt>
              <dd style={{ margin: 0, color: 'var(--text-secondary)' }}>
                <strong>Netlify, Inc.</strong> — 512 2nd Street, Suite 200, San Francisco, CA 94107,
                États-Unis (CDN statique + fonctions serverless <code>/api/analytics</code> et{' '}
                <code>/api/ai</code>). Transferts encadrés par les Clauses Contractuelles Types (CCT)
                et le Data Privacy Framework UE–US.
              </dd>
            </div>
            <div>
              <dt style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>Propriété intellectuelle &amp; Jeu</dt>
              <dd style={{ margin: 0, color: 'var(--text-secondary)' }}>
                Code source open-source (dépôt GitHub public). Les « Jetons de Mémoire » de la Table
                des Souvenirs sont purement virtuels et sans valeur monétaire (0 € d’argent réel).
                Les références produits Decathlon / Van Rysel sont utilisées exclusivement dans le
                cadre pédagogique du défi partenaire Nuit de l’Info 2026.
              </dd>
            </div>
          </dl>
        </article>

        <article className="card card-accent-emerald" id="confidentialite">
          <h2>2. Politique de Confidentialité (RGPD Art. 13)</h2>
          <ul style={{ paddingLeft: '1.15rem', color: 'var(--text-secondary)', margin: 0 }}>
            <li style={{ marginBottom: '0.6rem' }}>
              <strong>Zéro cookie &amp; Zéro stockage persistant de pistage :</strong> ce site ne
              dépose aucun cookie (ni publicitaire, ni analytique, ni de session) et n’écrit aucun
              identifiant utilisateur dans <code>localStorage</code> ou <code>IndexedDB</code>.
            </li>
            <li style={{ marginBottom: '0.6rem' }}>
              <strong>Zéro ressource tierce côté navigateur :</strong> aucune police Google Fonts,
              aucun CDN tiers, aucun pixel ou SDK réseau social n’est chargé. La politique{' '}
              <code>Content-Security-Policy: default-src &apos;self&apos;</code> bloque toute fuite
              vers des domaines externes.
            </li>
            <li style={{ marginBottom: '0.6rem' }}>
              <strong>Mesure d’audience exemptée de consentement :</strong> à chaque changement de
              page, seule la paire anonyme <code>{'{ path, date }'}</code> est envoyée à notre propre
              fonction <code>/api/analytics</code> avec <code>credentials: &apos;omit&apos;</code>.
              Aucune IP, aucun User-Agent, aucun identifiant unique n’est conservé. Résultats en
              lecture libre sur <Link to="/stats">/stats</Link>.
            </li>
            <li style={{ marginBottom: '0.6rem' }}>
              <strong>Partage social sans traceur :</strong> les boutons Bluesky et LinkedIn sont de
              simples liens hypertextes <code>&lt;a rel=&quot;noopener noreferrer&quot;&gt;</code>.
              Aucune donnée n’est transmise avant un clic volontaire de l’utilisateur.
            </li>
            <li>
              <strong>Assistance IA &amp; Synthèse vocale :</strong> la synthèse vocale s’exécute
              100 % en local dans le navigateur (<code>window.speechSynthesis</code>). Les requêtes
              IA (<code>/api/ai</code>) ne transmettent aucune donnée personnelle ni prompt libre
              identifiant.
            </li>
          </ul>
        </article>
      </div>

      <article className="card" id="registre" style={{ marginBottom: '1.5rem' }}>
        <h2>3. Registre des Activités de Traitement (Article 30 RGPD)</h2>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Traitement</th>
                <th>Finalité</th>
                <th>Base légale</th>
                <th>Données collectées</th>
                <th>Durée de conservation</th>
                <th>Sous-traitant</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Mesure d’audience (/api/analytics)</strong>
                </td>
                <td>Statistiques agrégées de fréquentation par salle du musée</td>
                <td>Intérêt légitime (art. 6.1.f) — Exemption consentement CNIL 2020-091</td>
                <td>
                  <code>path</code> (URL sans paramètre) + <code>date</code> (jour UTC). Zéro IP,
                  zéro cookie.
                </td>
                <td>Durée de vie de l’instance serverless (max 30 jours glissants)</td>
                <td>Netlify, Inc. (US — DPF / CCT)</td>
              </tr>
              <tr>
                <td>
                  <strong>Journaux techniques HTTP hébergeur</strong>
                </td>
                <td>Sécurité réseau, disponibilité et prévention DDoS</td>
                <td>Intérêt légitime (art. 6.1.f — sécurité)</td>
                <td>Logs techniques d’accès CDN gérés par l’hébergeur</td>
                <td>30 jours maximum (politique Netlify standard)</td>
                <td>Netlify, Inc. (US — DPF / CCT)</td>
              </tr>
              <tr>
                <td>
                  <strong>Adaptation IA (/api/ai)</strong>
                </td>
                <td>Indices Croupier Casino &amp; adaptation Débutant/Expert Decathlon</td>
                <td>Exécution du service demandé (art. 6.1.b)</td>
                <td>Identifiant de carte/produit + niveau choisi (aucune donnée personnelle)</td>
                <td>0 jour (traitement éphémère en RAM, non journalisé)</td>
                <td>Netlify Functions (et Google Gemini API uniquement si clé serveur activée)</td>
              </tr>
              <tr>
                <td>
                  <strong>Préférences d’accessibilité &amp; Jetons</strong>
                </td>
                <td>Contraste AAA, lecture épurée, taille texte, jetons de jeu virtuels</td>
                <td>Non applicable (données strictement en RAM navigateur, non transmises)</td>
                <td>État React volatil (effacé à la fermeture de l’onglet)</td>
                <td>Durée de la visite uniquement (RAM locale)</td>
                <td>Aucun</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p style={{ marginTop: '1rem', fontSize: '0.88rem' }}>
          <strong>Vos droits (art. 15 à 22 RGPD) :</strong> vous disposez d’un droit d’accès, de
          rectification, d’effacement, de limitation et d’opposition. Compte tenu de l’absence de
          collecte de données identifiantes par l’application, vous pouvez néanmoins nous contacter
          à <code>epicardalvarez@gmail.com</code> et introduire une réclamation auprès de la{' '}
          <strong>CNIL</strong> (cnil.fr — 3 Place de Fontenoy, 75007 Paris).
        </p>
      </article>

      <ShareBar title="Conformité RGPD & Mentions Légales — Musée 2046" path="/legal" />
    </section>
  );
}
export default LegalPage;
