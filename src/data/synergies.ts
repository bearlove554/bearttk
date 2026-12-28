export type SynergyUnits = Readonly<Record<string, { unlocked: boolean; level: number }>>;

const allUnits = ['rifleman', 'shotgunner', 'frostmage', 'rocket', 'sniper'] as const;

export const SYNERGIES = [
  { id: 'suppression', name: '火力压制', description: '射速 +8%，击退 +10%',
    unitIds: ['rifleman', 'shotgunner'], minLevel: 1 },
  { id: 'elemental', name: '冰火交响', description: '对减速或灼烧目标伤害 +15%',
    unitIds: ['frostmage', 'sniper'], minLevel: 1 },
  { id: 'squad', name: '五雄集结', description: '全队攻击 +18%，暴击率 +6%',
    unitIds: allUnits, minLevel: 1 },
  { id: 'elite', name: '精锐满编', description: '主动技能冷却 -12%，金币掉落 +20%',
    unitIds: allUnits, minLevel: 25 },
] as const;

type Synergy = typeof SYNERGIES[number];
const baseBonuses = { rate: 0, knockback: 0, statusDamage: 0, attack: 0, crit: 0, cooldown: 0, gold: 0 };
type SynergyBonuses = typeof baseBonuses;
const effects: Record<Synergy['id'], Partial<SynergyBonuses>> = {
  suppression: { rate: 0.08, knockback: 0.1 },
  elemental: { statusDamage: 0.15 },
  squad: { attack: 0.18, crit: 0.06 },
  elite: { cooldown: 0.12, gold: 0.2 },
};

export function activeSynergies(units: SynergyUnits) {
  return SYNERGIES.filter(({ unitIds, minLevel }) =>
    unitIds.every(id => units[id]?.unlocked && units[id].level >= minLevel));
}

const cache = new WeakMap<SynergyUnits, Readonly<SynergyBonuses>>();

export function synergyBonuses(units?: SynergyUnits): Readonly<SynergyBonuses> {
  if (!units) return baseBonuses;
  const cached = cache.get(units);
  if (cached) return cached;
  const totals = { ...baseBonuses };
  for (const { id } of activeSynergies(units)) {
    const bonus = effects[id];
    for (const key of Object.keys(bonus) as (keyof SynergyBonuses)[]) totals[key] += bonus[key]!;
  }
  cache.set(units, Object.freeze(totals));
  return totals;
}

export function applyStatusDamage(amount: number, target: { slowUntil: number; chillUntil: number; burnUntil: number },
  now: number, bonus: number): number {
  return bonus && Math.max(target.slowUntil, target.chillUntil, target.burnUntil) > now
    ? Math.round(amount * (1 + bonus)) : amount;
}

export interface NextSynergyGoal {
  synergy: Synergy;
  missingCount: number;
  totalRequired: number;
}

export function getNextSynergyGoal(units: SynergyUnits): NextSynergyGoal | null {
  for (const synergy of SYNERGIES) {
    const missing = synergy.unitIds.filter(
      id => !(units[id]?.unlocked && units[id].level >= synergy.minLevel),
    ).length;
    if (missing > 0) {
      return { synergy, missingCount: missing, totalRequired: synergy.unitIds.length };
    }
  }
  return null;
}

export function formatSynergyTooltip(units: SynergyUnits): string {
  const activeCount = activeSynergies(units).length;
  const next = getNextSynergyGoal(units);
  if (!next) return `👑 五雄羁绊全激活 (${activeCount}/${SYNERGIES.length})`;
  const req = next.synergy.minLevel > 1 ? `Lv.${next.synergy.minLevel}+ ` : '';
  return `五雄羁绊 ${activeCount}/${SYNERGIES.length} · 下一目标「${next.synergy.name}」还差 ${next.missingCount} 名${req}干员`;
}
