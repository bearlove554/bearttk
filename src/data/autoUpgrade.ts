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
