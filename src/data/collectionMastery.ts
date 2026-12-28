import type { Progress } from '@/engine/save';
import { ACHIEVEMENT_DEFS } from './eventsAndAchievements';
import { FACILITY_DEFS } from './facilities';
import { BOSS_DEFS, RELIC_DEFS } from './relics';
import { STORY_COMICS, storyUnlocked } from './storyComics';
import { UNIT_DEFS, masteryAttackPercent } from './towerData';

export const MASTERY_TIERS = [20, 40, 60, 80, 100].map(percent => ({
  percent, gems: percent === 100 ? 25 : 10, shards: percent === 100 ? 1 : 0,
}));

type CollectionState = Pick<Progress, 'units' | 'facilityLevels' | 'relicLevels' | 'bossDefeatCounts' |
  'highestStageIndex' | 'endlessUnlocked' | 'claimedAchievements' | 'claimedMasteryTiers'>;

function pillar<Item>(name: string, items: readonly Item[], unlocked: (item: Item) => boolean) {
  return { name, collected: items.filter(unlocked).length, total: items.length };
}

export function getCollectionMastery(state: CollectionState) {
  const pillars = [
    pillar('英雄', UNIT_DEFS, ({ id }) => state.units[id]?.unlocked),
    pillar('设施', FACILITY_DEFS, ({ id }) => state.facilityLevels[id] > 0),
    pillar('遗物', RELIC_DEFS, ({ id }) => state.relicLevels[id] > 0),
    pillar('首领', BOSS_DEFS, ({ id }) => state.bossDefeatCounts[id] > 0),
    pillar('漫画', STORY_COMICS, comic => storyUnlocked(state, comic)),
    pillar('成就', ACHIEVEMENT_DEFS, ({ id }) => state.claimedAchievements.includes(id)),
  ];
  const total = pillars.reduce((sum, item) => sum + item.total, 0);
  const collected = pillars.reduce((sum, item) => sum + item.collected, 0);
  const percent = Math.floor(100 * collected / total);
  const tiers = MASTERY_TIERS.map(tier => {
    const claimed = state.claimedMasteryTiers.includes(tier.percent);
    return { ...tier, claimed, claimable: !claimed && percent >= tier.percent };
  });
  return { collected, total, percent, pillars, tiers, attackPercent: masteryAttackPercent(state.claimedMasteryTiers) };
}

export interface NextMasteryGoal {
  targetPercent: number;
  gems: number;
  shards: number;
  itemsNeeded: number;
  ready: boolean;
}

export function getNextMasteryGoal(mastery: ReturnType<typeof getCollectionMastery>): NextMasteryGoal | null {
  const next = mastery.tiers.find(tier => !tier.claimed);
  if (!next) return null;
  const requiredCount = Math.ceil((next.percent * mastery.total) / 100);
  const itemsNeeded = Math.max(0, requiredCount - mastery.collected);
  return {
    targetPercent: next.percent,
    gems: next.gems,
    shards: next.shards,
    itemsNeeded,
    ready: next.claimable,
  };
}

export interface MasteryRewardPoolSummary {
  claimedCount: number;
  totalTiers: number;
  currentAttackPercent: number;
  maxAttackPercent: number;
  remainingGems: number;
  remainingShards: number;
}

export function getMasteryRewardPoolSummary(claimedTiers: readonly number[]): MasteryRewardPoolSummary {
  let claimedCount = 0;
  let remainingGems = 0;
  let remainingShards = 0;
  for (const tier of MASTERY_TIERS) {
    if (claimedTiers.includes(tier.percent)) claimedCount += 1;
    else {
      remainingGems += tier.gems;
      remainingShards += tier.shards;
    }
  }
  return {
    claimedCount,
    totalTiers: MASTERY_TIERS.length,
    currentAttackPercent: masteryAttackPercent(claimedTiers),
    maxAttackPercent: masteryAttackPercent(MASTERY_TIERS.map(t => t.percent)),
    remainingGems,
    remainingShards,
  };
}
