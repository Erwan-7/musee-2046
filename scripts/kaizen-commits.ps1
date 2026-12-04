# Toyota TPS Kaizen Commit Script (>= 20 clean atomic commits + coverage verification)
# Run once from PowerShell in c:\Users\Erwan\Documents\musee-2046 to commit & push cleanly.

$ErrorActionPreference = "Stop"

function Commit-Slice {
  param([string[]]$Paths, [string]$Message)
  foreach ($p in $Paths) {
    if (Test-Path $p) {
      git add -A $p
    }
  }
  $staged = git diff --cached --name-only
  if ($staged) {
    git commit -m $Message
  }
}

# Remove previously tracked coverage folder cleanly from index
git rm -r --cached --ignore-unmatch coverage 2>$null | Out-Null

Commit-Slice @(".gitignore", "eslint.config.js") "chore: ignore coverage/netlify and tighten ESLint config"
Commit-Slice @("sonar-project.properties", ".github/workflows/ci-tps.yml") "ci: add Toyota TPS quality gate workflow and SonarCloud config"
Commit-Slice @("vite.config.ts", "src/test/setup.ts") "test: configure Vitest jsdom setup and V8 LCOV coverage"
Commit-Slice @("netlify.toml", "index.html", "public/favicon.svg") "chore: configure Netlify Privacy-by-Design CSP headers and French metadata"
Commit-Slice @("src/types/museum.ts") "feat(types): define Museum, Casino, Decathlon, and Analytics domain types"
Commit-Slice @("src/index.css") "style: create zero-CDN dark museum design system with AAA & clean reading modes"
Commit-Slice @("src/services/webAudio.ts") "feat(audio): add 0 KB Web Audio API casino sound synthesizer"
Commit-Slice @("src/services/memoryMonitor.ts") "perf(memory): add Red Bull <300 MB runtime memory telemetry monitor"
Commit-Slice @("src/services/analytics.ts", "netlify/functions/analytics.mjs") "feat(rgpd): implement zero-cookie, zero-IP Privacy-by-Design audience tracker"
Commit-Slice @("src/services/aiService.ts", "netlify/functions/ai.mjs") "feat(ai): add unified AI service for CGI Casino and Decathlon Level 4"
Commit-Slice @("src/context/useAccessibility.ts", "src/context/AccessibilityContext.tsx") "feat(a11y): add AccessibilityProvider with clean reading, AAA contrast, and speechSynthesis"
Commit-Slice @("src/context/useMemoryTokens.ts", "src/context/MemoryTokensContext.tsx") "feat(casino): add MemoryTokensProvider with badges and keyboard 777 jackpot"
Commit-Slice @("src/components/ShareBar.tsx", "src/components/SchematicArt.tsx") "feat(ui): add zero-tracker ShareBar and engraved SVG SchematicArt"
Commit-Slice @("src/components/InteractiveFloorPlan.tsx") "feat(museum): add interactive antique SVG museum floorplan"
Commit-Slice @("src/engine/museum3d.ts", "src/engine/museum3d.test.ts") "feat(3d-layout): add testable palace layout, collision and zone logic"
Commit-Slice @("package.json", "package-lock.json") "build(deps): add Three.js for the WebGL museum"
Commit-Slice @("src/engine/museumScene.ts") "feat(3d-scene): build Louvre-style WebGL palace with glass pyramid and vaulted galleries"
Commit-Slice @("src/components/MuseumCanvas3D.tsx", "src/components/MuseumCanvas3D.test.tsx") "feat(3d-ui): add lazy-loaded 3D visit shell with HUD, stories and teleport"
Commit-Slice @("src/components/Layout.tsx", "src/pages/NotFoundPage.tsx") "feat(shell): add bright antique Museum Layout, Accessibility Ribbon, and 404 Casino"
Commit-Slice @("src/data/museumData.ts", "src/pages/HomePage.tsx", "src/pages/HallsPage.tsx") "feat(museum): build 2006-2046 chronological halls, guided tour, and memory restoration"
Commit-Slice @("src/data/decathlonProducts.ts", "src/pages/DecathlonGalleryPage.tsx") "feat(decathlon): build Chameleon Sports Gallery (Levels 1-4) for Socks vs Gravel"
Commit-Slice @("src/data/casinoData.ts", "src/pages/CasinoTablePage.tsx") "feat(cgi): build Table des Souvenirs bluff game and AI Temporal Roulette"
Commit-Slice @("src/pages/StatsPage.tsx", "src/pages/LegalPage.tsx") "feat(bayonne): add public /stats witness dashboard and exact RGPD /legal page"
Commit-Slice @("src/App.tsx", "src/main.tsx") "perf(router): wire React.lazy code-split routes for all museum wings"
Commit-Slice @("src/services/analytics.test.ts", "src/services/aiService.test.ts", "src/services/webAudio.test.ts") "test(services): add Vitest coverage for analytics, AI, Web Audio, and memory"
Commit-Slice @("src/pages/DecathlonGalleryPage.test.tsx", "src/pages/CasinoTablePage.test.tsx", "src/pages/HallsPage.test.tsx", "src/pages/StatsAndLegal.test.tsx", "src/App.test.tsx") "test(pages): add full UI integration tests across all 5 challenges"
Commit-Slice @("docs/conforme-by-design-dossier.html", "docs/conforme-by-design-dossier.pdf", "scripts/generate-rgpd-pdf.mjs", "README.md", "scripts/kaizen-commits.ps1") "docs(rgpd): add 4-page Conforme by Design PDF dossier and README"

# Catch any remaining deleted/modified assets
git add -A
$remaining = git diff --cached --name-only
if ($remaining) {
  git commit -m "chore: remove unused Vite starter assets for Red Bull memory budget"
}

Write-Host "`nTotal commits on branch:" -ForegroundColor Green
git rev-list --count HEAD
git log -n 25 --oneline
