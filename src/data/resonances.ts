import type { RelicId, RelicLevels } from './relics';
import type { HeroId } from './towerData';
import type { EquippedWeapons } from './weapons';

interface HeroBonus {
  rate?: number;
  attack?: number;
  knockback?: number;
  critChance?: number;
  slowMs?: number;
  bossEliteDamage?: number;
  burnDamage?: number;
}

interface ResonanceDef {
  heroId: HeroId;
  relicId: RelicId;
  name: string;
  description: string;
  heroBonus: HeroBonus;
  gold?: number;
  comboMs?: number;
}

export const RESONANCE_DEFS: readonly ResonanceDef[] = [
  { heroId: 'laosi', relicId: 'abacus', name: '黄金弹幕', description: '老司射速 +12%，全队金币掉落 +18%',
    heroBonus: { rate: 0.12 }, gold: 0.18 },
  { heroId: 'yanxiong', relicId: 'bond', name: '狂熊霸体', description: '言熊攻击 +25%，击退力 +20%',
    heroBonus: { attack: 0.25, knockback: 0.2 } },
  { heroId: 'laopeng', relicId: 'tome', name: '冰封秘典', description: '老彭暴击率 +10%，减速时长 +0.8s',
    heroBonus: { critChance: 0.1, slowMs: 800 } },
  { heroId: 'wangmengxin', relicId: 'star', name: '星陨猎杀', description: '王萌新对首领与精英伤害 +35%',
    heroBonus: { bossEliteDamage: 0.35 } },
  { heroId: 'xiaoshuo', relicId: 'horn', name: '号角烈焰', description: '小硕灼烧伤害 +30%，连杀狂热持续 +0.8s',
    heroBonus: { burnDamage: 0.3 }, comboMs: 800 },
];

export function getActiveResonances(equippedWeapons: EquippedWeapons = {}, relicLevels: Partial<RelicLevels> = {}) {
  return RESONANCE_DEFS.filter(({ heroId, relicId }) => {
    const weapon = equippedWeapons[heroId];
    return weapon?.heroId === heroId && (weapon.rarity === 'epic' || weapon.rarity === 'legendary')
      && (relicLevels[relicId] ?? 0) >= 1;
  });
}

export function aggregateResonanceBonuses(activeResonances: readonly ResonanceDef[]) {
  const perHero: Partial<Record<HeroId, HeroBonus>> = {};
  let gold = 0;
  let comboMs = 0;
  for (const resonance of activeResonances) {
    perHero[resonance.heroId] = resonance.heroBonus;
    gold += resonance.gold ?? 0;
    comboMs += resonance.comboMs ?? 0;
  }
  return { perHero, gold, comboMs };
}

export function resonanceBonuses(equippedWeapons?: EquippedWeapons, relicLevels?: RelicLevels) {
  return aggregateResonanceBonuses(getActiveResonances(equippedWeapons, relicLevels));
}

export interface NextResonanceGoal {
  resonance: ResonanceDef;
  needsWeapon: boolean;
  needsRelic: boolean;
}

export function getNextResonanceGoal(
  equippedWeapons: EquippedWeapons = {},
  relicLevels: Partial<RelicLevels> = {},
): NextResonanceGoal | null {
  let fallback: NextResonanceGoal | null = null;
  for (const resonance of RESONANCE_DEFS) {
    const weapon = equippedWeapons[resonance.heroId];
    const hasWeapon = Boolean(
      weapon?.heroId === resonance.heroId && (weapon.rarity === 'epic' || weapon.rarity === 'legendary'),
    );
    const hasRelic = (relicLevels[resonance.relicId] ?? 0) >= 1;
    if (hasWeapon && hasRelic) continue;
    const goal: NextResonanceGoal = { resonance, needsWeapon: !hasWeapon, needsRelic: !hasRelic };
    if (hasWeapon || hasRelic) return goal;
    if (!fallback) fallback = goal;
  }
  return fallback;
}

export function formatResonanceStripHint(
  equippedWeapons: EquippedWeapons = {},
  relicLevels: Partial<RelicLevels> = {},
): string {
  const activeCount = getActiveResonances(equippedWeapons, relicLevels).length;
  const next = getNextResonanceGoal(equippedWeapons, relicLevels);
  if (!next) return `👑 全部 ${RESONANCE_DEFS.length} 组武器遗物套装共鸣已激活！`;
  const missing = next.needsWeapon && next.needsRelic
    ? '史诗+专属武器与对应传奇遗物'
    : next.needsWeapon ? '史诗+专属武器' : '对应传奇遗物';
  return `套装共鸣 ${activeCount}/${RESONANCE_DEFS.length} · 下一激活「${next.resonance.name}」（差${missing}）`;
}
