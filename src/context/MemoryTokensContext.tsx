import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { playCasinoSound } from '../services/webAudio';
import { useAccessibility } from './useAccessibility';
import { INITIAL_TOKENS, MemoryTokensContext } from './useMemoryTokens';
import type { CroupierBadge } from './useMemoryTokens';

export function MemoryTokensProvider({ children }: { children: ReactNode }) {
  const { muted } = useAccessibility();
  const [tokens, setTokens] = useState<number>(INITIAL_TOKENS);
  const [restoredIds, setRestoredIds] = useState<string[]>(['osm-2006', 'mrna-2020']);
  const [bluffWins, setBluffWins] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [jackpotUnlocked, setJackpotUnlocked] = useState<boolean>(false);

  const addTokens = useCallback(
    (amount: number) => {
      if (amount <= 0) return;
      setTokens((prev) => prev + amount);
      playCasinoSound('chip', muted);
    },
    [muted]
  );

  const spendTokens = useCallback(
    (amount: number) => {
      if (amount <= 0) return true;
      let ok = false;
      setTokens((prev) => {
        if (prev >= amount) {
          ok = true;
          return prev - amount;
        }
        return prev;
      });
      if (ok) playCasinoSound('chip', muted);
      return ok;
    },
    [muted]
  );

  const restoreExhibit = useCallback(
    (exhibitId: string, cost: number) => {
      if (restoredIds.includes(exhibitId)) return true;
      if (tokens < cost) return false;
      setTokens((prev) => prev - cost);
      setRestoredIds((prev) => (prev.includes(exhibitId) ? prev : [...prev, exhibitId]));
      playCasinoSound('win', muted);
      return true;
    },
    [muted, restoredIds, tokens]
  );

  const recordBluffResult = useCallback(
    (won: boolean, stake: number) => {
      if (won) {
        const nextStreak = streak + 1;
        const multiplier = nextStreak >= 3 ? 2 : 1;
        const delta = stake * multiplier;
        setTokens((prev) => prev + delta);
        setBluffWins((prev) => prev + 1);
        setStreak(nextStreak);
        playCasinoSound('win', muted);
        return delta;
      }
      setTokens((prev) => Math.max(10, prev - stake));
      setStreak(0);
      playCasinoSound('bluff', muted);
      return -stake;
    },
    [muted, streak]
  );

  const triggerJackpot = useCallback(() => {
    setJackpotUnlocked((already) => {
      if (!already) {
        setTokens((prev) => prev + 777);
      }
      return true;
    });
    playCasinoSound('jackpot', muted);
  }, [muted]);

  useEffect(() => {
    let buffer = '';
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (event.key === '7') {
        buffer = `${buffer}7`.slice(-3);
        if (buffer === '777') {
          buffer = '';
          triggerJackpot();
        }
      } else {
        buffer = '';
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerJackpot]);

  const badges = useMemo<CroupierBadge[]>(() => {
    const list: CroupierBadge[] = [
      {
        id: 'visitor-2046',
        label: 'Voyageur 2046',
        description: 'A ramené les premières archives de 2046',
      },
    ];
    if (bluffWins >= 1) {
      list.push({
        id: 'bluff-detector',
        label: 'Détecteur de Bluff',
        description: 'A déjoué une hallucination IA à la Table des Souvenirs',
      });
    }
    if (streak >= 3) {
      list.push({
        id: 'hot-streak',
        label: 'Main Chaude x2',
        description: '3 bonnes réponses consécutives au casino mémoriel',
      });
    }
    if (restoredIds.length >= 5) {
      list.push({
        id: 'curator',
        label: 'Conservateur 2046',
        description: '5 archives historiques et futuristes restaurées',
      });
    }
    if (jackpotUnlocked) {
      list.push({
        id: 'jackpot-777',
        label: 'Jackpot 777',
        description: 'A activé le code secret 777 du Croupier Temporel',
      });
    }
    return list;
  }, [bluffWins, jackpotUnlocked, restoredIds.length, streak]);

  const value = useMemo(
    () => ({
      tokens,
      restoredIds,
      bluffWins,
      streak,
      jackpotUnlocked,
      badges,
      addTokens,
      spendTokens,
      restoreExhibit,
      recordBluffResult,
      triggerJackpot,
    }),
    [
      tokens,
      restoredIds,
      bluffWins,
      streak,
      jackpotUnlocked,
      badges,
      addTokens,
      spendTokens,
      restoreExhibit,
      recordBluffResult,
      triggerJackpot,
    ]
  );

  return <MemoryTokensContext.Provider value={value}>{children}</MemoryTokensContext.Provider>;
}
