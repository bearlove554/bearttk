import { ACHIEVEMENT_DEFS } from './eventsAndAchievements';
import { CHALLENGE_MEDALS } from './medals';
import { RELIC_DEFS } from './relics';
import { STAGE_NAMES } from './towerData';
import { WEAPON_CODEX_KEYS } from './weaponCodex';
import type { Progress } from '@/engine/save';

export interface CompletionItem {
  label: string;
  done: number;
  total: number;
}

export function getOverallCompletion(state: Progress): { percent: number; items: CompletionItem[] } {
  const items: CompletionItem[] = [
    { label: '防区通关', done: Math.min(STAGE_NAMES.length, state.highestStageIndex + 1), total: STAGE_NAMES.length },
    { label: '永久成就', done: state.claimedAchievements.length, total: ACHIEVEMENT_DEFS.length },
    { label: '荣誉勋章', done: state.claimedMedals.length, total: CHALLENGE_MEDALS.length },
    { label: '武器图鉴', done: state.discoveredWeaponKeys.length, total: WEAPON_CODEX_KEYS.length },
    { label: '传奇遗物', done: Object.values(state.relicLevels).filter(lvl => lvl > 0).length, total: RELIC_DEFS.length },
    { label: '宝石插槽', done: Object.values(state.equippedGems).filter(Boolean).length, total: 5 },
  ];
  const avg = items.reduce((sum, item) => sum + item.done / Math.max(1, item.total), 0) / items.length;
  return { percent: Math.round(avg * 100), items };
}

export interface LowestCompletionRecommendation {
  item: CompletionItem;
  remaining: number;
  percent: number;
}

export function getLowestCompletionItem(items: readonly CompletionItem[]): LowestCompletionRecommendation | null {
  let best: { item: CompletionItem; ratio: number } | null = null;
  for (const item of items) {
    const safeTotal = Math.max(1, item.total);
    if (item.done >= safeTotal) continue;
    const ratio = item.done / safeTotal;
    if (!best || ratio < best.ratio) {
      best = { item, ratio };
    }
  }
  if (!best) return null;
  return {
    item: best.item,
    remaining: Math.max(0, best.item.total - best.item.done),
    percent: Math.round(best.ratio * 100),
  };
}
