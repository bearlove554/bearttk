import { getCollectionMastery } from './collectionMastery';
import { getGemCollectionStats, getGemResonance } from './gems';
import { weaponPowerScore } from './weapons';
import type { Progress } from '@/engine/save';

export function computeAccountScore(state: Progress): number {
  const stagePts = (state.highestStageIndex + 1) * 120;
  const endlessPts = state.bestEndlessWave * 180;
  const masteryPts = getCollectionMastery(state).percent * 25;
  const relicPts = Object.values(state.relicLevels).reduce((s, n) => s + n, 0) * 90;
  const weaponPts = Object.values(state.equippedWeapons).reduce((s, w) => s + (w ? weaponPowerScore(w) : 0), 0);
  const gemStats = getGemCollectionStats(state.gemInventory, state.equippedGems);
  const gemPts = gemStats.equippedTierTotal * 110 + getGemResonance(state.equippedGems).tier * 400;
  const prestigePts = state.prestigeMedals * 85;
  const medalPts = state.claimedMedals.length * 350;
  const trialPts = Math.floor(Math.sqrt(Math.max(0, state.bestTrialDamage)) * 4);
  return Math.round(stagePts + endlessPts + masteryPts + relicPts + weaponPts + gemPts + prestigePts + medalPts + trialPts);
}

export function evaluateAccountGrade(score: number): { grade: string; label: string } {
  if (score >= 18_000) return { grade: 'EX', label: '传奇统帅' };
  if (score >= 12_000) return { grade: 'SSS', label: '末日战神' };
  if (score >= 7_500) return { grade: 'SS', label: '王牌指挥官' };
  if (score >= 4_000) return { grade: 'S', label: '精锐司令' };
  if (score >= 2_000) return { grade: 'A', label: '前线中坚' };
  if (score >= 800) return { grade: 'B', label: '铁血防卫者' };
  return { grade: 'C', label: '新锐守望者' };
}
