import { BESTIARY } from './bestiary';
import { BOSS_DEFS, type BossId } from './relics';
import { getWeaponCodex } from './weaponCodex';

export interface CodexOverviewInput {
  discoveredWeaponKeys: readonly string[];
  claimedWeaponCodexTiers: readonly number[];
  bossDefeatCounts: Record<BossId, number>;
  encounteredMobs: readonly string[];
}

export interface CodexOverview {
  totalCollected: number;
  totalEntries: number;
  percent: number;
  weapons: { done: number; total: number };
  bosses: { done: number; total: number };
  mobs: { done: number; total: number };
}

export function getCodexOverview(state: CodexOverviewInput): CodexOverview {
  const wc = getWeaponCodex(state);
  const bossesDone = BOSS_DEFS.filter(b => (state.bossDefeatCounts[b.id] ?? 0) > 0).length;
  const mobsDone = BESTIARY.filter(m => state.encounteredMobs.includes(m.id)).length;
  const totalCollected = wc.collected + bossesDone + mobsDone;
  const totalEntries = wc.total + BOSS_DEFS.length + BESTIARY.length;
  return {
    totalCollected,
    totalEntries,
    percent: totalEntries > 0 ? Math.round((totalCollected / totalEntries) * 100) : 0,
    weapons: { done: wc.collected, total: wc.total },
    bosses: { done: bossesDone, total: BOSS_DEFS.length },
    mobs: { done: mobsDone, total: BESTIARY.length },
  };
}
