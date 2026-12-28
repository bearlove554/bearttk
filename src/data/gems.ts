import type { HeroId } from './towerData';

export const GEM_TYPES = ['ruby', 'sapphire', 'emerald', 'amethyst', 'topaz'] as const;
export type GemType = typeof GEM_TYPES[number];
export type GemTier = 1 | 2 | 3 | 4 | 5;

export interface GemDef {
  id: GemType;
  name: string;
  shortName: string;
  icon: string;
  color: string;
  statLabel: string;
  values: readonly [number, number, number, number, number];
}

export const GEM_DEFS: Record<GemType, GemDef> = {
  ruby: {
    id: 'ruby', name: '烈焰红宝石', shortName: '红宝石', icon: '🔥', color: '#f87171',
    statLabel: '干员伤害', values: [6, 12, 20, 32, 48],
  },
  sapphire: {
    id: 'sapphire', name: '极速蓝宝石', shortName: '蓝宝石', icon: '💠', color: '#38bdf8',
    statLabel: '干员射速', values: [5, 10, 16, 24, 35],
  },
  emerald: {
    id: 'emerald', name: '精准翡翠', shortName: '翡翠', icon: '💚', color: '#34d399',
    statLabel: '干员暴击率', values: [3, 6, 10, 15, 22],
  },
  amethyst: {
    id: 'amethyst', name: '碎甲紫晶', shortName: '紫晶', icon: '💜', color: '#c084fc',
    statLabel: '干员暴伤', values: [12, 24, 40, 60, 90],
  },
  topaz: {
    id: 'topaz', name: '赏金金钻', shortName: '金钻', icon: '💛', color: '#fbbf24',
    statLabel: '全队金币', values: [5, 10, 16, 25, 38],
  },
};

export const GEM_TIERS: readonly GemTier[] = [1, 2, 3, 4, 5];
export const GEM_TIER_NAMES: Record<GemTier, string> = {
  1: '碎裂',
  2: '无瑕',
  3: '完美',
  4: '圣光',
  5: '璀璨',
};

export const MAX_GEM_TIER: GemTier = 5;
export const GEM_COMBINE_COUNT = 3;
export const GEM_CRAFT_SHARD_COST = 2;

export interface SocketedGem {
  type: GemType;
  tier: GemTier;
}

export type GemInventory = Record<string, number>;
export type EquippedGems = Partial<Record<HeroId, SocketedGem>>;

export interface HeroGemBonuses {
  damagePct: number;
  fireRatePct: number;
  critChancePct: number;
  critDamagePct: number;
}

export function isGemType(value: unknown): value is GemType {
  return typeof value === 'string' && (GEM_TYPES as readonly string[]).includes(value);
}

export function isGemTier(value: unknown): value is GemTier {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

export function getGemKey(type: GemType, tier: GemTier): string {
  return `${type}:${tier}`;
}

export function parseGemKey(key: string): SocketedGem | null {
  const [type, rawTier] = key.split(':');
  const tier = Number(rawTier);
  if (!isGemType(type) || !isGemTier(tier)) return null;
  return { type, tier };
}

export function getGemBonusValue(type: GemType, tier: GemTier): number {
  return GEM_DEFS[type].values[tier - 1];
}

export function formatGemLabel(type: GemType, tier: GemTier): string {
  const def = GEM_DEFS[type];
  return `${def.icon} ${GEM_TIER_NAMES[tier]}${def.shortName}(T${tier})`;
}

export function formatGemBonus(type: GemType, tier: GemTier): string {
  const def = GEM_DEFS[type];
  return `${def.statLabel} +${getGemBonusValue(type, tier)}%`;
}

export function getHeroGemBonuses(equippedGems: EquippedGems | undefined, heroId: HeroId): HeroGemBonuses {
  const gem = equippedGems?.[heroId];
  const result: HeroGemBonuses = { damagePct: 0, fireRatePct: 0, critChancePct: 0, critDamagePct: 0 };
  if (!gem) return result;
  const value = getGemBonusValue(gem.type, gem.tier);
  if (gem.type === 'ruby') result.damagePct = value;
  else if (gem.type === 'sapphire') result.fireRatePct = value;
  else if (gem.type === 'emerald') result.critChancePct = value;
  else if (gem.type === 'amethyst') result.critDamagePct = value;
  return result;
}

export function getGlobalGemGoldBonus(equippedGems: EquippedGems | undefined): number {
  if (!equippedGems) return 0;
  let total = 0;
  for (const gem of Object.values(equippedGems)) {
    if (gem?.type === 'topaz') total += getGemBonusValue('topaz', gem.tier);
  }
  return total;
}

export function rollRandomGemType(rng: () => number = Math.random): GemType {
  const index = Math.min(GEM_TYPES.length - 1, Math.max(0, Math.floor(rng() * GEM_TYPES.length)));
  return GEM_TYPES[index];
}

export function countCombinableGems(inventory: GemInventory): number {
  let combines = 0;
  for (const type of GEM_TYPES) {
    let carry = 0;
    for (let tier = 1 as GemTier; tier < MAX_GEM_TIER; tier = (tier + 1) as GemTier) {
      const available = (inventory[getGemKey(type, tier)] ?? 0) + carry;
      const made = Math.floor(available / GEM_COMBINE_COUNT);
      combines += made;
      carry = made;
    }
  }
  return combines;
}

export interface GemResonance {
  tier: 0 | 1 | 2;
  name: string;
  description: string;
  socketedCount: number;
  totalTier: number;
  damageMult: number;
  critChanceBonus: number;
}

export function getGemResonance(equippedGems: EquippedGems | undefined): GemResonance {
  const list = Object.values(equippedGems ?? {}).filter((gem): gem is SocketedGem => Boolean(gem));
  const socketedCount = list.length;
  const totalTier = list.reduce((sum, gem) => sum + gem.tier, 0);
  if (socketedCount >= 5 && totalTier >= 15) {
    return {
      tier: 2,
      name: '璀璨星环共振',
      description: '全员镶嵌且总阶 ≥ 15 · 全队伤害 +20% · 暴击率 +5%',
      socketedCount,
      totalTier,
      damageMult: 1.2,
      critChanceBonus: 0.05,
    };
  }
  if (socketedCount >= 5) {
    return {
      tier: 1,
      name: '五元素共振',
      description: '全员镶嵌宝石 · 全队伤害 +10%（总阶达 15 进阶）',
      socketedCount,
      totalTier,
      damageMult: 1.1,
      critChanceBonus: 0,
    };
  }
  return {
    tier: 0,
    name: '未激活宝石共振',
    description: `已镶嵌 ${socketedCount}/5 位干员 · 5 人满槽激活全队 +10% 伤害`,
    socketedCount,
    totalTier,
    damageMult: 1,
    critChanceBonus: 0,
  };
}

export interface NextGemResonanceGoal {
  nextTier: 1 | 2;
  nextName: string;
  missingSlots: number;
  missingTiers: number;
  rewardLabel: string;
}

export function getNextGemResonanceGoal(equippedGems: EquippedGems | undefined): NextGemResonanceGoal | null {
  const cur = getGemResonance(equippedGems);
  if (cur.tier >= 2) return null;
  if (cur.tier === 0) {
    return {
      nextTier: 1,
      nextName: '五元素共振',
      missingSlots: Math.max(0, 5 - cur.socketedCount),
      missingTiers: 0,
      rewardLabel: '全队伤害 +10%',
    };
  }
  return {
    nextTier: 2,
    nextName: '璀璨星环共振',
    missingSlots: 0,
    missingTiers: Math.max(0, 15 - cur.totalTier),
    rewardLabel: '全队伤害 +20% · 暴击率 +5%',
  };
}

const AUTO_SOCKET_HEROES: readonly HeroId[] = ['laosi', 'yanxiong', 'laopeng', 'xiaoshuo', 'wangmengxin'];
const DPS_GEM_PRIORITY: Record<GemType, number> = { ruby: 5, sapphire: 4, emerald: 3, amethyst: 2, topaz: 1 };
const GOLD_GEM_PRIORITY: Record<GemType, number> = { topaz: 5, ruby: 4, sapphire: 3, emerald: 2, amethyst: 1 };

export function planAutoSocketGems(
  gemInventory: GemInventory,
  equippedGems: EquippedGems,
  mode: 'dps' | 'gold' = 'dps',
): { gemInventory: GemInventory; equippedGems: EquippedGems; changed: number } {
  const pool: SocketedGem[] = [];
  for (const [key, count] of Object.entries(gemInventory)) {
    const parsed = parseGemKey(key);
    if (!parsed || count <= 0) continue;
    for (let i = 0; i < count; i++) pool.push({ ...parsed });
  }
  for (const heroId of AUTO_SOCKET_HEROES) {
    const gem = equippedGems[heroId];
    if (gem) pool.push({ type: gem.type, tier: gem.tier });
  }
  const priority = mode === 'gold' ? GOLD_GEM_PRIORITY : DPS_GEM_PRIORITY;
  pool.sort((a, b) => {
    if (mode === 'gold') {
      const aGold = a.type === 'topaz' ? 1 : 0;
      const bGold = b.type === 'topaz' ? 1 : 0;
      if (aGold !== bGold) return bGold - aGold;
    }
    return b.tier - a.tier || priority[b.type] - priority[a.type];
  });

  const nextEquipped: EquippedGems = {};
  for (const heroId of AUTO_SOCKET_HEROES) {
    const best = pool.shift();
    if (best) nextEquipped[heroId] = best;
  }
  const nextInv: GemInventory = {};
  for (const gem of pool) {
    const key = getGemKey(gem.type, gem.tier);
    nextInv[key] = (nextInv[key] ?? 0) + 1;
  }
  let changed = 0;
  for (const heroId of AUTO_SOCKET_HEROES) {
    const prev = equippedGems[heroId];
    const next = nextEquipped[heroId];
    if (prev?.type !== next?.type || prev?.tier !== next?.tier) changed++;
  }
  return { gemInventory: nextInv, equippedGems: nextEquipped, changed };
}

export function getGemCollectionStats(gemInventory: GemInventory, equippedGems: EquippedGems) {
  let totalGems = 0;
  let highestTier = 0;
  let equippedTierTotal = 0;
  for (const [key, count] of Object.entries(gemInventory)) {
    const parsed = parseGemKey(key);
    if (!parsed || count <= 0) continue;
    totalGems += count;
    if (parsed.tier > highestTier) highestTier = parsed.tier;
  }
  for (const gem of Object.values(equippedGems)) {
    if (!gem) continue;
    totalGems += 1;
    equippedTierTotal += gem.tier;
    if (gem.tier > highestTier) highestTier = gem.tier;
  }
  return { totalGems, highestTier, equippedTierTotal };
}

export function getGemTierDistribution(gemInventory: GemInventory, equippedGems: EquippedGems): Record<GemTier, number> {
  const dist: Record<GemTier, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const [key, count] of Object.entries(gemInventory)) {
    const parsed = parseGemKey(key);
    if (parsed && count > 0) dist[parsed.tier] += count;
  }
  for (const gem of Object.values(equippedGems)) {
    if (gem) dist[gem.tier] += 1;
  }
  return dist;
}

export function previewGemCombineResult(inventory: GemInventory): {
  totalCombines: number;
  produced: { type: GemType; tier: GemTier; count: number }[];
} {
  const sim: GemInventory = { ...inventory };
  const producedMap: Record<string, number> = {};
  let totalCombines = 0;
  for (const type of GEM_TYPES) {
    for (let tier = 1 as GemTier; tier < MAX_GEM_TIER; tier = (tier + 1) as GemTier) {
      const key = getGemKey(type, tier);
      const count = sim[key] ?? 0;
      const made = Math.floor(count / GEM_COMBINE_COUNT);
      if (made <= 0) continue;
      sim[key] = count - made * GEM_COMBINE_COUNT;
      const nextTier = (tier + 1) as GemTier;
      const nextKey = getGemKey(type, nextTier);
      sim[nextKey] = (sim[nextKey] ?? 0) + made;
      producedMap[nextKey] = (producedMap[nextKey] ?? 0) + made;
      totalCombines += made;
    }
  }
  const produced: { type: GemType; tier: GemTier; count: number }[] = [];
  for (const [key, count] of Object.entries(producedMap)) {
    const parsed = parseGemKey(key);
    if (parsed && count > 0) produced.push({ ...parsed, count });
  }
  produced.sort((a, b) => b.tier - a.tier || GEM_TYPES.indexOf(a.type) - GEM_TYPES.indexOf(b.type));
  return { totalCombines, produced };
}

export interface GemCraftAffordability {
  singleCount: number;
  batch5Count: number;
  shardsToSingle: number;
  shardsToBatch5: number;
}

export function getGemCraftAffordability(relicShards: number): GemCraftAffordability {
  const safe = Math.max(0, Math.floor(relicShards));
  const batchCost = GEM_CRAFT_SHARD_COST * 5;
  return {
    singleCount: Math.floor(safe / GEM_CRAFT_SHARD_COST),
    batch5Count: Math.floor(safe / batchCost),
    shardsToSingle: Math.max(0, GEM_CRAFT_SHARD_COST - safe),
    shardsToBatch5: Math.max(0, batchCost - safe),
  };
}

export function getEmptyGemSlotsCount(equippedGems: EquippedGems | undefined): number {
  const filled = AUTO_SOCKET_HEROES.filter(heroId => Boolean(equippedGems?.[heroId])).length;
  return Math.max(0, AUTO_SOCKET_HEROES.length - filled);
}
