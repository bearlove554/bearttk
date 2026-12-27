export const PRESTIGE_UNLOCK_STAGE_INDEX = 7;
export const PRESTIGE_RUN_CLEAR_INDEX = 4;

export interface PrestigeProgress {
  highestStageIndex: number;
  bestEndlessWave: number;
  stageIndex: number;
  prestigeNeedsClear?: boolean;
}

export function computePendingPrestigeMedals(state: PrestigeProgress): number {
  if (state.highestStageIndex < PRESTIGE_UNLOCK_STAGE_INDEX || state.prestigeNeedsClear) return 0;
  const runProgress = state.stageIndex - PRESTIGE_RUN_CLEAR_INDEX;
  if (runProgress <= 0) return 0;
  const careerProgress = state.highestStageIndex - PRESTIGE_UNLOCK_STAGE_INDEX;
  const endlessProgress = Math.max(0, state.bestEndlessWave);
  return 1 + Math.floor(Math.sqrt(runProgress + careerProgress / 2 + endlessProgress / 3));
}

export function getPrestigeBonuses(medals: number) {
  const count = Math.max(0, Math.floor(medals));
  return { atkMult: 1 + count * 0.08, goldMult: 1 + count * 0.06 };
}

export function previewPrestigeGain(state: PrestigeProgress & { prestigeMedals: number }) {
  const pendingMedals = computePendingPrestigeMedals(state);
  const current = getPrestigeBonuses(state.prestigeMedals);
  const next = getPrestigeBonuses(state.prestigeMedals + pendingMedals);
  return {
    pendingMedals,
    currentAtkMult: current.atkMult,
    nextAtkMult: next.atkMult,
    currentGoldMult: current.goldMult,
    nextGoldMult: next.goldMult,
    atkRelativeGainPct: Math.round(((next.atkMult / current.atkMult) - 1) * 100),
    goldRelativeGainPct: Math.round(((next.goldMult / current.goldMult) - 1) * 100),
  };
}
