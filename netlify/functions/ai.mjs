// Netlify Function: Unified AI Proxy (CGI Casino Croupier + Decathlon Level 4 Expert/Beginner)
// Uses GEMINI_API_KEY if configured in Netlify env vars, with an instant deterministic fallback
// so the live demo NEVER fails before the jury.

const HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function deterministicReply(body) {
  const { mode, payload } = body || {};

  if (mode === 'casino-hint') {
    const confidence = Number(payload?.confidenceBase ?? 62);
    return {
      provider: 'fallback-deterministic',
      text:
        payload?.aiHint ||
        `Indice Croupier IA : probabilité estimée à ${confidence}% selon la cohérence technologique 2006–2046.`,
      confidence,
    };
  }

  if (mode === 'roulette-reco') {
    const mood = String(payload?.mood || 'curieux');
    return {
      provider: 'fallback-deterministic',
      text: `Parcours IA conseillé (profil « ${mood} ») : commencez par la salle tirée à la Roulette Temporelle, puis testez un bluff mémoire pour doubler vos jetons.`,
    };
  }

  if (mode === 'decathlon-adapt') {
    const expertise = payload?.expertise === 'expert' ? 'expert' : 'beginner';
    const name = String(payload?.productName || 'équipement sportif');
    return {
      provider: 'fallback-deterministic',
      text:
        expertise === 'expert'
          ? `Analyse IA Expert (${name}) : focus tolérances mécaniques, rendement énergétique, maintenance Atelier et compatibilité composants.`
          : `Synthèse IA Débutant (${name}) : confort immédiat, prise en main intuitive et fiabilité durable sans jargon technique.`,
    };
  }

  return {
    provider: 'fallback-deterministic',
    text: 'Assistant IA du Musée 2046 prêt.',
  };
}

export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: HEADERS,
      body: JSON.stringify({ error: 'POST requis' }),
    };
  }

  let body = {};
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return {
      statusCode: 400,
      headers: HEADERS,
      body: JSON.stringify({ error: 'JSON invalide' }),
    };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 200,
      headers: HEADERS,
      body: JSON.stringify(deterministicReply(body)),
    };
  }

  try {
    const prompt = `Réponds en français en 2 phrases concises et utiles. Contexte: ${JSON.stringify(body).slice(0, 600)}`;
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!res.ok) {
      return {
        statusCode: 200,
        headers: HEADERS,
        body: JSON.stringify(deterministicReply(body)),
      };
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) {
      return {
        statusCode: 200,
        headers: HEADERS,
        body: JSON.stringify(deterministicReply(body)),
      };
    }

    return {
      statusCode: 200,
      headers: HEADERS,
      body: JSON.stringify({ provider: 'gemini-api', text }),
    };
  } catch {
    return {
      statusCode: 200,
      headers: HEADERS,
      body: JSON.stringify(deterministicReply(body)),
    };
  }
}
