import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BLUFF_CARDS } from '../data/casinoData';
import { DECATHLON_PRODUCTS } from '../data/decathlonProducts';
import {
  getCasinoCroupierHint,
  getDecathlonAiSynthesis,
  getRouletteRecommendation,
  sortReviewsByExpertise,
} from './aiService';

describe('aiService (CGI Casino + Decathlon Level 4)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('falls back cleanly to local deterministic engine when /api/ai is unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network')));

    const hint = await getCasinoCroupierHint(BLUFF_CARDS[0]);
    expect(hint.provider).toBe('moteur-local');
    expect(hint.text).toContain('86%');

    const roulette = await getRouletteRecommendation('ingenieur', 'Salle I');
    expect(roulette.provider).toBe('moteur-local');
    expect(roulette.text).toContain('Salle I');

    const decathlon = await getDecathlonAiSynthesis(DECATHLON_PRODUCTS[1], 'expert');
    expect(decathlon.provider).toBe('moteur-local');
    expect(decathlon.text).toContain('Expert');
  });

  it('uses server API text when /api/ai returns a valid response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ provider: 'gemini-api', text: 'Réponse LLM serveur.' }),
      })
    );

    const res = await getDecathlonAiSynthesis(DECATHLON_PRODUCTS[0], 'beginner');
    expect(res.provider).toBe('api');
    expect(res.text).toBe('Réponse LLM serveur.');
  });

  it('sorts Decathlon customer reviews prioritizing matching expertise profile', () => {
    const gravel = DECATHLON_PRODUCTS[1];
    const expertSorted = sortReviewsByExpertise(gravel.reviews, 'expert');
    expect(expertSorted[0].profile).toBe('expert');

    const beginnerSorted = sortReviewsByExpertise(gravel.reviews, 'beginner');
    expect(beginnerSorted[0].profile).toBe('beginner');
  });
});
