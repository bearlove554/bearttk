export const BOSS_MOMENTUM_STEP_PCT = 4;
export const BOSS_MOMENTUM_MAX_STACKS = 5;

export function bossMomentumBonusPct(runBossKills: number): number {
  if (!Number.isFinite(runBossKills) || runBossKills <= 0) return 0;
  return Math.min(BOSS_MOMENTUM_MAX_STACKS, Math.floor(runBossKills)) * BOSS_MOMENTUM_STEP_PCT;
}

export function bossMomentumMultiplier(runBossKills: number): number {
  return 1 + bossMomentumBonusPct(runBossKills) / 100;
}

export interface BossMomentumProgress {
  stacks: number;
  maxStacks: number;
  bonusPct: number;
  maxBonusPct: number;
  maxed: boolean;
  killsToMax: number;
}

export function getBossMomentumProgress(runBossKills: number): BossMomentumProgress {
  const safeKills = Number.isFinite(runBossKills) && runBossKills > 0 ? Math.floor(runBossKills) : 0;
  const stacks = Math.min(BOSS_MOMENTUM_MAX_STACKS, safeKills);
  const bonusPct = stacks * BOSS_MOMENTUM_STEP_PCT;
  const maxBonusPct = BOSS_MOMENTUM_MAX_STACKS * BOSS_MOMENTUM_STEP_PCT;
  return {
    stacks,
    maxStacks: BOSS_MOMENTUM_MAX_STACKS,
    bonusPct,
    maxBonusPct,
    maxed: stacks >= BOSS_MOMENTUM_MAX_STACKS,
    killsToMax: Math.max(0, BOSS_MOMENTUM_MAX_STACKS - stacks),
  };
}
