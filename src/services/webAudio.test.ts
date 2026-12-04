import { afterEach, describe, expect, it, vi } from 'vitest';
import { closeAudioContext, playCasinoSound } from './webAudio';
import { RED_BULL_BUDGET_MB, readMemorySnapshot } from './memoryMonitor';

describe('webAudio & memoryMonitor services', () => {
  afterEach(() => {
    closeAudioContext();
    vi.restoreAllMocks();
  });

  it('returns false when muted and plays all 6 synthesized sounds with AudioContext', () => {
    expect(playCasinoSound('chip', true)).toBe(false);

    const start = vi.fn();
    const stop = vi.fn();
    const connect = vi.fn();
    const close = vi.fn();
    const resume = vi.fn();

    class FakeAudioContext {
      state = 'suspended';
      currentTime = 0;
      destination = {};
      resume = resume;
      close = close;
      createOscillator() {
        return {
          type: 'sine',
          frequency: { setValueAtTime: vi.fn() },
          connect,
          start,
          stop,
        };
      }
      createGain() {
        return {
          gain: {
            setValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn(),
          },
          connect,
        };
      }
    }

    vi.stubGlobal('AudioContext', FakeAudioContext);

    expect(playCasinoSound('chip', false)).toBe(true);
    expect(playCasinoSound('card', false)).toBe(true);
    expect(playCasinoSound('spin', false)).toBe(true);
    expect(playCasinoSound('win', false)).toBe(true);
    expect(playCasinoSound('bluff', false)).toBe(true);
    expect(playCasinoSound('jackpot', false)).toBe(true);
    expect(resume).toHaveBeenCalled();
    expect(start).toHaveBeenCalled();

    closeAudioContext();
    expect(close).toHaveBeenCalled();
  });

  it('reads memory snapshot cleanly with and without performance.memory', () => {
    const fallbackSnap = readMemorySnapshot();
    expect(fallbackSnap.budgetMB).toBe(RED_BULL_BUDGET_MB);
    expect(fallbackSnap.withinBudget).toBe(true);

    Object.defineProperty(performance, 'memory', {
      configurable: true,
      value: {
        usedJSHeapSize: 42 * 1024 * 1024,
        jsHeapSizeLimit: 2048 * 1024 * 1024,
        totalJSHeapSize: 64 * 1024 * 1024,
      },
    });

    const realSnap = readMemorySnapshot();
    expect(realSnap.usedMB).toBe(42);
    expect(realSnap.withinBudget).toBe(true);
    expect(realSnap.label).toContain('42.0 Mo');
  });
});
