import { createContext, useContext } from 'react';

export interface CroupierBadge {
  id: string;
  label: string;
  description: string;
}

export interface MemoryTokensContextValue {
  tokens: number;
  restoredIds: string[];
  bluffWins: number;
  streak: number;
  jackpotUnlocked: boolean;
  badges: CroupierBadge[];
  addTokens: (amount: number) => void;
  spendTokens: (amount: number) => boolean;
  restoreExhibit: (exhibitId: string, cost: number) => boolean;
  recordBluffResult: (won: boolean, stake: number) => number;
  triggerJackpot: () => void;
}

export const INITIAL_TOKENS = 100;

export const MemoryTokensContext = createContext<MemoryTokensContextValue | null>(null);

export function useMemoryTokens(): MemoryTokensContextValue {
  const ctx = useContext(MemoryTokensContext);
  if (!ctx) {
    throw new Error('useMemoryTokens must be used within MemoryTokensProvider');
  }
  return ctx;
}
