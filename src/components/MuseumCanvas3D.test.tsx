import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { MemoryTokensProvider } from '../context/MemoryTokensContext';
import { MuseumCanvas3D } from './MuseumCanvas3D';

describe('MuseumCanvas3D (Real-time 3D Canvas Museum)', () => {
  it('renders 3D canvas viewport, HUD counters, curator story, and teleportation controls', () => {
    render(
      <MemoryRouter>
        <AccessibilityProvider>
          <MemoryTokensProvider>
            <MuseumCanvas3D initialHall="entrance" />
          </MemoryTokensProvider>
        </AccessibilityProvider>
      </MemoryRouter>
    );

    expect(screen.getByLabelText(/Vue 3D interactive à la première personne/i)).toBeInTheDocument();
    expect(screen.getByText(/Orbes 3D : 0 \/ 6/i)).toBeInTheDocument();

    // Teleport to Salle IV (2046)
    fireEvent.click(screen.getByRole('button', { name: /Salle IV \(2046\)/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Téléporté vers : Salle IV/i);
    expect(screen.getByText(/Voici le cœur du palais : 2037–2046/i)).toBeInTheDocument();
  });
});
