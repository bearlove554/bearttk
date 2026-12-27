export interface PowerTierDef {
  grade: string;
  title: string;
  minDps: number;
  color: string;
}

export const POWER_TIERS: readonly PowerTierDef[] = [
  { grade: 'D', title: '初建防线', minDps: 0, color: '#94a3b8' },
  { grade: 'C', title: '稳固据点', minDps: 250, color: '#60a5fa' },
  { grade: 'B', title: '火力成型', minDps: 1_200, color: '#34d399' },
  { grade: 'A', title: '精锐小队', minDps: 5_000, color: '#a78bfa' },
  { grade: 'S', title: '钢铁防线', minDps: 20_000, color: '#fbbf24' },
  { grade: 'SS', title: '末日主宰', minDps: 80_000, color: '#fb923c' },
  { grade: 'SSS', title: '天灾终结者', minDps: 300_000, color: '#f43f5e' },
  { grade: 'EX', title: '五雄神话', minDps: 1_000_000, color: '#2dd4bf' },
];

export function evaluatePowerTier(dps: number): {
  current: PowerTierDef;
  next: PowerTierDef | null;
  progress: number;
} {
  const safeDps = Number.isFinite(dps) && dps > 0 ? dps : 0;
  let index = 0;
  for (let i = 0; i < POWER_TIERS.length; i++) {
    if (safeDps >= POWER_TIERS[i].minDps) index = i;
  }
  const current = POWER_TIERS[index];
  const next = POWER_TIERS[index + 1] ?? null;
  const progress = next
    ? Math.max(0, Math.min(1, (safeDps - current.minDps) / Math.max(1, next.minDps - current.minDps)))
    : 1;
  return { current, next, progress };
}

export interface PowerTierGap {
  current: PowerTierDef;
  next: PowerTierDef | null;
  progressPct: number;
  dpsNeeded: number;
  isMax: boolean;
}

export function getPowerTierGap(dps: number): PowerTierGap {
  const safeDps = Number.isFinite(dps) && dps > 0 ? dps : 0;
  const { current, next, progress } = evaluatePowerTier(safeDps);
  return {
    current,
    next,
    progressPct: Math.round(progress * 100),
    dpsNeeded: next ? Math.max(0, Math.ceil(next.minDps - safeDps)) : 0,
    isMax: next === null,
  };
}
