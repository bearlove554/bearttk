import type { GemTier, GemType } from './gems';

export interface EndlessMilestoneDef {
  wave: number;
  title: string;
  gems: number;
  shards: number;
  gemReward: { type: GemType; tier: GemTier };
}

export const ENDLESS_MILESTONES: readonly EndlessMilestoneDef[] = [
  { wave: 5, title: '深渊初探', gems: 10, shards: 1, gemReward: { type: 'ruby', tier: 2 } },
  { wave: 10, title: '深渊行者', gems: 18, shards: 2, gemReward: { type: 'sapphire', tier: 2 } },
  { wave: 15, title: '深渊破壁', gems: 28, shards: 3, gemReward: { type: 'emerald', tier: 3 } },
  { wave: 20, title: '深渊主宰', gems: 40, shards: 4, gemReward: { type: 'amethyst', tier: 3 } },
  { wave: 30, title: '深渊传说', gems: 60, shards: 6, gemReward: { type: 'topaz', tier: 4 } },
];

export function getClaimableEndlessMilestones(
  bestEndlessWave: number,
  claimed: readonly number[],
): EndlessMilestoneDef[] {
  return ENDLESS_MILESTONES.filter(m => bestEndlessWave >= m.wave && !claimed.includes(m.wave));
}

export function getNextEndlessMilestone(
  bestEndlessWave: number,
  claimed: readonly number[],
): { milestone: EndlessMilestoneDef; wavesRemaining: number } | null {
  const next = ENDLESS_MILESTONES.find(m => !claimed.includes(m.wave));
  if (!next) return null;
  return {
    milestone: next,
    wavesRemaining: Math.max(0, next.wave - bestEndlessWave),
  };
}

export interface EndlessHallEntryLike {
  wave: number;
  kills: number;
  mvpHeroId: string;
}

export interface EndlessHallStats {
  runsCount: number;
  avgWave: number;
  bestWave: number;
  totalHallKills: number;
  topMvpHeroId: string | null;
}

export function getEndlessHallStats(entries: readonly EndlessHallEntryLike[]): EndlessHallStats {
  if (!entries.length) {
    return { runsCount: 0, avgWave: 0, bestWave: 0, totalHallKills: 0, topMvpHeroId: null };
  }
  let waveSum = 0;
  let bestWave = 0;
  let totalHallKills = 0;
  const mvpCounts = new Map<string, number>();
  for (const e of entries) {
    waveSum += e.wave;
    if (e.wave > bestWave) bestWave = e.wave;
    totalHallKills += e.kills;
    mvpCounts.set(e.mvpHeroId, (mvpCounts.get(e.mvpHeroId) ?? 0) + 1);
  }
  let topMvpHeroId: string | null = null;
  let maxCount = 0;
  for (const [heroId, count] of mvpCounts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      topMvpHeroId = heroId;
    }
  }
  return {
    runsCount: entries.length,
    avgWave: Math.round((waveSum / entries.length) * 10) / 10,
    bestWave,
    totalHallKills,
    topMvpHeroId,
  };
}

export interface EndlessMilestonesSummary {
  claimedCount: number;
  totalCount: number;
  remainingGems: number;
  remainingShards: number;
  allClaimed: boolean;
}

export function getEndlessMilestonesSummary(claimed: readonly number[]): EndlessMilestonesSummary {
  let claimedCount = 0;
  let remainingGems = 0;
  let remainingShards = 0;
  for (const m of ENDLESS_MILESTONES) {
    if (claimed.includes(m.wave)) claimedCount += 1;
    else {
      remainingGems += m.gems;
      remainingShards += m.shards;
    }
  }
  return {
    claimedCount,
    totalCount: ENDLESS_MILESTONES.length,
    remainingGems,
    remainingShards,
    allClaimed: claimedCount >= ENDLESS_MILESTONES.length,
  };
}
