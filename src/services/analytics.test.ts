import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fetchAnalyticsSnapshot,
  getLocalSnapshot,
  normalizePath,
  recordPageVisit,
  resetLocalAnalytics,
} from './analytics';

describe('analytics service (Privacy by Design)', () => {
  beforeEach(() => {
    resetLocalAnalytics();
    vi.restoreAllMocks();
  });

  it('normalizes paths by stripping query strings, hashes, and trailing slashes', () => {
    expect(normalizePath('/')).toBe('/');
    expect(normalizePath('')).toBe('/');
    expect(normalizePath('/salles/?salle=communs#top')).toBe('/salles');
    expect(normalizePath('galerie-sport/')).toBe('/galerie-sport');
  });

  it('records only { path, date } locally and via POST with credentials omit', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    vi.stubGlobal('fetch', fetchMock);

    const entry = await recordPageVisit('/galerie-sport?ref=test');
    expect(entry.path).toBe('/galerie-sport');
    expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    const snap = getLocalSnapshot();
    expect(snap.totalVisits).toBe(1);
    expect(snap.byPath['/galerie-sport']).toBe(1);

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/analytics',
      expect.objectContaining({
        method: 'POST',
        credentials: 'omit',
      })
    );
  });

  it('returns API snapshot when /api/analytics responds, otherwise falls back locally', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          totalVisits: 42,
          byPath: { '/': 20, '/stats': 22 },
          byDate: { '2026-12-04': 42 },
          lastRecorded: { path: '/stats', date: '2026-12-04' },
        }),
      })
    );

    const apiSnap = await fetchAnalyticsSnapshot();
    expect(apiSnap.source).toBe('api');
    expect(apiSnap.totalVisits).toBe(42);

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    await recordPageVisit('/visite-temoin-jury');
    const fallbackSnap = await fetchAnalyticsSnapshot();
    expect(fallbackSnap.source).toBe('local-session');
    expect(fallbackSnap.byPath['/visite-temoin-jury']).toBe(1);
  });
});
