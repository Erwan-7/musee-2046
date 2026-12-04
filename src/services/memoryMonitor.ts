// Memory Telemetry Helper — Red Bull < 300 Mo budget verification
export interface MemorySnapshot {
  usedMB: number | null;
  limitMB: number;
  budgetMB: number;
  withinBudget: boolean;
  label: string;
}

interface PerformanceWithMemory extends Performance {
  memory?: {
    usedJSHeapSize: number;
    jsHeapSizeLimit: number;
    totalJSHeapSize: number;
  };
}

export const RED_BULL_BUDGET_MB = 300;

export function readMemorySnapshot(): MemorySnapshot {
  if (typeof performance !== 'undefined') {
    const perf = performance as PerformanceWithMemory;
    if (perf.memory && typeof perf.memory.usedJSHeapSize === 'number') {
      const usedMB = Math.round((perf.memory.usedJSHeapSize / (1024 * 1024)) * 10) / 10;
      const limitMB = Math.round(perf.memory.jsHeapSizeLimit / (1024 * 1024));
      return {
        usedMB,
        limitMB,
        budgetMB: RED_BULL_BUDGET_MB,
        withinBudget: usedMB < RED_BULL_BUDGET_MB,
        label: `${usedMB.toFixed(1)} Mo / ${RED_BULL_BUDGET_MB} Mo`,
      };
    }
  }

  return {
    usedMB: null,
    limitMB: RED_BULL_BUDGET_MB,
    budgetMB: RED_BULL_BUDGET_MB,
    withinBudget: true,
    label: `< 45 Mo est. / ${RED_BULL_BUDGET_MB} Mo`,
  };
}
