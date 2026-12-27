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

export interface AccountGradeTier {
  grade: string;
  label: string;
  minScore: number;
}

export const ACCOUNT_GRADE_TIERS: readonly AccountGradeTier[] = [
  { grade: 'C', label: '新锐守望者', minScore: 0 },
  { grade: 'B', label: '铁血防卫者', minScore: 800 },
  { grade: 'A', label: '前线中坚', minScore: 2_000 },
  { grade: 'S', label: '精锐司令', minScore: 4_000 },
  { grade: 'SS', label: '王牌指挥官', minScore: 7_500 },
  { grade: 'SSS', label: '末日战神', minScore: 12_000 },
  { grade: 'EX', label: '传奇统帅', minScore: 18_000 },
];

export function evaluateAccountGrade(score: number): { grade: string; label: string } {
  const safe = Number.isFinite(score) && score > 0 ? score : 0;
  let current = ACCOUNT_GRADE_TIERS[0];
  for (const tier of ACCOUNT_GRADE_TIERS) {
    if (safe >= tier.minScore) current = tier;
  }
  return { grade: current.grade, label: current.label };
}

export interface NextAccountGradeGoal {
  current: AccountGradeTier;
  next: AccountGradeTier | null;
  pointsNeeded: number;
  progressPct: number;
}

export function getNextAccountGradeGoal(score: number): NextAccountGradeGoal {
  const safe = Number.isFinite(score) && score > 0 ? score : 0;
  let index = 0;
  for (let i = 0; i < ACCOUNT_GRADE_TIERS.length; i++) {
    if (safe >= ACCOUNT_GRADE_TIERS[i].minScore) index = i;
  }
  const current = ACCOUNT_GRADE_TIERS[index];
  const next = ACCOUNT_GRADE_TIERS[index + 1] ?? null;
  if (!next) {
    return { current, next: null, pointsNeeded: 0, progressPct: 100 };
  }
  const span = Math.max(1, next.minScore - current.minScore);
  return {
    current,
    next,
    pointsNeeded: Math.max(0, Math.ceil(next.minScore - safe)),
    progressPct: Math.max(0, Math.min(100, Math.round(((safe - current.minScore) / span) * 100))),
  };
}
