export const BOSS_MOMENTUM_STEP_PCT = 4;
export const BOSS_MOMENTUM_MAX_STACKS = 5;

export function bossMomentumBonusPct(runBossKills: number): number {
  if (!Number.isFinite(runBossKills) || runBossKills <= 0) return 0;
  return Math.min(BOSS_MOMENTUM_MAX_STACKS, Math.floor(runBossKills)) * BOSS_MOMENTUM_STEP_PCT;
}

export function bossMomentumMultiplier(runBossKills: number): number {
  return 1 + bossMomentumBonusPct(runBossKills) / 100;
}
