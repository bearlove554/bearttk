export const MAX_RELIC_LEVEL = 5;
export const RELIC_COST = { shards: 1, gems: 15 } as const;
export const CODEX_REWARD = 8;

export const RELIC_STEP = {
  gold: 12, wall: 2, crit: 3, cooldown: 4, attack: 10, comboMs: 800, rate: 5, eliteDamage: 15,
} as const;

export const RELIC_DEFS = [
  { id: 'abacus', name: '金算盘', summary: (level: number) => `金币掉落 +${level * RELIC_STEP.gold}%` },
  { id: 'bowl', name: '鲸尾战粮碗', summary: (level: number) => `耐久上限、过关修复各 +${level * RELIC_STEP.wall}` },
  { id: 'tome', name: '血色战术典籍', summary: (level: number) =>
    `暴击率 +${level * RELIC_STEP.crit}% · 主动冷却 −${level * RELIC_STEP.cooldown}%` },
  { id: 'bond', name: '五雄羁绊纹章', summary: (level: number) => `全队攻击 +${level * RELIC_STEP.attack}%` },
  { id: 'horn', name: '末日战号', summary: (level: number) =>
    `连杀 +${level * RELIC_STEP.comboMs / 1000} 秒 · 射速 +${level * RELIC_STEP.rate}%` },
  { id: 'star', name: '终焉星核', summary: (level: number) => `对首领与精英伤害 +${level * RELIC_STEP.eliteDamage}%` },
] as const;

export type RelicId = typeof RELIC_DEFS[number]['id'];
export type RelicLevels = Record<RelicId, number>;

export function targetDamage(amount: number, kind: string, levels: RelicLevels, chipBonus = 0) {
  if (kind !== 'boss' && kind !== 'brute' && kind !== 'shield') return amount;
  return Math.round(amount * (100 + levels.star * RELIC_STEP.eliteDamage) / 100 * (1 + chipBonus));
}

export interface RelicSummary {
  unlockedCount: number;
  totalRelics: number;
  totalLevels: number;
  maxTotalLevels: number;
  maxedCount: number;
  completionPct: number;
}

export function getRelicSummary(levels: RelicLevels): RelicSummary {
  let unlockedCount = 0;
  let totalLevels = 0;
  let maxedCount = 0;
  for (const def of RELIC_DEFS) {
    const lv = Math.min(MAX_RELIC_LEVEL, Math.max(0, Math.floor(levels[def.id]) || 0));
    if (lv > 0) unlockedCount += 1;
    if (lv >= MAX_RELIC_LEVEL) maxedCount += 1;
    totalLevels += lv;
  }
  const totalRelics = RELIC_DEFS.length;
  const maxTotalLevels = totalRelics * MAX_RELIC_LEVEL;
  return {
    unlockedCount,
    totalRelics,
    totalLevels,
    maxTotalLevels,
    maxedCount,
    completionPct: Math.round((totalLevels / maxTotalLevels) * 100),
  };
}

export const BOSS_DEFS = [
  { id: 'ch1', name: '老城暴君', subtitle: '钢铁尸潮统领',
    lore: '旧城的最后一道铁门成了它的战甲。', escorts: '两名疾行尸' },
  { id: 'ch2', name: '港口巨鳄尸王', subtitle: '潮汐吞噬者',
    lore: '每逢涨潮，码头下便传来钢缆断裂的声音。', escorts: '疾行尸与防爆盾尸' },
  { id: 'ch3', name: '熔炉泰坦', subtitle: '焚城巨像',
    lore: '炼油厂停工多年，炉火仍在它胸腔里燃烧。', escorts: '防爆盾尸与酸液自爆尸' },
  { id: 'ch4', name: '极寒冰魔', subtitle: '霜冻主宰',
    lore: '冰封水坝下的沉睡者循着枪声破冰而来。', escorts: '尖啸飞蝠与防爆盾尸' },
] as const;

export type BossId = typeof BOSS_DEFS[number]['id'];

export interface BossCodexSummary {
  defeatedTypes: number;
  totalTypes: number;
  totalDefeats: number;
  claimedCount: number;
  remainingGems: number;
}

export function getBossCodexSummary(
  bossDefeatCounts: Record<BossId, number>,
  claimedBossCodex: readonly BossId[],
): BossCodexSummary {
  let defeatedTypes = 0;
  let totalDefeats = 0;
  let claimedCount = 0;
  for (const b of BOSS_DEFS) {
    const count = Math.max(0, Math.floor(bossDefeatCounts[b.id]) || 0);
    if (count > 0) defeatedTypes += 1;
    totalDefeats += count;
    if (claimedBossCodex.includes(b.id)) claimedCount += 1;
  }
  return {
    defeatedTypes,
    totalTypes: BOSS_DEFS.length,
    totalDefeats,
    claimedCount,
    remainingGems: (BOSS_DEFS.length - claimedCount) * CODEX_REWARD,
  };
}

export interface UpgradeAllRelicsPreview {
  upgrades: number;
  shardCost: number;
}

export function previewUpgradeAllRelics(levels: RelicLevels, relicShards: number): UpgradeAllRelicsPreview {
  const safeShards = Math.max(0, Math.floor(relicShards) || 0);
  let remainingCapacity = 0;
  for (const def of RELIC_DEFS) {
    const lv = Math.min(MAX_RELIC_LEVEL, Math.max(0, Math.floor(levels[def.id]) || 0));
    remainingCapacity += MAX_RELIC_LEVEL - lv;
  }
  const affordable = Math.floor(safeShards / RELIC_COST.shards);
  const upgrades = Math.min(remainingCapacity, affordable);
  return {
    upgrades,
    shardCost: upgrades * RELIC_COST.shards,
  };
}

export function getRelicShardsToMax(levels: RelicLevels): number {
  let missingLevels = 0;
  for (const def of RELIC_DEFS) {
    const lv = Math.min(MAX_RELIC_LEVEL, Math.max(0, Math.floor(levels[def.id]) || 0));
    missingLevels += MAX_RELIC_LEVEL - lv;
  }
  return missingLevels * RELIC_COST.shards;
}
