// Zero-dependency PDF 1.4 generator for Conforme by Design (max 4 pages — IUT de Bayonne)
import fs from 'node:fs';
import path from 'node:path';

function pdfEscape(str) {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, (ch) => {
      const map = {
        'é': '\\351', 'è': '\\350', 'ê': '\\352', 'ë': '\\353',
        'à': '\\340', 'â': '\\342', 'ù': '\\371', 'û': '\\373',
        'î': '\\356', 'ï': '\\357', 'ô': '\\364', 'ç': '\\347',
        'É': '\\311', 'È': '\\310', 'À': '\\300', 'Ç': '\\307',
        'œ': 'oe', 'Œ': 'OE', '€': 'EUR', '’': "'", '«': '"', '»': '"',
        '–': '-', '—': '-', '•': '-', '°': '\\260', '²': '2', '≤': '<=', '→': '->',
      };
      return map[ch] ?? ' ';
    });
}

const pages = [
  {
    header: 'DOSSIER CONFORME BY DESIGN - IUT DE BAYONNE (PAGE 1/4)',
    title: 'Le Musee des Souvenirs de 2046 - Conformite RGPD',
    lines: [
      'Nuit de l Info 2026 (20e edition) - Synthese juridique et technique verifiable',
      '',
      '1. IDENTIFICATION DU PROJET & ACCES JURY',
      '- Application : Le Musee des Souvenirs de 2046 (React + Vite + TypeScript)',
      '- Depot GitHub public : https://github.com/Erwan-7/musee-2046',
      '- Deploiement Netlify : https://musee-2046.netlify.app',
      '- Mesure d audience publique (sans login) : /stats',
      '- Mentions legales, Confidentialite & Registre Art. 30 : /legal',
      '- Contact responsable RGPD : Erwan (epicardalvarez@gmail.com) - reponse <= 1 mois',
      '',
      '2. ARCHITECTURE PRIVACY BY DESIGN (ARTICLE 25 RGPD)',
      '- ZERO cookie (ni publicitaire, ni analytique, ni technique) depose sur le terminal.',
      '- ZERO adresse IP stockee, ZERO empreinte navigateur (fingerprinting), ZERO localStorage.',
      '- ZERO police Google Fonts et ZERO CDN externe : polices 100% systeme + SVG inline.',
      '- En-tetes HTTP stricts dans netlify.toml :',
      '    Content-Security-Policy: default-src self; font-src self; connect-src self',
      '    Referrer-Policy: no-referrer',
      '    Permissions-Policy: camera=(), microphone=(), geolocation=()',
      '- Synthese vocale (window.speechSynthesis) et bruitages (Web Audio API) 100% locaux.',
    ],
  },
  {
    header: 'DOSSIER CONFORME BY DESIGN - MESURE & PARTAGE (PAGE 2/4)',
    title: 'Mesure d Audience Exemptee CNIL & Visite Temoin',
    lines: [
      '3. MESURE D AUDIENCE MAISON EXEMPTÉE DE CONSENTEMENT (CNIL 2020-091)',
      '- Endpoint serverless : netlify/functions/analytics.mjs (expose sur /api/analytics).',
      '- Donnees transmises : UNIQUEMENT { "path": "/salles", "date": "2026-12-04" }.',
      '- Normalisation stricte : suppression des query strings (?...) et ancres (#...).',
      '- Appel fetch sans identifiant : credentials: "omit". Aucune IP ni User-Agent conserves.',
      '- Finalite unique : statistiques agregees par salle du musee, consultables sur /stats.',
      '',
      'PROTOCOLE EXACT DE VISITE TEMOIN POUR LE JURY :',
      '  1. Ouvrir DevTools -> onglet Network et onglet Application > Cookies (verifier : 0 cookie).',
      '  2. Visiter /galerie-sport, /table-souvenirs ou cliquer sur le bouton Visite Temoin sur /stats.',
      '  3. Verifier dans Network qu aucune requete tierce ne part et que POST /api/analytics',
      '     n envoie que { path, date }.',
      '  4. Actualiser /stats : la visite temoin apparait immediatement dans les compteurs.',
      '',
      '4. DEUX BOUTONS DE PARTAGE SOCIAL SANS TRACEUR (src/components/ShareBar.tsx)',
      '- Bluesky  : lien pur <a href="https://bsky.app/intent/compose?..." rel="noopener noreferrer">',
      '- LinkedIn : lien pur <a href="https://www.linkedin.com/sharing/share-offsite/?..." rel="noopener noreferrer">',
      '- 0 SDK JavaScript, 0 pixel, 0 requete reseau avant clic volontaire de l utilisateur.',
    ],
  },
  {
    header: 'DOSSIER CONFORME BY DESIGN - REGISTRE ART. 30 (PAGE 3/4)',
    title: 'Registre des Activites de Traitement (Article 30 RGPD)',
    lines: [
      '5. REGISTRE DES TRAITEMENTS (MIROIR EXACT DE /legal#registre)',
      '',
      '[Traitement 1] Mesure d audience agregee (/api/analytics)',
      '- Finalite : statistiques de frequentation par salle | Base : Interet legitime (art. 6.1.f)',
      '- Exemption : Deliberation CNIL 2020-091 (art. 82 LIL) | Donnees : path + date UTC uniquement',
      '- Conservation : max 30 jours glissants | Sous-traitant : Netlify, Inc.',
      '',
      '[Traitement 2] Journaux techniques HTTP CDN (securite infrastructure)',
      '- Finalite : disponibilite et protection anti-DDoS | Base : Interet legitime (art. 6.1.f)',
      '- Conservation : 30 jours max | Sous-traitant : Netlify, Inc. (US - DPF UE-US & CCT)',
      '',
      '[Traitement 3] Adaptation IA contextuelle (/api/ai - Casino CGI & Decathlon N4)',
      '- Finalite : indices Croupier & adaptation Debutant/Expert | Base : Service demande (art. 6.1.b)',
      '- Donnees : ID carte/produit + niveau choisi (0 donnee personnelle, 0 journalisation)',
      '- Conservation : 0 jour (RAM ephemere) | Sous-traitant : Netlify (+ Gemini API si cle serveur)',
      '',
      '[Traitement 4] Accessibilite & Jetons de Memoire (0 EUR argent reel)',
      '- Etat React 100% volatil en RAM navigateur, efface a la fermeture de l onglet.',
      '',
      '6. HEBERGEUR & DROITS DES PERSONNES (LCEN + RGPD ART. 15-22)',
      '- Hebergeur : Netlify, Inc., 512 2nd Street, Suite 200, San Francisco, CA 94107, USA.',
      '- Droits d acces/effacement/opposition : epicardalvarez@gmail.com | Recours : CNIL (cnil.fr).',
    ],
  },
  {
    header: 'DOSSIER CONFORME BY DESIGN - AUDIT & SYNERGIES (PAGE 4/4)',
    title: 'Preuves d Audit Technique & Synergie des 5 Defis',
    lines: [
      '7. CHECKLIST DE COHERENCE CODE / DROIT (0 CONTRADICTION)',
      '[OK] 0 police Google Fonts / 0 CDN externe (index.html, src/index.css, netlify.toml)',
      '[OK] 0 cookie / 0 localStorage de pistage (src/services/analytics.ts)',
      '[OK] 2 boutons de partage sans traceur : Bluesky + LinkedIn (src/components/ShareBar.tsx)',
      '[OK] Mesure d audience reelle + /stats public + Visite Temoin (src/pages/StatsPage.tsx)',
      '[OK] Mentions legales LCEN + Confidentialite + Registre Art. 30 (src/pages/LegalPage.tsx)',
      '[OK] Audio Web Audio API (0 Ko) & SpeechSynthesis 100% locaux navigateur',
      '',
      '8. SYNERGIES AVEC LES 4 AUTRES DEFIS PARTENAIRES',
      '- Toyota TPS (Qualite & CI) : GitHub Actions (.github/workflows/ci-tps.yml),',
      '  sonar-project.properties, ESLint strict (0 erreur), Vitest + LCOV, >= 20 commits Kaizen.',
      '- Red Bull (Memoire < 300 Mo) : React.lazy par route, Three.js a la demande, textures procedurales (0 image),',
      '  nettoyage strict des useEffect/timers, moniteur RAM integre dans le bandeau.',
      '- CGI (Casino + IA, 0 EUR reel) : Table des Souvenirs (/table-souvenirs), cartes Vrai/Bluff IA,',
      '  Roulette Temporelle, Web Audio API, badges Croupier, Easter Egg 777, 404 Tapis Vert.',
      '- Decathlon (Produit Cameleon N1-N4) : Galerie Sport (/galerie-sport), metamorphose',
      '  Chaussettes Van Rysel vs Gravel GRVL AF, geometrie SVG, Atelier, Seconde Vie, A11y & IA.',
      '',
      'Fin du dossier reglementaire Conforme by Design (4 pages / 4 max).',
    ],
  },
];

function buildPdf(pageSpecs) {
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  const catalogId = addObj(''); // placeholder 1
  const pagesId = addObj(''); // placeholder 2
  const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

  const pageIds = [];

  for (const spec of pageSpecs) {
    const cmds = [];
    // Header bar
    cmds.push('0.06 0.11 0.17 rg');
    cmds.push('42 790 511 26 re f');
    cmds.push('1 1 1 rg');
    cmds.push(`BT /F2 9 Tf 52 800 Td (${pdfEscape(spec.header)}) Tj ET`);

    // Title
    cmds.push('0.06 0.09 0.16 rg');
    cmds.push(`BT /F2 15 Tf 42 760 Td (${pdfEscape(spec.title)}) Tj ET`);
    cmds.push('0.70 0.45 0.08 RG 1.5 w 42 752 m 553 752 l S');

    // Body lines
    let y = 732;
    for (const line of spec.lines) {
      if (line === '') {
        y -= 10;
        continue;
      }
      const isHeading = /^\d+\.|^\[Traitement|^PROTOCOLE/.test(line);
      const font = isHeading ? '/F2' : '/F1';
      const size = isHeading ? 10.5 : 9.4;
      cmds.push(isHeading ? '0.06 0.35 0.30 rg' : '0.12 0.16 0.22 rg');
      cmds.push(`BT ${font} ${size} Tf 42 ${y} Td (${pdfEscape(line)}) Tj ET`);
      y -= isHeading ? 17 : 15;
    }

    // Footer line
    cmds.push('0.75 0.80 0.85 RG 0.7 w 42 42 m 553 42 l S');
    cmds.push('0.35 0.42 0.50 rg');
    cmds.push(
      `BT /F1 8 Tf 42 28 Td (${pdfEscape('Musee des Souvenirs de 2046 - Nuit de l Info 2026 - Conforme by Design')}) Tj ET`
    );

    const stream = cmds.join('\n');
    const contentId = addObj(`<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((obj, idx) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${idx + 1} 0 obj\n${obj}\nendobj\n`;
  });

  const xrefPos = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}

const outPath = path.resolve('docs/conforme-by-design-dossier.pdf');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
const buffer = buildPdf(pages);
fs.writeFileSync(outPath, buffer);
console.log(`Generated ${outPath} (${buffer.length} bytes, ${pages.length} pages)`);
