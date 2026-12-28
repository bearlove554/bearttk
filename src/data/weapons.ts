import type { HeroId } from './towerData';

export const WEAPON_CAPACITY = 24;
export const MAX_WEAPON_ENHANCE = 10;
export const FORGE_COST = 12;
export const REFORGE_SHARD_COST = 1;
export const REFORGE_GEM_COST = 8;

export function reforgeWeaponCost(hasLockedAffix: boolean) {
  return hasLockedAffix ? { shards: 2, gems: 12 } : { shards: REFORGE_SHARD_COST, gems: REFORGE_GEM_COST };
}
export const WEAPON_RARITIES = {
  common: { label: '普通', color: '#d4dce5', count: 1, scale: 0.55, gold: 100 },
  rare: { label: '稀有', color: '#55baff', count: 2, scale: 0.8, gold: 240 },
  epic: { label: '史诗', color: '#cb84ff', count: 2, scale: 1.15, gold: 480 },
  legendary: { label: '传奇', color: '#ffaf38', count: 3, scale: 1.45, gold: 900 },
} as const;
export type WeaponRarity = keyof typeof WEAPON_RARITIES;
export const WEAPON_ASCEND_COST = {
  common: null,
  rare: { nextRarity: 'epic', shards: 2, gold: 600 },
  epic: { nextRarity: 'legendary', shards: 4, gold: 1500 },
  legendary: null,
} as const;
export type AutoSalvageFilter = 'off' | 'common' | 'rare';
const rarities = Object.keys(WEAPON_RARITIES) as WeaponRarity[];
const names: Record<HeroId, string[]> = {
  laosi: ['制式步枪', '脉冲卡宾', '穿甲魔导枪', '末日苍穹步枪'],
  yanxiong: ['双管猎枪', '龙息连喷', '裂地重霰', '狂熊灭世轰鸣'],
  laopeng: ['寒冰发射器', '极地冰棱枪', '暴雪核芯炮', '绝对零度主宰'],
  wangmengxin: ['栓动步枪', '穿云狙击镜', '幽影电磁轨', '终焉星陨狙'],
  xiaoshuo: ['燃油喷灯', '凝固汽油炮', '地狱火龙嘴', '焚天熔炉之心'],
};
const heroes = Object.keys(names) as HeroId[];
export { heroes as weaponHeroes, rarities as weaponRarities };
export const weaponName = (heroId: HeroId, rarity: WeaponRarity) => names[heroId][rarities.indexOf(rarity)];

const affixDefs = {
  atkPct: { label: '攻击力', base: 20 },
  fireRatePct: { label: '射速', base: 16 },
  critChance: { label: '暴击率', base: 7 },
  critDmgPct: { label: '暴击伤害', base: 40 },
  knockbackPct: { label: '击退', base: 30 },
  bossDmgPct: { label: '首领增伤', base: 30 },
  goldPct: { label: '全队金币', base: 14 },
};
type AffixKey = keyof typeof affixDefs;
export type WeaponAffix = { type: AffixKey; value: number };
export interface WeaponItem {
  id: string;
  heroId: HeroId;
  name: string;
  rarity: WeaponRarity;
  rollProgress?: number;
  enhanceLevel?: number;
  locked?: boolean;
  affixes: WeaponAffix[];
}
export type Weapon = WeaponItem;
export type EquippedWeapons = Partial<Record<HeroId, Weapon>>;
export interface Armory {
  equippedWeapons: EquippedWeapons;
  weaponInventory: Weapon[];
}

const enhanceRates = { common: 1, rare: 1.5, epic: 2.25, legendary: 3 };

export function weaponEnhanceCost({ rarity, enhanceLevel = 0 }: Weapon) {
  return Math.round(120 * enhanceRates[rarity] * 1.45 ** enhanceLevel);
}

export function getEnhancedAffixValue(affix: WeaponAffix, enhanceLevel = 0) {
  return affix.value * (10 + Math.max(0, Math.min(MAX_WEAPON_ENHANCE, enhanceLevel))) / 10;
}

export const formatAffix = (affix: WeaponAffix, enhanceLevel = 0) =>
  `${affixDefs[affix.type].label} +${getEnhancedAffixValue(affix, enhanceLevel)}%`;

export const weaponLabel = ({ name, enhanceLevel }: Weapon) => enhanceLevel ? `${name} +${enhanceLevel}` : name;

interface RollOptions {
  stageIndex?: number;
  endlessWave?: number;
  heroId?: HeroId;
  minRarity?: WeaponRarity;
  rng?: () => number;
}

export function rollWeapon({ stageIndex = 0, endlessWave = 0, heroId, minRarity = 'common', rng = Math.random }: RollOptions = {}): Weapon {
  const depth = Math.max(0, stageIndex) + Math.max(0, endlessWave) * 0.6;
  const progress = depth / (depth + 24);
  const chance = rng();
  const rank = chance < 0.6 - progress * 0.48 ? 0 : chance < 0.89 - progress * 0.46 ? 1
    : chance < 0.98 - progress * 0.2 ? 2 : 3;
  const rarity = rarities[Math.max(rank, rarities.indexOf(minRarity))];
  const owner = heroId ?? heroes[Math.floor(rng() * heroes.length)];
  const affixes = rollAffixes(rarity, progress, rng);
  const id = Math.floor(rng() * Number.MAX_SAFE_INTEGER).toString(36);
  return { id, heroId: owner, rarity, name: weaponName(owner, rarity), rollProgress: progress, affixes };
}

function rollAffixes(rarity: WeaponRarity, progress: number, rng: () => number, floor = 0.7, kept: WeaponAffix[] = []): WeaponAffix[] {
  const { count, scale } = WEAPON_RARITIES[rarity];
  const pool = (Object.keys(affixDefs) as AffixKey[]).filter(key => !kept.some(affix => affix.type === key));
  const affixes = [...kept];
  while (affixes.length < count) {
    const [type] = pool.splice(Math.min(pool.length - 1, Math.floor(rng() * pool.length)), 1);
    const value = Math.round(affixDefs[type].base * scale * (floor + rng() * (1 - floor)) * (1 + progress));
    affixes.push({ type, value });
  }
  return affixes;
}

const maxAffixValue = (type: AffixKey, rarity: WeaponRarity) =>
  Math.ceil(affixDefs[type].base * WEAPON_RARITIES[rarity].scale * 2);

export function ascendWeaponRarity(weapon: Weapon, rng = Math.random): Weapon | null {
  const cost = WEAPON_ASCEND_COST[weapon.rarity];
  if (!cost) return null;
  const rarity = cost.nextRarity;
  const ratio = WEAPON_RARITIES[rarity].scale / WEAPON_RARITIES[weapon.rarity].scale;
  const scaled = weapon.affixes.map(({ type, value }) => ({
    type, value: Math.min(maxAffixValue(type, rarity), Math.round(value * ratio)),
  }));
  return {
    ...weapon, rarity, name: weaponName(weapon.heroId, rarity),
    affixes: rollAffixes(rarity, weapon.rollProgress ?? 0, rng, 0.7, scaled),
  };
}

export function canLockWeaponAffix(weapon: Weapon, index: number | null | undefined): index is number {
  return (weapon.rarity === 'epic' || weapon.rarity === 'legendary') && index != null &&
    Number.isInteger(index) && index >= 0 && index < weapon.affixes.length;
}

export function reforgeWeaponAffixes(weapon: Weapon, rng = Math.random, lockedAffixIndex?: number | null): Weapon {
  if (weapon.rarity === 'common') return weapon;
  const { scale } = WEAPON_RARITIES[weapon.rarity];
  const rollProgress = weapon.rollProgress ?? Math.min(1, Math.max(0, ...weapon.affixes.map(({ type, value }) =>
    (value - 0.5) / (affixDefs[type].base * scale) - 1)));
  const kept = canLockWeaponAffix(weapon, lockedAffixIndex) ? [weapon.affixes[lockedAffixIndex]] : [];
  const affixes = rollAffixes(weapon.rarity, rollProgress, rng, 0.775, kept);
  if (kept.length && lockedAffixIndex != null) affixes.splice(lockedAffixIndex, 0, affixes.shift()!);
  return { ...weapon, rollProgress, affixes };
}

export function weaponPowerScore(weapon: Weapon) {
  return Math.round(weapon.affixes.reduce((score, affix) =>
    score + 100 * getEnhancedAffixValue(affix, weapon.enhanceLevel) / affixDefs[affix.type].base, 0));
}

export function weaponPowerDelta(candidate: Weapon, equipped?: Weapon | null) {
  const delta = weaponPowerScore(candidate) - (equipped ? weaponPowerScore(equipped) : 0);
  return { delta, isUpgrade: delta > 0, isNewSlot: !equipped };
}

export function shouldAutoSalvageWeapon(weapon: Weapon, filter: AutoSalvageFilter, heroHasEquippedWeapon: boolean) {
  if (!heroHasEquippedWeapon || filter === 'off') return false;
  return weapon.rarity === 'common' || (filter === 'rare' && weapon.rarity === 'rare');
}

export function salvageValue(weapon: Weapon) {
  const { rarity, enhanceLevel = 0 } = weapon;
  let invested = 0;
  for (let level = 0; level < enhanceLevel; level++) invested += weaponEnhanceCost({ ...weapon, enhanceLevel: level });
  return { gold: WEAPON_RARITIES[rarity].gold + Math.floor(invested / 2), shards: rarity === 'epic' || rarity === 'legendary' ? 1 : 0 };
}

export function aggregateWeaponBonuses(equippedWeapons: EquippedWeapons = {}) {
  const perHero: Partial<Record<HeroId, Partial<Record<AffixKey, number>>>> = {};
  let goldPct = 0;
  for (const weapon of Object.values(equippedWeapons)) {
    if (!weapon) continue;
    const bonuses: Partial<Record<AffixKey, number>> = {};
    for (const affix of weapon.affixes) {
      const value = getEnhancedAffixValue(affix, weapon.enhanceLevel);
      if (affix.type === 'goldPct') goldPct += value;
      else bonuses[affix.type] = value;
    }
    perHero[weapon.heroId] = bonuses;
  }
  return { perHero, goldPct };
}

export function addWeapon({ equippedWeapons, weaponInventory }: Armory, weapon: Weapon) {
  const ids = new Set([...weaponInventory, ...Object.values(equippedWeapons)].map(item => item.id));
  let id = weapon.id;
  for (let suffix = 1; ids.has(id); suffix++) id = `${weapon.id}-${suffix}`;
  const inventory = [{ ...weapon, id }, ...weaponInventory];
  let salvaged: Weapon | undefined;
  if (inventory.length > WEAPON_CAPACITY) {
    const weakest = inventory.reduce<Weapon | undefined>((worst, item) =>
      !item.locked && (!worst || weaponPowerScore(item) <= weaponPowerScore(worst)) ? item : worst, undefined);
    if (!weakest) return { weaponInventory, salvaged };
    [salvaged] = inventory.splice(inventory.indexOf(weakest), 1);
  }
  return { weaponInventory: inventory, salvaged };
}

export function autoEquipBestWeapons({ equippedWeapons, weaponInventory }: Armory): Armory {
  const best = { ...equippedWeapons };
  const remaining: Weapon[] = [];
  for (const item of weaponInventory) {
    const current = best[item.heroId];
    if (current && weaponPowerScore(current) >= weaponPowerScore(item)) remaining.push(item);
    else {
      if (current) remaining.push(current);
      best[item.heroId] = item;
    }
  }
  return { equippedWeapons: best, weaponInventory: remaining };
}

export function salvageUnusedWeapons(weapons: Weapon[]) {
  return weapons.reduce((total, weapon) => {
    if (weapon.locked) return total;
    const { gold, shards } = salvageValue(weapon);
    return { gold: total.gold + gold, shards: total.shards + shards };
  }, { gold: 0, shards: 0 });
}

export function previewUnusedSalvage(weapons: readonly Weapon[]) {
  let count = 0;
  let gold = 0;
  let shards = 0;
  for (const weapon of weapons) {
    if (weapon.locked) continue;
    count++;
    const value = salvageValue(weapon);
    gold += value.gold;
    shards += value.shards;
  }
  return { count, gold, shards };
}

export function previewBagSummary(weapons: readonly Weapon[]) {
  const counts = { legendary: 0, epic: 0, rare: 0, common: 0, locked: 0 };
  for (const weapon of weapons) {
    counts[weapon.rarity]++;
    if (weapon.locked) counts.locked++;
  }
  return counts;
}

export function weaponRollQuality(weapon: Weapon): { percent: number; grade: '神品' | '极品' | '优良' | '普通'; color: string } {
  if (!weapon.affixes.length) return { percent: 0, grade: '普通', color: '#94a3b8' };
  const ratioSum = weapon.affixes.reduce((sum, affix) => {
    const maxVal = maxAffixValue(affix.type, weapon.rarity);
    return sum + Math.min(1, Math.max(0, affix.value / Math.max(1, maxVal)));
  }, 0);
  const percent = Math.round((ratioSum / weapon.affixes.length) * 100);
  if (percent >= 92) return { percent, grade: '神品', color: '#fde047' };
  if (percent >= 78) return { percent, grade: '极品', color: '#c084fc' };
  if (percent >= 60) return { percent, grade: '优良', color: '#38bdf8' };
  return { percent, grade: '普通', color: '#94a3b8' };
}

export function previewBestEquipChanges(equippedWeapons: EquippedWeapons, weaponInventory: readonly Weapon[]) {
  const best = autoEquipBestWeapons({ equippedWeapons, weaponInventory: [...weaponInventory] }).equippedWeapons;
  let count = 0;
  let totalDelta = 0;
  for (const heroId of heroes) {
    const prev = equippedWeapons[heroId];
    const next = best[heroId];
    if (next && next.id !== prev?.id) {
      count++;
      totalDelta += weaponPowerScore(next) - (prev ? weaponPowerScore(prev) : 0);
    }
  }
  return { count, totalDelta };
}

export interface EquippedGearSummary {
  equippedCount: number;
  totalSlots: number;
  totalPower: number;
  avgEnhance: number;
  avgQualityPct: number;
  legendaryCount: number;
}

export function getEquippedGearSummary(equippedWeapons: EquippedWeapons): EquippedGearSummary {
  const list = heroes.map(h => equippedWeapons[h]).filter((w): w is Weapon => Boolean(w));
  if (list.length === 0) {
    return { equippedCount: 0, totalSlots: heroes.length, totalPower: 0, avgEnhance: 0, avgQualityPct: 0, legendaryCount: 0 };
  }
  const totalPower = list.reduce((sum, w) => sum + weaponPowerScore(w), 0);
  const avgEnhance = Math.round((list.reduce((sum, w) => sum + (w.enhanceLevel ?? 0), 0) / list.length) * 10) / 10;
  const avgQualityPct = Math.round(list.reduce((sum, w) => sum + weaponRollQuality(w).percent, 0) / list.length);
  const legendaryCount = list.filter(w => w.rarity === 'legendary').length;
  return {
    equippedCount: list.length,
    totalSlots: heroes.length,
    totalPower,
    avgEnhance,
    avgQualityPct,
    legendaryCount,
  };
}

export interface ForgeAffordability {
  weaponBoxes: number;
  gemCrafts: number;
  relicShardForges: number;
  relicGemForges: number;
}

export function getForgeAffordability(
  gems: number,
  relicShards: number,
  gemCraftShardCost = 2,
  relicShardCost = 1,
  relicGemCost = 15,
): ForgeAffordability {
  const safeGems = Math.max(0, Math.floor(gems) || 0);
  const safeShards = Math.max(0, Math.floor(relicShards) || 0);
  return {
    weaponBoxes: Math.floor(safeGems / FORGE_COST),
    gemCrafts: gemCraftShardCost > 0 ? Math.floor(safeShards / gemCraftShardCost) : 0,
    relicShardForges: relicShardCost > 0 ? Math.floor(safeShards / relicShardCost) : 0,
    relicGemForges: relicGemCost > 0 ? Math.floor(safeGems / relicGemCost) : 0,
  };
}

export interface BagCapacityStatus {
  count: number;
  capacity: number;
  freeSlots: number;
  percent: number;
  nearFull: boolean;
  full: boolean;
}

export function getBagCapacityStatus(count: number, capacity = WEAPON_CAPACITY): BagCapacityStatus {
  const cap = Math.max(1, Math.floor(capacity) || WEAPON_CAPACITY);
  const safe = Math.min(cap, Math.max(0, Math.floor(count) || 0));
  const percent = Math.round((safe / cap) * 100);
  return {
    count: safe,
    capacity: cap,
    freeSlots: Math.max(0, cap - safe),
    percent,
    nearFull: percent >= 80,
    full: safe >= cap,
  };
}

export function getAutoSalvageDescription(filter: AutoSalvageFilter): string {
  if (filter === 'off') return '已关闭：所有战斗掉落均直接收入背包（背包满时按最低评分处理）。';
  if (filter === 'common') return '自动分解普通掉落（跳过空槽英雄），保留稀有、史诗与传奇。';
  return '自动分解稀有及以下掉落（跳过空槽英雄），仅保留史诗与传奇极品。';
}

export interface EnhanceAllPreview {
  upgrades: number;
  goldCost: number;
}

export function previewEnhanceAllEquipped(equippedWeapons: EquippedWeapons, gold: number): EnhanceAllPreview {
  let remGold = Math.max(0, Number.isFinite(gold) ? gold : 0);
  const sim: { rarity: WeaponRarity; enhanceLevel: number }[] = [];
  for (const w of Object.values(equippedWeapons)) {
    if (w) sim.push({ rarity: w.rarity, enhanceLevel: w.enhanceLevel ?? 0 });
  }
  let upgrades = 0;
  let goldCost = 0;
  while (sim.length > 0) {
    let bestIdx = -1;
    let bestCost = Infinity;
    for (let i = 0; i < sim.length; i++) {
      const item = sim[i];
      if (item.enhanceLevel >= MAX_WEAPON_ENHANCE) continue;
      const cost = weaponEnhanceCost(item as Weapon);
      if (cost <= remGold && cost < bestCost) {
        bestCost = cost;
        bestIdx = i;
      }
    }
    if (bestIdx < 0) break;
    remGold -= bestCost;
    goldCost += bestCost;
    sim[bestIdx].enhanceLevel += 1;
    upgrades += 1;
  }
  return { upgrades, goldCost };
}

export interface AscendAllPreview {
  count: number;
  goldCost: number;
  shardCost: number;
}

export function previewAscendAllEquipped(
  equippedWeapons: EquippedWeapons,
  gold: number,
  relicShards: number,
): AscendAllPreview {
  let remGold = Math.max(0, Number.isFinite(gold) ? gold : 0);
  let remShards = Math.max(0, Number.isFinite(relicShards) ? relicShards : 0);
  const sim: { rarity: WeaponRarity }[] = [];
  for (const w of Object.values(equippedWeapons)) {
    if (w) sim.push({ rarity: w.rarity });
  }
  let count = 0;
  let goldCost = 0;
  let shardCost = 0;
  let progressed = true;
  while (progressed) {
    progressed = false;
    for (const item of sim) {
      const cost = WEAPON_ASCEND_COST[item.rarity];
      if (!cost) continue;
      if (remShards >= cost.shards && remGold >= cost.gold) {
        remShards -= cost.shards;
        remGold -= cost.gold;
        shardCost += cost.shards;
        goldCost += cost.gold;
        item.rarity = cost.nextRarity;
        count += 1;
        progressed = true;
      }
    }
  }
  return { count, goldCost, shardCost };
}

export interface CleanBagPreview {
  toLock: number;
  toSalvage: number;
  gold: number;
  shards: number;
}

export function previewCleanBagSafely(weapons: readonly Weapon[], minGodRollPercent = 85): CleanBagPreview {
  let toLock = 0;
  let toSalvage = 0;
  let gold = 0;
  let shards = 0;
  for (const w of weapons) {
    if (w.locked) continue;
    const isProtected = w.rarity === 'epic' || w.rarity === 'legendary' || weaponRollQuality(w).percent >= minGodRollPercent;
    if (isProtected) {
      toLock++;
    } else {
      toSalvage++;
      const val = salvageValue(w);
      gold += val.gold;
      shards += val.shards;
    }
  }
  return { toLock, toSalvage, gold, shards };
}

export interface EnhanceWeaponMaxPreview {
  upgrades: number;
  targetLevel: number;
  goldCost: number;
}

export function previewEnhanceWeaponMax(weapon: Weapon, gold: number): EnhanceWeaponMaxPreview {
  let remGold = Math.max(0, Number.isFinite(gold) ? gold : 0);
  let level = Math.min(MAX_WEAPON_ENHANCE, Math.max(0, weapon.enhanceLevel ?? 0));
  let upgrades = 0;
  let goldCost = 0;
  while (level < MAX_WEAPON_ENHANCE) {
    const cost = weaponEnhanceCost({ ...weapon, enhanceLevel: level });
    if (cost > remGold) break;
    remGold -= cost;
    goldCost += cost;
    level += 1;
    upgrades += 1;
  }
  return { upgrades, targetLevel: level, goldCost };
}

export function getWeaponReforgeAdvice(weapon: Weapon): string {
  const { percent, grade } = weaponRollQuality(weapon);
  if (percent >= 92) return `✨ 已达${grade}(${percent}%)，建议锁定保留，无需继续洗练！`;
  if (percent >= 78) return `💎 ${grade}胚子(${percent}%)，可锁单条核心词条定向精洗。`;
  return `🔄 当前完美度 ${percent}%（${grade}），推荐洗练或「洗至更强」冲高分。`;
}

export function getWeaponPowerGrade(weapon: Weapon): { grade: 'EX' | 'S' | 'A' | 'B' | 'C'; color: string } {
  const score = weaponPowerScore(weapon);
  if (score >= 220) return { grade: 'EX', color: '#2dd4bf' };
  if (score >= 150) return { grade: 'S', color: '#fde047' };
  if (score >= 90) return { grade: 'A', color: '#c084fc' };
  if (score >= 45) return { grade: 'B', color: '#38bdf8' };
  return { grade: 'C', color: '#94a3b8' };
}

export function isWeapon(item: unknown): item is Weapon {
  if (!item || typeof item !== 'object') return false;
  const { id, heroId, name, rarity, rollProgress, enhanceLevel = 0, locked = false, affixes } = item as Weapon;
  return typeof id === 'string' && id.length > 0 && heroes.includes(heroId) && rarities.includes(rarity)
    && typeof locked === 'boolean'
    && Number.isInteger(enhanceLevel) && enhanceLevel >= 0 && enhanceLevel <= MAX_WEAPON_ENHANCE
    && (rollProgress === undefined || (Number.isFinite(rollProgress) && rollProgress >= 0 && rollProgress <= 1))
    && name === weaponName(heroId, rarity) && Array.isArray(affixes)
    && affixes.length === WEAPON_RARITIES[rarity].count
    && affixes.every(affix => affix && Object.hasOwn(affixDefs, affix.type) && Number.isInteger(affix.value)
      && affix.value > 0 && affix.value <= maxAffixValue(affix.type, rarity))
    && new Set(affixes.map(affix => affix.type)).size === affixes.length;
}
