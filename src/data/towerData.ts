import { achievementMultiplier } from '@/data/eventsAndAchievements';
import { getStreakGoldBonus } from '@/data/dailyStreak';
import { getFormationDef, type FormationId } from '@/data/formations';
import { getGemResonance, getGlobalGemGoldBonus, getHeroGemBonuses, type EquippedGems } from '@/data/gems';
import { LAST_STAND_BONUS } from '@/data/lastStand';
import { bossMomentumMultiplier } from '@/data/bossMomentum';
import type { WeatherDef } from '@/data/weather';
import { medalCritPercent, type MedalId } from '@/data/medals';
import type { DailyMutator } from '@/data/mutators';
import { RELIC_STEP, type RelicLevels } from '@/data/relics';
import { resonanceBonuses } from '@/data/resonances';
import { synergyBonuses, type SynergyUnits } from '@/data/synergies';
import { chipBonuses, type ChipId } from '@/data/tacticalChips';
import { aggregateWeaponBonuses, type EquippedWeapons } from '@/data/weapons';
import { weaponCodexCritPercent } from '@/data/weaponCodex';
import { getPrestigeBonuses } from '@/data/prestige';
import { activeSpec, SPEC_UNLOCK_LEVEL, type HeroSpecs } from '@/data/specializations';
import { runeEffects, type BuffRuneEffects } from './skillRunes';

export type HeroId = 'yanxiong' | 'laopeng' | 'laosi' | 'xiaoshuo' | 'wangmengxin';
export type UnitId = 'rifleman' | 'shotgunner' | 'frostmage' | 'rocket' | 'sniper';

export interface UnitDef {
  id: UnitId;
  name: string;
  heroId: HeroId;
  roleTag: string;
  color: string;
  tint: number;
  baseCost: number;
  costGrowth: number;
  baseDamage: number;
  damagePerLevel: number;
  fireRate: number; // shots/sec per soldier
  pellets: number; // e.g., shotgun fires 4 pellets
  splashRadius: number;
  knockback: number;
  slowAmount: number;
  unlockCost: number;
}

export const UNIT_DEFS: UnitDef[] = [
  {
    id: 'rifleman',
    name: '步枪兵 · 老司小队',
    heroId: 'laosi',
    roleTag: '高频点射',
    color: '#5ef2db',
    tint: 0x5ef2db,
    baseCost: 25,
    costGrowth: 1.15,
    baseDamage: 18,
    damagePerLevel: 7,
    fireRate: 2.6,
    pellets: 1,
    splashRadius: 0,
    knockback: 8,
    slowAmount: 0,
    unlockCost: 0,
  },
  {
    id: 'shotgunner',
    name: '霰弹枪手 · 言熊防线',
    heroId: 'yanxiong',
    roleTag: '近距击退',
    color: '#f59e0b',
    tint: 0xf59e0b,
    baseCost: 80,
    costGrowth: 1.16,
    baseDamage: 14,
    damagePerLevel: 5,
    fireRate: 1.4,
    pellets: 4,
    splashRadius: 24,
    knockback: 38,
    slowAmount: 0,
    unlockCost: 120,
  },
  {
    id: 'frostmage',
    name: '冰火炮手 · 老彭法阵',
    heroId: 'laopeng',
    roleTag: '范围减速',
    color: '#a78bfa',
    tint: 0xa78bfa,
    baseCost: 180,
    costGrowth: 1.17,
    baseDamage: 42,
    damagePerLevel: 15,
    fireRate: 1.0,
    pellets: 1,
    splashRadius: 68,
    knockback: 16,
    slowAmount: 0.45,
    unlockCost: 350,
  },
  {
    id: 'rocket',
    name: '火箭兵 · 王萌新爆破',
    heroId: 'wangmengxin',
    roleTag: '重型溅射',
    color: '#86efac',
    tint: 0x86efac,
    baseCost: 360,
    costGrowth: 1.18,
    baseDamage: 95,
    damagePerLevel: 32,
    fireRate: 0.65,
    pellets: 1,
    splashRadius: 96,
    knockback: 46,
    slowAmount: 0.15,
    unlockCost: 800,
  },
  {
    id: 'sniper',
    name: '圣光狙击 · 小硕审判',
    heroId: 'xiaoshuo',
    roleTag: '超远斩杀',
    color: '#fde047',
    tint: 0xfde047,
    baseCost: 650,
    costGrowth: 1.19,
    baseDamage: 160,
    damagePerLevel: 55,
    fireRate: 0.9,
    pellets: 1,
    splashRadius: 36,
    knockback: 26,
    slowAmount: 0,
    unlockCost: 1600,
  },
];

interface TraitEffects {
  extraPellets?: number;
  pierce?: number;
  critBonus?: number;
  knockbackScale?: number;
  splashScale?: number;
  damageScale?: number;
  slowMs?: number;
  corrosion?: number;
  execute?: number;
  healEvery?: number;
}

interface UnitTrait {
  level: 10 | 25 | 50;
  name: string;
  description: string;
  effect: TraitEffects;
}

export const UNIT_TRAITS: Record<string, UnitTrait[]> = {
  rifleman: [
    { level: 10, name: '双连发', description: '每次射击额外发射 1 枚子弹', effect: { extraPellets: 1 } },
    { level: 25, name: '穿甲弹', description: '子弹额外穿透 1 个目标', effect: { pierce: 1 } },
    { level: 50, name: '致命精准', description: '暴击率 +15%', effect: { critBonus: 0.15 } },
  ],
  shotgunner: [
    { level: 10, name: '宽幅散射', description: '每次射击额外发射 2 枚弹丸', effect: { extraPellets: 2 } },
    { level: 25, name: '震撼冲击', description: '击退距离 +40%', effect: { knockbackScale: 1.4 } },
    { level: 50, name: '燃烧霰弹', description: '伤害 +30%，溅射半径 +50%', effect: { damageScale: 1.3, splashScale: 1.5 } },
  ],
  frostmage: [
    { level: 10, name: '极寒霜环', description: '减速时间延长至 3.5 秒', effect: { slowMs: 3500 } },
    { level: 25, name: '熔岩余烬', description: '溅射半径 +30%', effect: { splashScale: 1.3 } },
    { level: 50, name: '元素过载', description: '伤害 +45%', effect: { damageScale: 1.45 } },
  ],
  rocket: [
    { level: 10, name: '集束弹头', description: '溅射半径 +25%', effect: { splashScale: 1.25 } },
    { level: 25, name: '酸液腐蚀', description: '对减速或受伤目标伤害 +25%', effect: { corrosion: 1.25 } },
    { level: 50, name: '史莱姆核弹', description: '伤害 +55%', effect: { damageScale: 1.55 } },
  ],
  sniper: [
    { level: 10, name: '圣光穿透', description: '子弹额外穿透 2 个目标', effect: { pierce: 2 } },
    { level: 25, name: '审判处决', description: '对生命低于 40% 的目标造成 1.8 倍伤害', effect: { execute: 1.8 } },
    { level: 50, name: '晨曦庇护', description: '每击杀 15 个目标，恢复 1 点防线', effect: { healEvery: 15 } },
  ],
};

export interface ActiveSkillDef {
  id: 'missile' | 'lightning' | 'barrage';
  name: string;
  icon: string;
  cooldownSec: number;
  color: string;
  description: string;
}

export const ACTIVE_SKILLS: ActiveSkillDef[] = [
  { id: 'missile', name: '导弹齐射', icon: '🚀', cooldownSec: 12, color: '#38bdf8', description: '向尸堆中心发射高爆导弹，击退并重创尸山' },
  { id: 'lightning', name: '连锁闪电', icon: '⚡', cooldownSec: 20, color: '#818cf8', description: '召唤天雷连锁劈击，优先打击首领' },
  { id: 'barrage', name: '火力覆盖', icon: '☄️', cooldownSec: 32, color: '#fb7185', description: '连续轰炸，覆盖整条道路！' },
];

export interface HeroActiveBuffDef {
  id: 'yanxiong' | 'laopeng' | 'laosi';
  heroId: HeroId;
  name: string;
  buffTitle: string;
  durationSec: number;
  cooldownSec: number;
  color: string;
  description: string;
}

export const HERO_BUFF_SKILLS: HeroActiveBuffDef[] = [
  { id: 'yanxiong', heroId: 'yanxiong', name: '言熊', buffTitle: '狂熊震撼弹', durationSec: 12, cooldownSec: 24, color: '#f59e0b', description: '击退 ×2 · 立即修复 2 点防线' },
  { id: 'laosi', heroId: 'laosi', name: '老司', buffTitle: '极速倾泻', durationSec: 14, cooldownSec: 26, color: '#5ef2db', description: '全队射速 ×2' },
  { id: 'laopeng', heroId: 'laopeng', name: '老彭', buffTitle: '冰霜领域', durationSec: 15, cooldownSec: 30, color: '#c084fc', description: '伤害 ×2.2 · 金币掉落 ×2' },
];

export type BuyMode = 1 | 10 | 'max';
export type SkillId = ActiveSkillDef['id'];
export type BuffId = HeroActiveBuffDef['id'];
export const MAX_SKILL_LEVEL = 10;
export const skillUpgradeCost = (level: number) => 4 + level * 2;
export const skillMultiplier = (id: SkillId, level: number) =>
  ({ missile: 2.4, lightning: 1.8, barrage: 1.6 })[id] * (1 + (level - 1) * 0.2);
const cooldownScale = (units?: SynergyUnits, mutator?: DailyMutator | null, specs?: HeroSpecs) =>
  (mutator?.modifiers.cooldownMultiplier ?? 1) * (activeSpec(units, specs, 'rocket') === 'bounty-hunter' ? 0.9 : 1);
export const heroBuffCooldown = (def: HeroActiveBuffDef, units?: SynergyUnits, mutator?: DailyMutator | null, specs?: HeroSpecs) =>
  def.cooldownSec * cooldownScale(units, mutator, specs);
export const applySkillCooldownBonuses = (seconds: number, relics?: RelicLevels, chips: ChipId[] = [],
  units?: SynergyUnits, mutator: DailyMutator | null = null, specs?: HeroSpecs, weather?: WeatherDef) =>
  seconds * (100 - (relics?.tome ?? 0) * RELIC_STEP.cooldown) / 100
  * (1 - chipBonuses(chips).cooldown) * (1 - synergyBonuses(units).cooldown) * cooldownScale(units, mutator, specs)
  * (weather?.cooldownScale ?? 1);
export const skillCooldown = (def: ActiveSkillDef, level: number, relics?: RelicLevels, chips: ChipId[] = [],
  units?: SynergyUnits, mutator: DailyMutator | null = null, specs?: HeroSpecs, weather?: WeatherDef) =>
  applySkillCooldownBonuses(Math.round(def.cooldownSec * (1 - (level - 1) * 0.04) * 10) / 10, relics, chips, units, mutator, specs, weather);
export const buffDuration = (def: HeroActiveBuffDef, level: number) =>
  def.durationSec + level - 1 + runeEffects(def.id, level).durationBonus;

export const TALENT_DEFS = [
  { id: 'critChance', name: '致命一击', icon: '🎯', effect: '暴击率', step: 4, currency: 'gems' },
  { id: 'critDamage', name: '爆裂弹头', icon: '💥', effect: '暴击伤害', step: 25, currency: 'gold' },
  { id: 'fireRate', name: '弹药装填', icon: '🔩', effect: '全队射速', step: 8, currency: 'gems' },
  { id: 'knockback', name: '冲击波强化', icon: '🌊', effect: '全队击退', step: 12, currency: 'gold' },
  { id: 'goldBonus', name: '战地搜刮', icon: '🪙', effect: '金币获取', step: 15, currency: 'gold' },
  { id: 'wallArmor', name: '合金加固', icon: '🛡️', effect: '每关防线上限', step: 2, currency: 'gold' },
] as const;
export type TalentDef = typeof TALENT_DEFS[number];
export type TalentId = TalentDef['id'];
export type TalentLevels = Record<TalentId, number>;
export const MAX_TALENT_LEVEL = 10;
export const talentUpgradeCost = (def: TalentDef, level: number) =>
  def.currency === 'gold' ? Math.round(200 * 1.7 ** level) : 5 + level * 3;

export interface TreeProgressSummary {
  totalLevels: number;
  maxTotalLevels: number;
  maxedCount: number;
  completionPct: number;
}

export function getTalentSummary(levels: TalentLevels): TreeProgressSummary {
  let totalLevels = 0;
  let maxedCount = 0;
  for (const def of TALENT_DEFS) {
    const lv = Math.min(MAX_TALENT_LEVEL, Math.max(0, Math.floor(levels[def.id]) || 0));
    totalLevels += lv;
    if (lv >= MAX_TALENT_LEVEL) maxedCount += 1;
  }
  const maxTotalLevels = TALENT_DEFS.length * MAX_TALENT_LEVEL;
  return { totalLevels, maxTotalLevels, maxedCount, completionPct: Math.round((totalLevels / maxTotalLevels) * 100) };
}

export interface UpgradeAllTalentsPreview {
  upgrades: number;
  goldCost: number;
  gemCost: number;
}

export function previewUpgradeAllTalents(levels: TalentLevels, gold: number, gems: number): UpgradeAllTalentsPreview {
  const wallet = {
    gold: Math.max(0, Number.isFinite(gold) ? gold : 0),
    gems: Math.max(0, Number.isFinite(gems) ? gems : 0),
  };
  const sim = { ...levels };
  let upgrades = 0;
  let goldCost = 0;
  let gemCost = 0;
  while (true) {
    let best: { def: TalentDef; cost: number } | null = null;
    for (const def of TALENT_DEFS) {
      const lv = sim[def.id] ?? 0;
      if (lv >= MAX_TALENT_LEVEL) continue;
      const cost = talentUpgradeCost(def, lv);
      if (cost <= wallet[def.currency] && (!best || cost < best.cost)) {
        best = { def, cost };
      }
    }
    if (!best) break;
    wallet[best.def.currency] -= best.cost;
    if (best.def.currency === 'gems') gemCost += best.cost;
    else goldCost += best.cost;
    sim[best.def.id] = (sim[best.def.id] ?? 0) + 1;
    upgrades += 1;
  }
  return { upgrades, goldCost, gemCost };
}

export interface UpgradeAllUnitsPreview {
  upgrades: number;
  goldCost: number;
}

export function previewUpgradeAllUnits(
  units: Record<UnitId, { unlocked: boolean; level: number }>,
  gold: number,
  maxSteps = 50,
): UpgradeAllUnitsPreview {
  let remGold = Math.max(0, Number.isFinite(gold) ? gold : 0);
  const simLevels: Record<string, number> = {};
  for (const def of UNIT_DEFS) {
    if (units[def.id]?.unlocked) simLevels[def.id] = units[def.id].level;
  }
  let upgrades = 0;
  let goldCost = 0;
  const limit = Math.max(1, Math.floor(maxSteps) || 50);
  while (upgrades < limit) {
    let bestDef: typeof UNIT_DEFS[number] | null = null;
    let bestCost = Infinity;
    for (const def of UNIT_DEFS) {
      if (!(def.id in simLevels)) continue;
      const cost = unitUpgradeCost(def, simLevels[def.id]);
      if (cost <= remGold && cost < bestCost) {
        bestCost = cost;
        bestDef = def;
      }
    }
    if (!bestDef) break;
    remGold -= bestCost;
    goldCost += bestCost;
    simLevels[bestDef.id] += 1;
    upgrades += 1;
  }
  return { upgrades, goldCost };
}

export interface UpgradeAllSkillsPreview {
  upgrades: number;
  gemCost: number;
}

export function previewUpgradeAllSkills(
  skillLevels: Record<SkillId, number>,
  heroBuffLevels: Record<HeroActiveBuffDef['id'], number>,
  gems: number,
): UpgradeAllSkillsPreview {
  let remGems = Math.max(0, Number.isFinite(gems) ? gems : 0);
  const pool: number[] = [
    ...ACTIVE_SKILLS.map(s => Math.min(MAX_SKILL_LEVEL, Math.max(1, Math.floor(skillLevels[s.id]) || 1))),
    ...HERO_BUFF_SKILLS.map(b => Math.min(MAX_SKILL_LEVEL, Math.max(1, Math.floor(heroBuffLevels[b.id]) || 1))),
  ];
  let upgrades = 0;
  let gemCost = 0;
  while (true) {
    let bestIdx = -1;
    let bestCost = Infinity;
    for (let i = 0; i < pool.length; i++) {
      if (pool[i] >= MAX_SKILL_LEVEL) continue;
      const cost = skillUpgradeCost(pool[i]);
      if (cost <= remGems && cost < bestCost) {
        bestCost = cost;
        bestIdx = i;
      }
    }
    if (bestIdx < 0) break;
    remGems -= bestCost;
    gemCost += bestCost;
    pool[bestIdx] += 1;
    upgrades += 1;
  }
  return { upgrades, gemCost };
}

export interface UnlockAllUnitsPreview {
  count: number;
  goldCost: number;
  names: string[];
}

export function previewUnlockAllUnits(
  units: Record<UnitId, { unlocked: boolean }>,
  gold: number,
): UnlockAllUnitsPreview {
  let remGold = Math.max(0, Number.isFinite(gold) ? gold : 0);
  let count = 0;
  let goldCost = 0;
  const names: string[] = [];
  for (const def of UNIT_DEFS) {
    if (units[def.id]?.unlocked) continue;
    if (def.unlockCost <= remGold) {
      remGold -= def.unlockCost;
      goldCost += def.unlockCost;
      count += 1;
      names.push(def.name);
    }
  }
  return { count, goldCost, names };
}

export interface BestValueUnitUpgrade {
  unitId: UnitId;
  dpsGain: number;
  cost: number;
  dpsPerGold: number;
}

export function getBestValueUnitUpgrade(
  units: Record<UnitId, { unlocked: boolean; level: number; stars: number; count: number }>,
): BestValueUnitUpgrade | null {
  let best: BestValueUnitUpgrade | null = null;
  for (const def of UNIT_DEFS) {
    const u = units[def.id];
    if (!u?.unlocked) continue;
    const cost = unitUpgradeCost(def, u.level);
    if (cost <= 0) continue;
    const curDps = unitDamage(def, Math.max(1, u.level), u.stars) * def.fireRate * def.pellets * Math.max(1, u.count);
    const nextLevel = u.level + 1;
    const nextUnit = unitAtLevel(def.id, nextLevel);
    const nextDps = unitDamage(def, nextLevel, nextUnit.stars) * def.fireRate * def.pellets * Math.max(1, nextUnit.count);
    const dpsGain = Math.max(0, nextDps - curDps);
    const dpsPerGold = dpsGain / cost;
    if (!best || dpsPerGold > best.dpsPerGold) {
      best = { unitId: def.id, dpsGain, cost, dpsPerGold };
    }
  }
  return best;
}

export function getSkillSummary(levels: Record<SkillId, number>): TreeProgressSummary {
  let totalLevels = 0;
  let maxedCount = 0;
  for (const skill of ACTIVE_SKILLS) {
    const lv = Math.min(MAX_SKILL_LEVEL, Math.max(1, Math.floor(levels[skill.id]) || 1));
    totalLevels += lv;
    if (lv >= MAX_SKILL_LEVEL) maxedCount += 1;
  }
  const maxTotalLevels = ACTIVE_SKILLS.length * MAX_SKILL_LEVEL;
  return { totalLevels, maxTotalLevels, maxedCount, completionPct: Math.round((totalLevels / maxTotalLevels) * 100) };
}

export interface WallUpgradeSummary {
  level: number;
  maxLevel: number;
  maxed: boolean;
  progressPct: number;
  affordableLevels: number;
  totalAffordableCost: number;
}

export function getWallUpgradeSummary(wallLevel: number, gold: number): WallUpgradeSummary {
  const level = Math.min(MAX_WALL_LEVEL, Math.max(1, Math.floor(wallLevel) || 1));
  const maxed = level >= MAX_WALL_LEVEL;
  let affordableLevels = 0;
  let totalAffordableCost = 0;
  let budget = Math.max(0, gold);
  let cur = level;
  while (cur < MAX_WALL_LEVEL) {
    const cost = wallUpgradeCost(cur);
    if (budget < cost) break;
    budget -= cost;
    totalAffordableCost += cost;
    affordableLevels += 1;
    cur += 1;
  }
  return {
    level,
    maxLevel: MAX_WALL_LEVEL,
    maxed,
    progressPct: Math.round((level / MAX_WALL_LEVEL) * 100),
    affordableLevels,
    totalAffordableCost,
  };
}
export const maxBreach = (levels: TalentLevels, relics?: RelicLevels) =>
  20 + levels.wallArmor * 2 + (relics?.bowl ?? 0) * RELIC_STEP.wall;
export const comboBonus = (kills: number) => kills >= 100 ? 50 : kills >= 50 ? 25 : kills >= 20 ? 10 : 0;

export interface NextComboTier {
  currentBonus: number;
  nextTarget: number;
  killsNeeded: number;
  nextBonus: number;
}

const COMBO_TIERS = [
  { target: 20, bonus: 10 },
  { target: 50, bonus: 25 },
  { target: 100, bonus: 50 },
] as const;

export function getNextComboTier(kills: number): NextComboTier | null {
  const k = Math.max(0, Math.floor(kills) || 0);
  const next = COMBO_TIERS.find(t => k < t.target);
  if (!next) return null;
  return {
    currentBonus: comboBonus(k),
    nextTarget: next.target,
    killsNeeded: next.target - k,
    nextBonus: next.bonus,
  };
}

export interface QuestProgress {
  current: number;
  target: number;
  remaining: number;
  percent: number;
  ready: boolean;
}

export function getQuestProgress(questKills: number, questTarget: number): QuestProgress {
  const target = Math.max(1, Math.floor(questTarget) || 1);
  const current = Math.max(0, Math.floor(questKills) || 0);
  const clamped = Math.min(target, current);
  return {
    current: clamped,
    target,
    remaining: Math.max(0, target - clamped),
    percent: Math.round((clamped / target) * 100),
    ready: current >= target,
  };
}

export interface NextUnitTrait {
  trait: UnitTrait;
  levelsRemaining: number;
}

export function getNextUnitTrait(unitId: UnitId, level: number): NextUnitTrait | null {
  const lv = Math.max(0, Math.floor(level) || 0);
  const next = (UNIT_TRAITS[unitId] ?? []).find(t => lv < t.level);
  if (!next) return null;
  return { trait: next, levelsRemaining: next.level - lv };
}

export interface SquadMaturitySummary {
  unlockedCount: number;
  totalUnits: number;
  totalLevels: number;
  totalStars: number;
  awakenedTraits: number;
  maxTraits: number;
}

export function getSquadMaturitySummary(
  units: Readonly<Record<string, { unlocked: boolean; level: number; stars?: number }>>,
): SquadMaturitySummary {
  let unlockedCount = 0;
  let totalLevels = 0;
  let totalStars = 0;
  let awakenedTraits = 0;
  let maxTraits = 0;
  for (const def of UNIT_DEFS) {
    const traits = UNIT_TRAITS[def.id] ?? [];
    maxTraits += traits.length;
    const u = units[def.id];
    if (!u?.unlocked) continue;
    unlockedCount += 1;
    totalLevels += Math.max(0, Math.floor(u.level) || 0);
    totalStars += Math.max(0, Math.floor(u.stars ?? 0) || 0);
    awakenedTraits += traits.filter(t => u.level >= t.level).length;
  }
  return {
    unlockedCount,
    totalUnits: UNIT_DEFS.length,
    totalLevels,
    totalStars,
    awakenedTraits,
    maxTraits,
  };
}

export interface ReadySkillsSummary {
  readyActive: number;
  readyBuffs: number;
  ultimateReady: boolean;
  totalReady: number;
}

export function countReadySkills(
  skillCooldowns: Readonly<Record<string, number>>,
  heroCooldowns: Readonly<Record<string, number>>,
  ultimateEnergy: number,
  now: number,
): ReadySkillsSummary {
  const readyActive = ACTIVE_SKILLS.filter(sk => (skillCooldowns[sk.id] ?? 0) <= now).length;
  const readyBuffs = HERO_BUFF_SKILLS.filter(hb => (heroCooldowns[hb.id] ?? 0) <= now).length;
  const ultimateReady = ultimateEnergy >= 100;
  return {
    readyActive,
    readyBuffs,
    ultimateReady,
    totalReady: readyActive + readyBuffs + (ultimateReady ? 1 : 0),
  };
}

export const GAME_SPEED_LABELS = { 1: '标准', 2: '疾行', 3: '极速' } as const;

export function nextGameSpeed(speed: 1 | 2 | 3): 1 | 2 | 3 {
  return speed === 1 ? 2 : speed === 2 ? 3 : 1;
}

export interface GoldBoostRemaining {
  active: boolean;
  secondsLeft: number;
  label: string;
}

export function getGoldBoostRemaining(goldBoostUntil: number, now = Date.now()): GoldBoostRemaining {
  const secondsLeft = Math.max(0, Math.ceil((goldBoostUntil - now) / 1000));
  if (secondsLeft <= 0) return { active: false, secondsLeft: 0, label: '未激活' };
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  return {
    active: true,
    secondsLeft,
    label: mins > 0 ? `${mins}分${String(secs).padStart(2, '0')}秒` : `${secs}秒`,
  };
}

export interface WallRepairNeed {
  missingHp: number;
  hpPct: number;
  full: boolean;
  label: string;
}

export function getWallRepairNeed(breachHp: number, breachMaxHp: number): WallRepairNeed {
  const safeMax = Math.max(1, Math.round(breachMaxHp));
  const safeHp = Math.max(0, Math.min(safeMax, Math.round(breachHp)));
  const missingHp = safeMax - safeHp;
  const hpPct = Math.round((safeHp / safeMax) * 100);
  const full = missingHp <= 0;
  return {
    missingHp,
    hpPct,
    full,
    label: full
      ? `防线满血 (${safeMax}/${safeMax}) · 无需维修`
      : `当前 ${safeHp}/${safeMax} (${hpPct}%) · 立即修复 +${missingHp} 点`,
  };
}

export interface ActiveBuffsSummary {
  heroBuffCount: number;
  totalBuffCount: number;
  hiddenHeroBuffCount: number;
  longestSecondsLeft: number;
  label: string;
}

export function getActiveBuffsSummary(
  activeBuffs: readonly { id: string; expiresAt: number; heroId?: string }[],
  goldBoostUntil: number,
  now = Date.now(),
): ActiveBuffsSummary {
  const live = activeBuffs.filter(b => b.expiresAt > now);
  const heroBuffCount = live.filter(b => Boolean(b.heroId)).length;
  const goldBoostLeft = Math.max(0, Math.ceil((goldBoostUntil - now) / 1000));
  const totalBuffCount = live.length + (goldBoostLeft > 0 ? 1 : 0);
  const hiddenHeroBuffCount = Math.max(0, heroBuffCount - 2);
  let longestSecondsLeft = goldBoostLeft;
  for (const b of live) {
    const sec = Math.max(0, Math.ceil((b.expiresAt - now) / 1000));
    if (sec > longestSecondsLeft) longestSecondsLeft = sec;
  }
  return {
    heroBuffCount,
    totalBuffCount,
    hiddenHeroBuffCount,
    longestSecondsLeft,
    label: totalBuffCount > 0 ? `🔥 ${totalBuffCount} 项增益生效中（最长 ${longestSecondsLeft}秒）` : '当前无生效增益',
  };
}
export const hasDoubleGold = (boostUntil: number, buffs: { id: string; expiresAt: number }[], now: number) =>
  boostUntil > now || buffs.some(buff => buff.id === 'laopeng' && buff.expiresAt > now);
export const goldMultiplier = (levels: TalentLevels, relics?: RelicLevels, equippedWeapons?: EquippedWeapons, prestigeMedals = 0,
  resonance = resonanceBonuses(equippedWeapons, relics), equippedGems?: EquippedGems, streakDays = 0) =>
  (1 + levels.goldBonus * 0.15) * (1 + (relics?.abacus ?? 0) * RELIC_STEP.gold / 100)
  * (1 + aggregateWeaponBonuses(equippedWeapons).goldPct / 100) * (1 + resonance.gold)
  * (1 + getGlobalGemGoldBonus(equippedGems) / 100) * (1 + getStreakGoldBonus(streakDays) / 100) * getPrestigeBonuses(prestigeMedals).goldMult;

export const masteryAttackPercent = (claimed: readonly number[]) => claimed.length * 5;

export function combatStats(levels: TalentLevels, buffs: { id: string; expiresAt: number; runes?: BuffRuneEffects }[] = [],
  claimedAchievements: string[] = [], now = Date.now(), relics?: RelicLevels, chips: ChipId[] = [], units?: SynergyUnits,
  equippedWeapons?: EquippedWeapons, mutator: DailyMutator | null = null, claimedMasteryTiers: readonly number[] = [],
  prestigeMedals = 0, heroSpecs?: HeroSpecs, claimedMedals: readonly MedalId[] = [], claimedWeaponCodexTiers: readonly number[] = [],
  equippedGems?: EquippedGems, formationId?: FormationId, lastStand = false, weather?: WeatherDef, runBossKills = 0) {
  const bonus = chipBonuses(chips);
  const synergy = synergyBonuses(units);
  const form = getFormationDef(formationId);
  const gemRes = getGemResonance(equippedGems);
  const modifiers = mutator?.modifiers;
  const active = (id: BuffId | 'overdrive' | 'ammo-overclock') => buffs.find((buff) => buff.id === id && buff.expiresAt > now);
  const overclock = active('ammo-overclock');
  const yanxiong = active('yanxiong');
  const laosi = active('laosi');
  const attackSources = {
    buff: (active('laopeng') ? 2.2 : 1) * (yanxiong?.runes?.attack ?? 1),
    achievements: achievementMultiplier(claimedAchievements),
    relics: 1 + (relics?.bond ?? 0) * RELIC_STEP.attack / 100,
    chips: 1 + bonus.attack,
    synergies: 1 + synergy.attack,
    mastery: 1 + masteryAttackPercent(claimedMasteryTiers) / 100,
    prestige: getPrestigeBonuses(prestigeMedals).atkMult,
    mutator: modifiers?.damageMultiplier ?? 1,
    specialization: activeSpec(units, heroSpecs, 'sniper') === 'flame-aegis' ? 1.1 : 1,
    formation: form.damageMult,
    gemResonance: gemRes.damageMult,
    lastStand: lastStand ? LAST_STAND_BONUS.damageMult : 1,
    weather: weather?.damageMult ?? 1,
    bossMomentum: bossMomentumMultiplier(runBossKills),
  };
  return {
    heroSpecs,
    gems: equippedGems,
    weapons: aggregateWeaponBonuses(equippedWeapons).perHero,
    resonances: resonanceBonuses(equippedWeapons, relics).perHero,
    attackSources,
    damage: Object.values(attackSources).reduce((total, multiplier) => total * multiplier, 1),
    rate: (1 + levels.fireRate * 0.08) * (laosi ? 2 * (laosi.runes?.rate ?? 1) : 1) * (active('overdrive') ? 1.6 : 1)
      * (1 + (relics?.horn ?? 0) * RELIC_STEP.rate / 100) * (1 + bonus.rate) * (1 + synergy.rate) * (overclock ? 1.35 : 1)
      * form.rateMult * (lastStand ? LAST_STAND_BONUS.rateMult : 1),
    knockback: (1 + levels.knockback * 0.12) * (yanxiong ? 2 : 1) * (1 + synergy.knockback)
      * form.knockbackMult * (lastStand ? LAST_STAND_BONUS.knockbackMult : 1) * (weather?.knockbackMult ?? 1),
    critChance: levels.critChance * 0.04 + (relics?.tome ?? 0) * RELIC_STEP.crit / 100 + bonus.critChance + synergy.crit
      + weaponCodexCritPercent(claimedWeaponCodexTiers) / 100 + form.critChanceBonus + gemRes.critChanceBonus
      + (modifiers?.critChanceBonus ?? 0) + (overclock ? 0.15 : 0) + (laosi?.runes?.critBonus ?? 0),
    critDamage: 2 + levels.critDamage * 0.25 + bonus.critDamage + (modifiers?.critDamageBonus ?? 0) + medalCritPercent(claimedMedals) / 100,
  };
}

export const SHOP_COSTS = { repair: 5, chest: 10, boost: 8, flare: 12 } as const;
export type ShopItem = keyof typeof SHOP_COSTS;

export const STAGE_NAMES = [
  '老城 1-1', '老城 1-2', '老城 1-3', '老城 1-4',
  '港口 2-1', '港口 2-2', '港口 2-3', '港口 2-4',
  '炼油厂 3-1', '炼油厂 3-2', '炼油厂 3-3', '炼油厂 3-4',
  '冰封水坝 4-1', '冰封水坝 4-2', '冰封水坝 4-3', '冰封水坝 4-4',
];

export const MAX_WALL_LEVEL = 11;
export const wallHeightMeters = (wallLevel: number): number => Math.min(30, 6 + (wallLevel - 1) * 2.4);
export const wallUpgradeCost = (wallLevel: number): number => Math.round(90 * Math.pow(1.65, wallLevel - 1));

export const unitUpgradeCost = (def: UnitDef, level: number): number =>
  Math.round(def.baseCost * Math.pow(def.costGrowth, Math.max(0, level - 1)));

function quoteUpgrades(priceAtLevel: (level: number) => number, currentLevel: number, gold: number,
  buyMode: BuyMode, maxLevel: number) {
  let cost = 0;
  let levels = 0;
  while (currentLevel + levels < maxLevel && (buyMode === 'max' || levels < buyMode)) {
    const nextCost = cost + priceAtLevel(currentLevel + levels);
    if (!Number.isFinite(nextCost) || (buyMode === 'max' && nextCost > gold)) break;
    cost = nextCost;
    levels++;
  }
  return { cost, levels, canAfford: levels > 0 && cost <= gold };
}

export function computeBulkUnitUpgrade(def: UnitDef, currentLevel: number, gold: number, buyMode: BuyMode) {
  return quoteUpgrades(level => unitUpgradeCost(def, level), currentLevel, gold, buyMode, Infinity);
}

export function computeBulkWallUpgrade(currentLevel: number, gold: number, buyMode: BuyMode, maxLevel = MAX_WALL_LEVEL) {
  return quoteUpgrades(wallUpgradeCost, currentLevel, gold, buyMode, maxLevel);
}

export function unitAtLevel(id: string, level: number) {
  const ranks = Math.floor(level / 10);
  return {
    id, level, unlocked: level > 0,
    stars: Math.min(7, 1 + ranks),
    count: level === 0 ? 0 : Math.min(6, 1 + ranks + (id === 'rifleman' ? 1 : 0)),
  };
}

export const unitDamage = (def: UnitDef, level: number, stars: number): number =>
  Math.round((def.baseDamage + (level - 1) * def.damagePerLevel) * (1 + (stars - 1) * 0.45));

export function unitAttack(def: UnitDef, unit: ReturnType<typeof unitAtLevel>, stats: ReturnType<typeof combatStats>) {
  const weapon = stats.weapons[def.heroId];
  const gem = getHeroGemBonuses(stats.gems, def.heroId);
  const resonance = stats.resonances[def.heroId];
  const bossEliteMultiplier = 1 + (resonance?.bossEliteDamage ?? 0);
  const spec = unit.unlocked && unit.level >= SPEC_UNLOCK_LEVEL ? stats.heroSpecs?.[def.id] : undefined;
  const splashScale = spec === 'aurora-shatter' ? 1.25 : spec === 'inferno' ? 1.2 : 1;
  const burnMultiplier = (spec === 'dragonbreath' ? 2.4 : spec === 'inferno' ? 1.4 : 0) * (1 + (resonance?.burnDamage ?? 0));
  const effects: TraitEffects = {};
  for (const trait of UNIT_TRAITS[def.id]) {
    if (unit.level >= trait.level) Object.assign(effects, trait.effect);
  }
  return {
    damage: Math.round(unitDamage(def, Math.max(1, unit.level), unit.stars) * stats.damage * (effects.damageScale ?? 1)
      * (1 + (weapon?.atkPct ?? 0) / 100) * (1 + gem.damagePct / 100) * (1 + (resonance?.attack ?? 0))),
    rate: stats.rate * (1 + (weapon?.fireRatePct ?? 0) / 100) * (1 + gem.fireRatePct / 100) * (spec === 'barrage' ? 1.22 : 1) * (1 + (resonance?.rate ?? 0)),
    critDamage: stats.critDamage + (weapon?.critDmgPct ?? 0) / 100 + gem.critDamagePct / 100,
    bossDamage: (1 + (weapon?.bossDmgPct ?? 0) / 100) * (spec === 'executioner' ? 1.28 : spec === 'dragonbreath' ? 1.2 : 1)
      * bossEliteMultiplier,
    eliteDamage: (spec === 'dragonbreath' ? 1.2 : 1) * bossEliteMultiplier,
    pellets: def.pellets + (effects.extraPellets ?? 0),
    pierce: (effects.pierce ?? 0) + Number(spec === 'pierce'),
    critChance: Math.min(1, stats.critChance + (effects.critBonus ?? 0) + (weapon?.critChance ?? 0) / 100 + gem.critChancePct / 100
      + (spec === 'pierce' ? 0.08 : 0) + (resonance?.critChance ?? 0)),
    knockback: def.knockback * stats.knockback * (effects.knockbackScale ?? 1) * (1 + (weapon?.knockbackPct ?? 0) / 100)
      * (spec === 'quake' ? 1.3 : 1) * (1 + (resonance?.knockback ?? 0)),
    splash: def.splashRadius * (effects.splashScale ?? 1) * splashScale + (spec === 'quake' ? 16 : 0),
    shockDamage: spec === 'quake' ? 0.25 : 0,
    burnMultiplier,
    burnDamage: 0.25 * burnMultiplier,
    slowBonus: spec === 'absolute-zero' ? 0.15 : 0,
    freezeChance: spec === 'absolute-zero' ? 0.12 : 0,
    slowCritBonus: spec === 'aurora-shatter' ? 0.45 : 0,
    executeThreshold: spec === 'executioner' ? 0.06 : 0,
    killEnergy: spec === 'barrage' ? 1 : 0,
    critKillGold: spec === 'bounty-hunter' ? 0.25 : 0,
    slowMs: def.slowAmount ? (effects.slowMs ?? 2200) + (resonance?.slowMs ?? 0) : 0,
    corrosion: effects.corrosion ?? 1,
    execute: effects.execute ?? 1,
    healEvery: effects.healEvery ?? 0,
  };
}

export const formatNum = (n: number): string => {
  if (n >= 100_000_000) return `${(n / 100_000_000).toFixed(2)}亿`;
  if (n >= 10_000) return `${(n / 10_000).toFixed(2)}万`;
  return Math.round(n).toLocaleString();
};
