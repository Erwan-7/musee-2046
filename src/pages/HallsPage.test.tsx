import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { MemoryTokensProvider } from '../context/MemoryTokensContext';
import { HallsPage } from './HallsPage';

describe('HallsPage (Chronological Museum 2006–2046)', () => {
  it('filters halls, searches exhibits, runs guided tour, and restores fading memories', () => {
    render(
      <MemoryRouter initialEntries={['/salles']}>
        <AccessibilityProvider>
          <MemoryTokensProvider>
            <HallsPage />
          </MemoryTokensProvider>
        </AccessibilityProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/Les Salles des Réussites Humaines/i)).toBeInTheDocument();

    // Launch Guided Tour and step forward
    fireEvent.click(screen.getByRole('button', { name: /Lancer la visite guidée/i }));
    expect(screen.getByText(/VISITE GUIDÉE • ÉTAPE 1 \/ 12/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Archive suivante/i }));
    expect(screen.getByText(/VISITE GUIDÉE • ÉTAPE 2 \/ 12/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Quitter la visite guidée/i }));

    // Filter by Hall IV (2037–2046)
    fireEvent.click(screen.getByRole('tab', { name: /Salle IV/i }));
    expect(screen.getAllByText(/Mémorial Optique en Verre/i).length).toBeGreaterThan(0);

    // Restore a fading exhibit using Memory Tokens
    const restoreBtn = screen.getAllByRole('button', { name: /Restaurer l’archive/i })[0];
    fireEvent.click(restoreBtn);
    expect(screen.getByRole('status')).toHaveTextContent(/restaurée durablement/i);

    // Click year 2006 on interactive timeline to open inspection cartel & stamp passport
    fireEvent.click(screen.getByRole('button', { name: /^2006/i }));
    expect(screen.getByText(/CARTEL D’INSPECTION/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Tamponner mon passeport/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/\+10 Jetons de Mémoire/i);
    fireEvent.click(screen.getByRole('button', { name: /Fermer le cartel/i }));

    // Search exhibits
    fireEvent.click(screen.getByRole('tab', { name: /Toutes les salles/i }));
    const searchInput = screen.getByRole('searchbox');
    fireEvent.change(searchInput, { target: { value: 'CRISPR' } });
    expect(screen.getAllByText(/Ciseaux Moléculaires CRISPR-Cas9/i).length).toBeGreaterThan(0);
  });
});
