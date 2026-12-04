# Le Musée des Souvenirs de 2046 — Nuit de l'Info 2026 (20e édition)

Application web frugale, accessible et **Conforme by Design** combinant le sujet national **« Votre musée des réussites de l'Humanité (2006–2046) »** et **5 défis partenaires** au sein d'une architecture unifiée React + Vite + TypeScript.

---

## Architecture Unifiée (Sujet National + 5 Défis)

| Axe / Défi | Implémentation dans le projet | Route / Fichiers clés |
| --- | --- | --- |
| **Sujet National (2006–2046)** | 4 salles chronologiques (12 archives réelles & visions 2046), **Visite guidée**, restauration de souvenirs floutés par Jetons de Mémoire, schémas SVG purs. | `/`, `/salles`, `src/data/museumData.ts` |
| **CGI — Casino + IA** | **La Table des Souvenirs** : Jetons de Mémoire (0 € réel), jeu de cartes « Vrai 2046 ou Bluff IA » avec Croupier IA, **Roulette Temporelle** personnalisée, sons **Web Audio API** (0 Ko), badges croupier, Easter Egg `777`, page 404 **« Tapis vert : cette archive a sauté »**. | `/table-souvenirs`, `/*`, `src/services/webAudio.ts`, `netlify/functions/ai.mjs` |
| **Decathlon — Produit Caméléon (N1–N4)** | **Galerie Caméléon** comparant les **Chaussettes Van Rysel RCR 500** (layout essentiel : lots, résistance, entretien) et le **Vélo Gravel Van Rysel GRVL AF APEX 1x12** (layout ingénierie : schéma géométrie SVG XS–XL, guide tailles intelligent, Atelier, Seconde Vie, scénarios terrain) + **Niveau 3 Accessibilité** (lecture épurée, AAA, synthèse vocale) + **Niveau 4 IA** (switch Débutant/Expert + tri intelligent des avis). | `/galerie-sport`, `src/data/decathlonProducts.ts`, `src/pages/DecathlonGalleryPage.tsx` |
| **Red Bull — Mémoire < 300 Mo** | Musée 3D Three.js chargé à la demande (import dynamique), textures 100 % procédurales (0 image), zéro librairie UI lourde, zéro police externe, code-splitting `React.lazy` par page, schémas inline SVG, libération GPU/mémoire au démontage (`dispose`), nettoyage strict des `useEffect`/timers/WebAudio/SpeechSynthesis, moniteur RAM intégré. | `src/App.tsx`, `src/services/memoryMonitor.ts`, `vite.config.ts` |
| **Conforme by Design (IUT Bayonne)** | **0 cookie**, **0 IP stockée**, **0 Google Fonts**, **0 SDK social**, CSP `default-src 'self'`, 2 boutons de partage en liens purs (`ShareBar`), compteur d'audience anonyme `{ path, date }` + page publique `/stats` (Visite Témoin), Mentions Légales + Confidentialité + Registre Art. 30 exacts sur `/legal`, et dossier PDF 4 pages. | `/stats`, `/legal`, `netlify/functions/analytics.mjs`, `docs/conforme-by-design-dossier.pdf` |
| **Toyota TPS — Qualité & CI** | Pipeline CI GitHub Actions (`.github/workflows/ci-tps.yml`), configuration SonarCloud (`sonar-project.properties`), ESLint strict, tests Vitest avec rapport `coverage/lcov.info` et commits atomiques réguliers (Kaizen). | `.github/workflows/ci-tps.yml`, `sonar-project.properties` |

---

## Commandes locales

```bash
npm install
npm run dev            # Serveur de développement Vite
npm run lint           # Vérification ESLint stricte (0 erreur)
npm run test           # Suite de tests Vitest
npm run test:coverage  # Tests + rapport coverage/lcov.info pour SonarCloud
npm run build          # Build TypeScript + Vite optimisé
```

---

## Configuration Toyota TPS & Déploiement Netlify

1. **Secrets GitHub** : ajouter `SONAR_TOKEN` dans *Settings → Secrets and variables → Actions* et activer la protection de la branche `main` sur le Quality Gate SonarCloud.
2. **Déploiement Netlify** : connecter le dépôt public `Erwan-7/musee-2046` (`netlify.toml` configure automatiquement le build, les fonctions `/api/analytics` & `/api/ai`, et les en-têtes CSP Privacy by Design). Optionnel : définir `GEMINI_API_KEY` dans les variables d'environnement Netlify (sans cette clé, le moteur IA déterministe prend automatiquement le relais sans erreur).
3. **Dossier RGPD 4 pages** : disponible dans [`docs/conforme-by-design-dossier.pdf`](docs/conforme-by-design-dossier.pdf) (source HTML imprimable dans [`docs/conforme-by-design-dossier.html`](docs/conforme-by-design-dossier.html)).
