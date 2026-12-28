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

export function getCodexNextActionHint(overview: CodexOverview): string {
  const candidates: { label: string; missing: number; tip: string }[] = [
    { label: '首领', missing: overview.bosses.total - overview.bosses.done, tip: '推进章节击败新首领' },
    { label: '敌怪', missing: overview.mobs.total - overview.mobs.done, tip: '推进关卡遭遇新丧尸' },
    { label: '武器', missing: overview.weapons.total - overview.weapons.done, tip: '锻造或升品解锁新图鉴' },
  ].filter(c => c.missing > 0);
  if (candidates.length === 0) return '👑 武器、首领、敌怪三大图鉴已 100% 全收录！';
  candidates.sort((a, b) => a.missing - b.missing);
  const best = candidates[0];
  return `🎯 最易补齐：${best.label}图鉴（还差 ${best.missing} 项 · ${best.tip}）`;
}
