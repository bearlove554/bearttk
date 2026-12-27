export const DPS_TRIAL_DURATION_SEC = 60;

export const TRIAL_MILESTONES = [
  { id: 'trial-10k', name: '新锐火力', damage: 10_000, gems: 8, shards: 0, rating: 'C' },
  { id: 'trial-50k', name: '重装轰炸', damage: 50_000, gems: 12, shards: 0, rating: 'B' },
  { id: 'trial-200k', name: '毁灭倾泻', damage: 200_000, gems: 16, shards: 1, rating: 'A' },
  { id: 'trial-1m', name: '末日裁决', damage: 1_000_000, gems: 20, shards: 1, rating: 'S' },
  { id: 'trial-5m', name: '裂空神威', damage: 5_000_000, gems: 25, shards: 2, rating: 'SS' },
  { id: 'trial-20m', name: '无限传奇火力', damage: 20_000_000, gems: 35, shards: 2, rating: 'SSS' },
] as const;

export type TrialRating = typeof TRIAL_MILESTONES[number]['rating'];

export interface TrialResult {
  damage: number;
  peakDps: number;
  rating: TrialRating;
  isNewRecord: boolean;
  newlyUnlockedIds: string[];
  gemsEarned: number;
  shardsEarned: number;
}

export function getTrialRating(totalDamage: number): TrialRating {
  let rating: TrialRating = 'C';
  for (const tier of TRIAL_MILESTONES) {
    if (totalDamage >= tier.damage) rating = tier.rating;
  }
  return rating;
}

export function getNewlyReachedTrialMilestones(totalDamage: number, claimedIds: readonly string[]) {
  return TRIAL_MILESTONES.filter(tier => totalDamage >= tier.damage && !claimedIds.includes(tier.id));
}

export interface TrialForecast {
  nextTier: typeof TRIAL_MILESTONES[number] | null;
  damageGap: number;
  estimatedDamage: number;
  likelyReachable: boolean;
}

export function estimateTrialTierProgress(
  currentDps: number,
  bestTrialDamage: number,
  claimedIds: readonly string[],
): TrialForecast {
  const nextTier = TRIAL_MILESTONES.find(tier => !claimedIds.includes(tier.id)) ?? null;
  const estimatedDamage = Math.max(0, Math.round((Number.isFinite(currentDps) ? currentDps : 0) * DPS_TRIAL_DURATION_SEC));
  if (!nextTier) {
    return { nextTier: null, damageGap: 0, estimatedDamage, likelyReachable: false };
  }
  return {
    nextTier,
    damageGap: Math.max(0, nextTier.damage - Math.max(0, bestTrialDamage)),
    estimatedDamage,
    likelyReachable: estimatedDamage >= nextTier.damage,
  };
}

export interface TrialMilestonesSummary {
  claimedCount: number;
  totalCount: number;
  remainingGems: number;
  remainingShards: number;
  allCleared: boolean;
}

export function getTrialMilestonesSummary(claimedIds: readonly string[]): TrialMilestonesSummary {
  const claimedSet = new Set(claimedIds);
  let claimedCount = 0;
  let remainingGems = 0;
  let remainingShards = 0;
  for (const tier of TRIAL_MILESTONES) {
    if (claimedSet.has(tier.id)) {
      claimedCount++;
    } else {
      remainingGems += tier.gems;
      remainingShards += tier.shards;
    }
  }
  return {
    claimedCount,
    totalCount: TRIAL_MILESTONES.length,
    remainingGems,
    remainingShards,
    allCleared: claimedCount >= TRIAL_MILESTONES.length,
  };
}
