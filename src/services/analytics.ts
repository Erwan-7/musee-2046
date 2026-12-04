import type { AnalyticsEntry, AnalyticsSnapshot } from '../types/museum';

/**
 * Conforme by Design (IUT de Bayonne) — Privacy-by-Design Audience Measurement
 * Records ONLY { path, date (YYYY-MM-DD) }.
 * ZERO cookies, ZERO IP address stored, ZERO User-Agent/fingerprint, ZERO third-party script.
 * Exempted from CNIL consent requirement (art. 82 LIL / délibération CNIL 2020-091).
 */

const memoryStore: {
  totalVisits: number;
  byPath: Record<string, number>;
  byDate: Record<string, number>;
  lastRecorded: AnalyticsEntry | null;
} = {
  totalVisits: 0,
  byPath: {},
  byDate: {},
  lastRecorded: null,
};

export function normalizePath(rawPath: string): string {
  const cleaned = rawPath.split('?')[0].split('#')[0].trim();
  if (!cleaned || cleaned === '/') return '/';
  return cleaned.startsWith('/') ? cleaned.replace(/\/+$/, '') : `/${cleaned.replace(/\/+$/, '')}`;
}

export function getTodayUtcDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function recordLocally(entry: AnalyticsEntry): void {
  memoryStore.totalVisits += 1;
  memoryStore.byPath[entry.path] = (memoryStore.byPath[entry.path] ?? 0) + 1;
  memoryStore.byDate[entry.date] = (memoryStore.byDate[entry.date] ?? 0) + 1;
  memoryStore.lastRecorded = entry;
}

export function getLocalSnapshot(): AnalyticsSnapshot {
  return {
    totalVisits: memoryStore.totalVisits,
    byPath: { ...memoryStore.byPath },
    byDate: { ...memoryStore.byDate },
    lastRecorded: memoryStore.lastRecorded,
    source: 'local-session',
  };
}

export function resetLocalAnalytics(): void {
  memoryStore.totalVisits = 0;
  memoryStore.byPath = {};
  memoryStore.byDate = {};
  memoryStore.lastRecorded = null;
}

export async function recordPageVisit(rawPath: string): Promise<AnalyticsEntry> {
  const entry: AnalyticsEntry = {
    path: normalizePath(rawPath),
    date: getTodayUtcDate(),
  };

  recordLocally(entry);

  if (typeof fetch === 'function') {
    try {
      await fetch('/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
        credentials: 'omit',
      });
    } catch {
      // Local session store already captured the visit gracefully when offline/dev
    }
  }

  return entry;
}

export async function fetchAnalyticsSnapshot(): Promise<AnalyticsSnapshot> {
  if (typeof fetch === 'function') {
    try {
      const response = await fetch('/api/analytics', {
        method: 'GET',
        credentials: 'omit',
      });
      if (response.ok) {
        const data = (await response.json()) as Partial<AnalyticsSnapshot>;
        if (typeof data.totalVisits === 'number' && data.byPath && data.byDate) {
          return {
            totalVisits: data.totalVisits,
            byPath: data.byPath,
            byDate: data.byDate,
            lastRecorded: data.lastRecorded ?? memoryStore.lastRecorded,
            source: 'api',
          };
        }
      }
    } catch {
      // Fall back to local in-memory counters
    }
  }
  return getLocalSnapshot();
}
