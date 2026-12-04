// Netlify Function: Privacy-by-Design Audience Measurement (Conforme by Design — Bayonne)
// Stores ONLY { path, date } — ZERO IP, ZERO cookies, ZERO User-Agent, ZERO fingerprinting.

const globalMemory = globalThis.__MUSEE_2046_ANALYTICS__ ?? {
  totalVisits: 0,
  byPath: {},
  byDate: {},
  lastRecorded: null,
};
globalThis.__MUSEE_2046_ANALYTICS__ = globalMemory;

function normalizePath(raw) {
  if (typeof raw !== 'string') return '/';
  const cleaned = raw.split('?')[0].split('#')[0].trim().slice(0, 120);
  if (!cleaned || cleaned === '/') return '/';
  return cleaned.startsWith('/') ? cleaned.replace(/\/+$/, '') : `/${cleaned.replace(/\/+$/, '')}`;
}

function normalizeDate(raw) {
  if (typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw;
  }
  return new Date().toISOString().slice(0, 10);
}

const HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Privacy-Policy': 'no-ip-no-cookie-no-fingerprint',
};

export async function handler(event) {
  if (event.httpMethod === 'POST') {
    let payload = {};
    try {
      payload = JSON.parse(event.body || '{}');
    } catch {
      return {
        statusCode: 400,
        headers: HEADERS,
        body: JSON.stringify({ error: 'JSON invalide' }),
      };
    }

    const entry = {
      path: normalizePath(payload.path),
      date: normalizeDate(payload.date),
    };

    globalMemory.totalVisits += 1;
    globalMemory.byPath[entry.path] = (globalMemory.byPath[entry.path] || 0) + 1;
    globalMemory.byDate[entry.date] = (globalMemory.byDate[entry.date] || 0) + 1;
    globalMemory.lastRecorded = entry;

    return {
      statusCode: 201,
      headers: HEADERS,
      body: JSON.stringify({ ok: true, recorded: entry }),
    };
  }

  if (event.httpMethod === 'GET') {
    return {
      statusCode: 200,
      headers: HEADERS,
      body: JSON.stringify({
        ...globalMemory,
        source: 'api',
      }),
    };
  }

  return {
    statusCode: 405,
    headers: HEADERS,
    body: JSON.stringify({ error: 'Méthode non autorisée' }),
  };
}
