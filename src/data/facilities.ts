export const MAX_FACILITY_LEVEL = 10;

export const FACILITY_DEFS = [
  { id: 'teslaGrid', icon: '⚡', name: '高压电网', shortName: '高压电网', unlockCost: 260, maxLevel: MAX_FACILITY_LEVEL },
  { id: 'sentryTurret', icon: '🔫', name: '哨戒机枪副炮', shortName: '哨戒副炮', unlockCost: 420, maxLevel: MAX_FACILITY_LEVEL },
  { id: 'repairDrone', icon: '🛸', name: '维修无人机', shortName: '维修无人机', unlockCost: 680, maxLevel: MAX_FACILITY_LEVEL },
] as const;

export type FacilityDef = typeof FACILITY_DEFS[number];
export type FacilityId = FacilityDef['id'];
export type FacilityLevels = Record<FacilityId, number>;

export function facilityUpgradeCost(def: FacilityDef, level: number): number {
  if (!Number.isInteger(level) || level < 0 || level >= def.maxLevel) return Infinity;
  return Math.round(def.unlockCost * 1.48 ** level);
}

const statsByLevel = Array.from({ length: MAX_FACILITY_LEVEL + 1 }, (_, level) => ({
  teslaGrid: {
    targets: level ? 2 + Math.floor(level / 3) : 0,
    interval: level ? (260 - level * 12) / 100 : 0,
    damage: level ? 30 + 18 * level : 0,
    slowMs: level ? 700 : 0,
  },
  sentryTurret: {
    shotsPerSecond: level ? (180 + level * 35) / 100 : 0,
    damage: level ? 8 + 5 * level : 0,
  },
  repairDrone: {
    interval: level ? Math.max(70, 180 - level * 11) / 10 : 0,
    repairHp: level >= 6 ? 2 : level ? 1 : 0,
  },
} as const));

export function getFacilityStats<Id extends FacilityId>(id: Id, level: number) {
  return statsByLevel[Math.min(MAX_FACILITY_LEVEL, Math.max(0, Math.floor(level) || 0))][id];
}

export interface FacilitySummary {
  totalLevels: number;
  maxTotalLevels: number;
  teslaDps: number;
  sentryDps: number;
  totalFacilityDps: number;
  repairPerMin: number;
}

export function getFacilitySummary(levels: FacilityLevels): FacilitySummary {
  const tesla = getFacilityStats('teslaGrid', levels.teslaGrid);
  const sentry = getFacilityStats('sentryTurret', levels.sentryTurret);
  const drone = getFacilityStats('repairDrone', levels.repairDrone);
  const teslaDps = tesla.interval > 0 ? Math.round((tesla.targets * tesla.damage) / tesla.interval) : 0;
  const sentryDps = sentry.shotsPerSecond > 0 ? Math.round(sentry.shotsPerSecond * sentry.damage) : 0;
  const repairPerMin = drone.interval > 0 ? Math.round((drone.repairHp / drone.interval) * 60) : 0;
  const totalLevels =
    Math.min(MAX_FACILITY_LEVEL, Math.max(0, Math.floor(levels.teslaGrid) || 0)) +
    Math.min(MAX_FACILITY_LEVEL, Math.max(0, Math.floor(levels.sentryTurret) || 0)) +
    Math.min(MAX_FACILITY_LEVEL, Math.max(0, Math.floor(levels.repairDrone) || 0));
  return {
    totalLevels,
    maxTotalLevels: FACILITY_DEFS.length * MAX_FACILITY_LEVEL,
    teslaDps,
    sentryDps,
    totalFacilityDps: teslaDps + sentryDps,
    repairPerMin,
  };
}

export interface UpgradeAllFacilitiesPreview {
  upgrades: number;
  goldCost: number;
}

export function previewUpgradeAllFacilities(levels: FacilityLevels, gold: number): UpgradeAllFacilitiesPreview {
  let remGold = Math.max(0, Number.isFinite(gold) ? gold : 0);
  const sim: FacilityLevels = {
    teslaGrid: Math.min(MAX_FACILITY_LEVEL, Math.max(0, Math.floor(levels.teslaGrid) || 0)),
    sentryTurret: Math.min(MAX_FACILITY_LEVEL, Math.max(0, Math.floor(levels.sentryTurret) || 0)),
    repairDrone: Math.min(MAX_FACILITY_LEVEL, Math.max(0, Math.floor(levels.repairDrone) || 0)),
  };
  let upgrades = 0;
  let goldCost = 0;
  while (true) {
    let bestDef: FacilityDef | null = null;
    let bestCost = Infinity;
    for (const def of FACILITY_DEFS) {
      const lv = sim[def.id];
      if (lv >= def.maxLevel) continue;
      const cost = facilityUpgradeCost(def, lv);
      if (cost <= remGold && cost < bestCost) {
        bestCost = cost;
        bestDef = def;
      }
    }
    if (!bestDef) break;
    remGold -= bestCost;
    goldCost += bestCost;
    sim[bestDef.id] += 1;
    upgrades += 1;
  }
  return { upgrades, goldCost };
}

export function getFacilityUpgradeDelta(id: FacilityId, level: number): string | null {
  const safeLv = Math.max(0, Math.floor(level) || 0);
  if (safeLv >= MAX_FACILITY_LEVEL) return null;
  if (safeLv === 0) return '解锁立即投入自动防御';
  const cur = getFacilityStats(id, safeLv);
  const next = getFacilityStats(id, safeLv + 1);
  if (id === 'teslaGrid') {
    const curT = cur as ReturnType<typeof getFacilityStats<'teslaGrid'>>;
    const nextT = next as ReturnType<typeof getFacilityStats<'teslaGrid'>>;
    const parts = [`伤害 +${nextT.damage - curT.damage}`, `间隔 -${(curT.interval - nextT.interval).toFixed(2)}s`];
    if (nextT.targets > curT.targets) parts.push(`目标 +${nextT.targets - curT.targets}`);
    return parts.join(' · ');
  }
  if (id === 'sentryTurret') {
    const curS = cur as ReturnType<typeof getFacilityStats<'sentryTurret'>>;
    const nextS = next as ReturnType<typeof getFacilityStats<'sentryTurret'>>;
    return `伤害 +${nextS.damage - curS.damage} · 射速 +${(nextS.shotsPerSecond - curS.shotsPerSecond).toFixed(2)}/s`;
  }
  const curD = cur as ReturnType<typeof getFacilityStats<'repairDrone'>>;
  const nextD = next as ReturnType<typeof getFacilityStats<'repairDrone'>>;
  const parts: string[] = [];
  if (curD.interval > nextD.interval) parts.push(`间隔 -${(curD.interval - nextD.interval).toFixed(1)}s`);
  if (nextD.repairHp > curD.repairHp) parts.push(`🔥单次修墙 ${curD.repairHp}→${nextD.repairHp} HP`);
  return parts.join(' · ') || '稳步强化维修效率';
}
