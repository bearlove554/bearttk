export const PASS_XP_PER_TIER = 100;
export const PASS_XP = { normal: 1, elite: 12, boss: 50, clear: 35, bounty: 45, trial: 30 } as const;

export interface PassTier {
  tier: number;
  gold?: number;
  gems?: number;
  shards?: number;
  weapon?: 'rare' | 'epic' | 'legendary';
}

export const BATTLE_PASS_TIERS: readonly PassTier[] = [
  { tier: 1, gold: 500 },
  { tier: 2, gems: 6 },
  { tier: 3, shards: 1 },
  { tier: 4, gold: 1200 },
  { tier: 5, weapon: 'rare' },
  { tier: 6, gems: 10 },
  { tier: 7, gold: 2000 },
  { tier: 8, shards: 1, gems: 8 },
  { tier: 9, gold: 3000 },
  { tier: 10, weapon: 'epic' },
  { tier: 11, gems: 15 },
  { tier: 12, shards: 2 },
  { tier: 13, gold: 5000 },
  { tier: 14, gems: 16 },
  { tier: 15, shards: 2, gems: 18 },
  { tier: 16, gold: 8000 },
  { tier: 17, gems: 20 },
  { tier: 18, shards: 2, gold: 6000 },
  { tier: 19, gems: 25 },
  { tier: 20, weapon: 'legendary', gems: 30 },
];

export const MAX_PASS_XP = BATTLE_PASS_TIERS.length * PASS_XP_PER_TIER;

export function getPassProgress(passXp: number) {
  const xp = Number.isFinite(passXp) ? Math.min(MAX_PASS_XP, Math.max(0, Math.floor(passXp))) : 0;
  return {
    level: Math.floor(xp / PASS_XP_PER_TIER), currentXp: xp % PASS_XP_PER_TIER,
    nextXp: PASS_XP_PER_TIER, maxLevel: BATTLE_PASS_TIERS.length,
  };
}

export function getClaimablePassTiers(passXp: number, claimedTiers: readonly number[]) {
  const { level } = getPassProgress(passXp);
  return BATTLE_PASS_TIERS.filter(({ tier }) => tier <= level && !claimedTiers.includes(tier));
}
