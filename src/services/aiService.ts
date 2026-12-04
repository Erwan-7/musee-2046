import type { BluffCard, DecathlonProduct, ProductReview, UserExpertise } from '../types/museum';

export interface AiAdviceResult {
  provider: 'api' | 'moteur-local';
  text: string;
  confidence?: number;
}

/**
 * Unified AI client shared by CGI Casino (Croupier IA / Roulette) and Decathlon Level 4.
 * Calls same-origin `/api/ai` (no third-party client call = Privacy by Design) and degrades
 * transparently to a rich deterministic local engine so the demo never breaks.
 */
async function callAiEndpoint(
  mode: 'casino-hint' | 'roulette-reco' | 'decathlon-adapt',
  payload: Record<string, unknown>,
  fallbackText: string,
  confidence?: number
): Promise<AiAdviceResult> {
  if (typeof fetch === 'function') {
    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, payload }),
        credentials: 'omit',
      });
      if (response.ok) {
        const data = (await response.json()) as { text?: string; provider?: string };
        if (data.text) {
          return {
            provider: data.provider === 'gemini-api' ? 'api' : 'moteur-local',
            text: data.text,
            confidence,
          };
        }
      }
    } catch {
      // Deterministic local engine takes over silently
    }
  }

  return {
    provider: 'moteur-local',
    text: fallbackText,
    confidence,
  };
}

export function getCasinoCroupierHint(card: BluffCard): Promise<AiAdviceResult> {
  const signal = card.confidenceBase >= 65 ? 'signal historique fort' : 'indice ambigu à vérifier';
  const fallback = `${card.aiHint} (Indice de vraisemblance IA : ${card.confidenceBase}% — ${signal}).`;
  return callAiEndpoint(
    'casino-hint',
    {
      cardId: card.id,
      year: card.year,
      confidenceBase: card.confidenceBase,
      aiHint: card.aiHint,
    },
    fallback,
    card.confidenceBase
  );
}

export function getRouletteRecommendation(
  mood: string,
  targetLabel: string
): Promise<AiAdviceResult> {
  const moodAdvice: Record<string, string> = {
    curieux: 'Privilégiez la comparaison entre avancées réelles (2006–2026) et projections sobres de 2046.',
    ingenieur: 'Concentrez-vous sur les schémas techniques, la réparabilité et les courbes de rendement.',
    joueur: 'Misez prudemment 15 jetons sur les archives 2030–2046 où les hallucinations IA sont plus subtiles.',
  };
  const base = moodAdvice[mood] ?? moodAdvice.curieux;
  const fallback = `Itinéraire IA (${mood}) → ${targetLabel}. ${base}`;
  return callAiEndpoint('roulette-reco', { mood, targetLabel }, fallback);
}

export function getDecathlonAiSynthesis(
  product: DecathlonProduct,
  expertise: UserExpertise
): Promise<AiAdviceResult> {
  const fallback =
    expertise === 'expert'
      ? `Synthèse IA Expert (${product.name}) : ${product.expertPitch}`
      : `Synthèse IA Débutant (${product.name}) : ${product.beginnerPitch}`;
  return callAiEndpoint(
    'decathlon-adapt',
    { productId: product.id, productName: product.name, expertise },
    fallback
  );
}

/**
 * Decathlon Niveau 4 — Smart Review Sorting by User Profile (Beginner vs Expert)
 */
export function sortReviewsByExpertise(
  reviews: ProductReview[],
  expertise: UserExpertise
): ProductReview[] {
  return [...reviews].sort((a, b) => {
    const aMatch = a.profile === expertise ? 1 : 0;
    const bMatch = b.profile === expertise ? 1 : 0;
    if (aMatch !== bMatch) return bMatch - aMatch;
    if (a.verified !== b.verified) return a.verified ? -1 : 1;
    return b.rating - a.rating;
  });
}
