import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { MemoryTokensProvider } from './context/MemoryTokensContext';

// Route-level code splitting with React.lazy (Red Bull < 300 Mo RAM optimization)
const HomePage = lazy(() => import('./pages/HomePage'));
const HallsPage = lazy(() => import('./pages/HallsPage'));
const CasinoTablePage = lazy(() => import('./pages/CasinoTablePage'));
const DecathlonGalleryPage = lazy(() => import('./pages/DecathlonGalleryPage'));
const StatsPage = lazy(() => import('./pages/StatsPage'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

export function AppRoutes() {
  return (
    <Layout>
      <Suspense
        fallback={
          <div className="card" role="status" aria-live="polite">
            Chargement de la salle du musée…
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/salles" element={<HallsPage />} />
          <Route path="/table-souvenirs" element={<CasinoTablePage />} />
          <Route path="/galerie-sport" element={<DecathlonGalleryPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/legal" element={<LegalPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}

export function App() {
  return (
    <AccessibilityProvider>
      <MemoryTokensProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </MemoryTokensProvider>
    </AccessibilityProvider>
  );
}

export default App;
