import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

describe('App integration (Musée des Souvenirs de 2046)', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
  });

  it('renders home portal, accessibility controls, and keyboard 777 jackpot easter egg', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Le Musée des Souvenirs de 2046/i })).toBeInTheDocument();
    });
    expect(screen.getByText(/PLAN INTERACTIF DU PALAIS/i)).toBeInTheDocument();

    // Test Accessibility ribbon controls (Decathlon Level 3)
    const cleanBtn = screen.getByRole('button', { name: /Lecture épurée/i });
    fireEvent.click(cleanBtn);
    expect(document.documentElement.dataset.reading).toBe('clean');

    const aaaBtn = screen.getByRole('button', { name: /Contraste AAA/i });
    fireEvent.click(aaaBtn);
    expect(document.documentElement.dataset.contrast).toBe('aaa');

    const bigTextBtn = screen.getByRole('button', { name: 'A++' });
    fireEvent.click(bigTextBtn);
    expect(document.documentElement.style.getPropertyValue('--font-scale')).toBe('1.3');

    // Trigger hidden keyboard 777 Easter Egg
    fireEvent.keyDown(window, { key: '7' });
    fireEvent.keyDown(window, { key: '7' });
    fireEvent.keyDown(window, { key: '7' });

    await waitFor(() => {
      expect(screen.getByText(/JACKPOT 777 DÉBLOQUÉ/i)).toBeInTheDocument();
    });
  });
});
