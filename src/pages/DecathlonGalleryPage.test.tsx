import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { DecathlonGalleryPage } from './DecathlonGalleryPage';
import { recommendBikeSize } from '../data/decathlonProducts';

describe('DecathlonGalleryPage (Caméléon Levels 1–4)', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
  });

  it('calculates recommended gravel frame sizes accurately', () => {
    expect(recommendBikeSize(160)).toBe('XS');
    expect(recommendBikeSize(170)).toBe('S');
    expect(recommendBikeSize(178)).toBe('M');
    expect(recommendBikeSize(185)).toBe('L');
    expect(recommendBikeSize(195)).toBe('XL');
  });

  it('morphs UI between Gravel Van Rysel (technical) and Chaussettes RCR 500 (simple) and switches AI expertise', async () => {
    render(
      <MemoryRouter>
        <AccessibilityProvider>
          <DecathlonGalleryPage />
        </AccessibilityProvider>
      </MemoryRouter>
    );

    // Defaults to Gravel Van Rysel (technical layout)
    await waitFor(() => {
      expect(screen.getByText(/Mode Caméléon : INGÉNIERIE AVANCÉE/i)).toBeInTheDocument();
    });
    expect(screen.getAllByText(/ATELIER DECATHLON/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/SECONDE VIE/i).length).toBeGreaterThan(0);

    // Adjust rider height slider -> changes recommended size
    const slider = screen.getByLabelText(/Votre taille en centimètres/i);
    fireEvent.change(slider, { target: { value: '192' } });
    expect(screen.getByText(/Taille conseillée : XL/i)).toBeInTheDocument();

    // Switch AI profile to Expert (Level 4)
    fireEvent.click(screen.getByRole('button', { name: 'Profil Expert' }));
    await waitFor(() => {
      expect(screen.getByText(/MODE EXPERT TECHNIQUE/i)).toBeInTheDocument();
    });

    // Switch to Everyday Socks (simple layout)
    fireEvent.click(screen.getByRole('tab', { name: /Chaussettes RCR 500/i }));
    expect(screen.getByText(/Mode Caméléon : ESSENTIEL RAPIDE/i)).toBeInTheDocument();
    expect(screen.getByText(/Composez votre lot en un clic/i)).toBeInTheDocument();

    // Select a pack and confirm selection
    fireEvent.click(screen.getByRole('button', { name: /Lot de 5 paires/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sélectionner Lot de 5 paires/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Lot de 5 paires/i);
  });
});
