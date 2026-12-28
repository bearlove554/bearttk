import type { HeroId } from './towerData';
import { weaponHeroes, weaponRarities, type Weapon, type WeaponRarity } from './weapons';

export const WEAPON_CODEX_TIERS = [
  { count: 5, gems: 10, shards: 0 },
  { count: 10, gems: 15, shards: 0 },
  { count: 15, gems: 20, shards: 0 },
  { count: 20, gems: 30, shards: 2 },
] as const;

export const weaponKey = (heroId: HeroId, rarity: WeaponRarity) => `${heroId}:${rarity}`;
export const WEAPON_CODEX_KEYS = weaponHeroes.flatMap(heroId => weaponRarities.map(rarity => weaponKey(heroId, rarity)));

export function discoverWeapon(keys: string[], weapon: Weapon) {
  const key = weaponKey(weapon.heroId, weapon.rarity);
  return keys.includes(key) ? keys : [...keys, key];
}

export const weaponCodexCritPercent = (claimed: readonly number[]) =>
  WEAPON_CODEX_TIERS.reduce((bonus, tier) => bonus + (claimed.includes(tier.count) ? 2 : 0), 0);

export function getWeaponCodex(state: { discoveredWeaponKeys: readonly string[]; claimedWeaponCodexTiers: readonly number[] }) {
  const collected = state.discoveredWeaponKeys.length;
  const tiers = WEAPON_CODEX_TIERS.map(tier => {
    const claimed = state.claimedWeaponCodexTiers.includes(tier.count);
    return { ...tier, claimed, claimable: !claimed && collected >= tier.count };
  });
  return { collected, total: WEAPON_CODEX_KEYS.length, tiers, critPercent: weaponCodexCritPercent(state.claimedWeaponCodexTiers) };
}

export interface NextWeaponCodexGoal {
  targetCount: number;
  gems: number;
  shards: number;
  missingCount: number;
  ready: boolean;
}

export function getNextWeaponCodexGoal(codex: ReturnType<typeof getWeaponCodex>): NextWeaponCodexGoal | null {
  const next = codex.tiers.find(tier => !tier.claimed);
  if (!next) return null;
  return {
    targetCount: next.count,
    gems: next.gems,
    shards: next.shards,
    missingCount: Math.max(0, next.count - codex.collected),
    ready: next.claimable,
  };
}

export interface WeaponCodexRewardPool {
  claimedTiers: number;
  totalTiers: number;
  currentCritPct: number;
  maxCritPct: number;
  remainingGems: number;
  remainingShards: number;
}

export function getWeaponCodexRewardPool(claimed: readonly number[]): WeaponCodexRewardPool {
  let claimedTiers = 0;
  let remainingGems = 0;
  let remainingShards = 0;
  for (const tier of WEAPON_CODEX_TIERS) {
    if (claimed.includes(tier.count)) claimedTiers += 1;
    else {
      remainingGems += tier.gems;
      remainingShards += tier.shards;
    }
  }
  return {
    claimedTiers,
    totalTiers: WEAPON_CODEX_TIERS.length,
    currentCritPct: weaponCodexCritPercent(claimed),
    maxCritPct: weaponCodexCritPercent(WEAPON_CODEX_TIERS.map(t => t.count)),
    remainingGems,
    remainingShards,
  };
}
