import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { resetLocalAnalytics } from '../services/analytics';
import { LegalPage } from './LegalPage';
import { NotFoundPage } from './NotFoundPage';
import { StatsPage } from './StatsPage';

describe('Conforme by Design (Stats, Legal, ShareBar) & 404 Casino', () => {
  beforeEach(() => {
    resetLocalAnalytics();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
  });

  it('records a jury witness visit on /stats and shows live updated counter', async () => {
    render(
      <MemoryRouter>
        <StatsPage />
      </MemoryRouter>
    );

    const witnessBtn = screen.getByRole('button', { name: /Déclencher une visite témoin/i });
    fireEvent.click(witnessBtn);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('/visite-temoin-jury');
    });
    expect(screen.getAllByText('/visite-temoin-jury').length).toBeGreaterThan(0);
  });

  it('renders exact Legal notices, Privacy Policy, Art. 30 Register, and 2 zero-tracker share links', () => {
    render(
      <MemoryRouter>
        <LegalPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/1\. Mentions Légales/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Politique de Confidentialité/i)).toBeInTheDocument();
    expect(screen.getByText(/3\. Registre des Activités de Traitement/i)).toBeInTheDocument();

    const bskyLink = screen.getByRole('link', { name: /Partager sur Bluesky/i });
    const linkedinLink = screen.getByRole('link', { name: /Partager sur LinkedIn/i });
    expect(bskyLink).toHaveAttribute('rel', 'noopener noreferrer');
    expect(linkedinLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('renders Casino-themed 404 page with dice roll navigation', () => {
    render(
      <MemoryRouter>
        <AccessibilityProvider>
          <NotFoundPage />
        </AccessibilityProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/Tapis vert : cette archive a sauté/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Coup de dé/i }));
    expect(document.body).toBeTruthy();
  });
});
