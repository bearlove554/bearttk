import { localDateKey } from '@/data/eventsAndAchievements';

export const BOUNTIES = [
  { id: 'kills', name: '丧尸清剿', description: '今日击杀 120 只丧尸', target: 120, gold: 80, gems: 5 },
  { id: 'casts', name: '火力宣泄', description: '今日释放 4 次主动技能或英雄增益', target: 4, gold: 0, gems: 6 },
  { id: 'upgrades', name: '军备强化', description: '今日升级城墙或小队 6 次', target: 6, gold: 120, gems: 5 },
  { id: 'drops', name: '空投猎手', description: '今日开启 1 次战术空投或击败 1 名首领', target: 1, gold: 0, gems: 8 },
] as const;

export type BountyId = typeof BOUNTIES[number]['id'];
export const BOUNTY_CHEST = { gems: 10, relicShards: 1 } as const;

export function freshBounties(today = localDateKey()) {
  return {
    dailyBountyDate: today,
    dailyBountyProgress: { kills: 0, casts: 0, upgrades: 0, drops: 0 },
    claimedBounties: [] as BountyId[],
    claimedBountyChest: false,
  };
}

type BountyState = ReturnType<typeof freshBounties>;

export function advanceBounties(state: BountyState, increments: Partial<Record<BountyId, number>>): BountyState {
  const today = localDateKey();
  const current = state.dailyBountyDate === today ? state : freshBounties(today);
  const dailyBountyProgress = { ...current.dailyBountyProgress };
  for (const { id, target } of BOUNTIES) {
    const amount = increments[id] ?? 0;
    if (Number.isSafeInteger(amount) && amount > 0) dailyBountyProgress[id] = Math.min(target, dailyBountyProgress[id] + amount);
  }
  return {
    dailyBountyDate: today, dailyBountyProgress,
    claimedBounties: current.claimedBounties, claimedBountyChest: current.claimedBountyChest,
  };
}

export function canClaimBounty(state: BountyState, id: BountyId): boolean {
  return state.dailyBountyDate === localDateKey() && !state.claimedBounties.includes(id) &&
    BOUNTIES.some(def => def.id === id && state.dailyBountyProgress[id] >= def.target);
}

export function canClaimBountyChest(state: BountyState): boolean {
  return state.dailyBountyDate === localDateKey() && !state.claimedBountyChest &&
    BOUNTIES.every(({ id }) => state.claimedBounties.includes(id));
}

export interface DailyBountySummary {
  claimedCount: number;
  totalCount: number;
  chestClaimed: boolean;
  remainingGold: number;
  remainingGems: number;
  remainingShards: number;
}

export function getDailyBountySummary(state: BountyState): DailyBountySummary {
  const isToday = state.dailyBountyDate === localDateKey();
  const claimedIds = isToday ? state.claimedBounties : [];
  const chestClaimed = isToday && state.claimedBountyChest;
  let claimedCount = 0;
  let remainingGold = 0;
  let remainingGems = 0;
  for (const def of BOUNTIES) {
    if (claimedIds.includes(def.id)) {
      claimedCount += 1;
    } else {
      remainingGold += def.gold;
      remainingGems += def.gems;
    }
  }
  const remainingShards = chestClaimed ? 0 : BOUNTY_CHEST.relicShards;
  if (!chestClaimed) remainingGems += BOUNTY_CHEST.gems;
  return {
    claimedCount,
    totalCount: BOUNTIES.length,
    chestClaimed,
    remainingGold,
    remainingGems,
    remainingShards,
  };
}
