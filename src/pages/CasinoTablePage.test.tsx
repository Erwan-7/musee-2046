import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { MemoryTokensProvider } from '../context/MemoryTokensContext';
import { CasinoTablePage } from './CasinoTablePage';

describe('CasinoTablePage (CGI Casino + AI + Web Audio)', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
  });

  it('lets the player ask the AI Croupier, bet on a bluff card, advance cards, spin Roulette, and unlock Jackpot 777', async () => {
    render(
      <MemoryRouter>
        <AccessibilityProvider>
          <MemoryTokensProvider>
            <CasinoTablePage />
          </MemoryTokensProvider>
        </AccessibilityProvider>
      </MemoryRouter>
    );

    // Ask AI Croupier hint
    fireEvent.click(screen.getByRole('button', { name: /Demander l’avis du Croupier IA/i }));
    await waitFor(() => {
      expect(screen.getByText(/Croupier IA/i)).toBeInTheDocument();
    });

    // Change stake and guess authentic on Card 1 (CRISPR -> authentic)
    fireEvent.click(screen.getByRole('button', { name: /Miser 35 jetons/i }));
    fireEvent.click(screen.getByRole('button', { name: /Archive Authentique/i }));
    expect(screen.getByText(/Gagné ! \+35 Jetons de Mémoire/i)).toBeInTheDocument();

    // Advance to Card 2 (Wi-Fi 9 teleportation -> bluff) and guess wrongly to verify floor/loss branch
    fireEvent.click(screen.getByRole('button', { name: /Tirer la carte suivante/i }));
    fireEvent.click(screen.getByRole('button', { name: /Archive Authentique/i }));
    expect(screen.getByText(/Piégé par le bluff/i)).toBeInTheDocument();

    // Spin Temporal Roulette
    fireEvent.click(screen.getByRole('button', { name: /Profil : Ingénieur/i }));
    fireEvent.click(screen.getByRole('button', { name: /Lancer la Roulette Temporelle/i }));
    await waitFor(() => {
      expect(screen.getByText(/Destination tirée/i)).toBeInTheDocument();
    });

    // Trigger Jackpot 777
    fireEvent.click(screen.getByRole('button', { name: /Clin d’œil 777/i }));
    expect(screen.getByText(/Jackpot 777 actif/i)).toBeInTheDocument();
  });
});
