import type { Progress } from '@/engine/save';
import { FACILITY_DEFS, type FacilityId } from './facilities';
import { MAX_WALL_LEVEL, UNIT_DEFS, unitUpgradeCost, wallUpgradeCost } from './towerData';

type AutoUpgradeState = Pick<Progress, 'autoUpgradeEnabled' | 'gold' | 'wallLevel' | 'units' | 'facilityLevels'> & {
  breachHp: number;
  breachMaxHp: number;
};

type AutoUpgrade =
  | { kind: 'wall'; cost: number }
  | { kind: 'unit'; id: string; cost: number }
  | { kind: 'facility'; id: FacilityId; cost: number };

export function pickNextAutoUpgrade(state: AutoUpgradeState): AutoUpgrade | null {
  if (!state.autoUpgradeEnabled) return null;
  const { gold, wallLevel, units, facilityLevels } = state;
  if (state.breachHp < state.breachMaxHp * 0.7 && wallLevel < MAX_WALL_LEVEL) {
    const cost = wallUpgradeCost(wallLevel);
    if (cost <= gold) return { kind: 'wall', cost };
  }

  let best: AutoUpgrade | null = null;
  for (const def of UNIT_DEFS) {
    const unit = units[def.id];
    if (!unit.unlocked) {
      if (def.unlockCost <= gold) return { kind: 'unit', id: def.id, cost: def.unlockCost };
      continue;
    }
    const cost = unitUpgradeCost(def, unit.level);
    if (cost <= gold && (!best || cost < best.cost)) best = { kind: 'unit', id: def.id, cost };
  }
  for (const { id, unlockCost } of FACILITY_DEFS) {
    if (!facilityLevels[id] && unlockCost <= gold && (!best || unlockCost < best.cost)) {
      best = { kind: 'facility', id, cost: unlockCost };
    }
  }
  return best;
}

export interface AutoUpgradeGoal {
  label: string;
  cost: number;
  goldNeeded: number;
  affordable: boolean;
}

export function describeNextAutoUpgradeGoal(state: Omit<AutoUpgradeState, 'autoUpgradeEnabled'>): AutoUpgradeGoal | null {
  const { gold, wallLevel, units, facilityLevels } = state;
  if (state.breachHp < state.breachMaxHp * 0.7 && wallLevel < MAX_WALL_LEVEL) {
    const cost = wallUpgradeCost(wallLevel);
    return {
      label: `抢修加固高楼 Lv.${wallLevel + 1}`,
      cost,
      goldNeeded: Math.max(0, cost - gold),
      affordable: cost <= gold,
    };
  }

  // First check if any locked unit is already affordable (priority recruit)
  for (const def of UNIT_DEFS) {
    const unit = units[def.id];
    if (!unit.unlocked && def.unlockCost <= gold) {
      return {
        label: `招募 ${def.name}`,
        cost: def.unlockCost,
        goldNeeded: 0,
        affordable: true,
      };
    }
  }

  let best: { label: string; cost: number } | null = null;
  for (const def of UNIT_DEFS) {
    const unit = units[def.id];
    const cost = unit.unlocked ? unitUpgradeCost(def, unit.level) : def.unlockCost;
    const label = unit.unlocked ? `升级 ${def.name}` : `招募 ${def.name}`;
    if (!best || cost < best.cost) best = { label, cost };
  }
  for (const def of FACILITY_DEFS) {
    if (!facilityLevels[def.id] && (!best || def.unlockCost < best.cost)) {
      best = { label: `建造 ${def.name}`, cost: def.unlockCost };
    }
  }
  if (!best) return null;
  return {
    label: best.label,
    cost: best.cost,
    goldNeeded: Math.max(0, best.cost - gold),
    affordable: best.cost <= gold,
  };
}
