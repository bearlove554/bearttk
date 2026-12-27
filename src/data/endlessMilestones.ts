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
