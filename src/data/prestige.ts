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

export interface NextPrestigeMedalHint {
  nextTotalMedals: number;
  stagesNeeded: number | null;
  endlessWavesNeeded: number | null;
}

export function getNextPrestigeMedalHint(state: PrestigeProgress): NextPrestigeMedalHint | null {
  const current = computePendingPrestigeMedals(state);
  if (current <= 0) return null;
  let stagesNeeded: number | null = null;
  for (let delta = 1; delta <= 15 - state.stageIndex; delta++) {
    const nextStage = state.stageIndex + delta;
    const nextHighest = Math.max(state.highestStageIndex, nextStage);
    if (computePendingPrestigeMedals({ ...state, stageIndex: nextStage, highestStageIndex: nextHighest }) > current) {
      stagesNeeded = delta;
      break;
    }
  }
  let endlessWavesNeeded: number | null = null;
  for (let delta = 1; delta <= 60; delta++) {
    if (computePendingPrestigeMedals({ ...state, bestEndlessWave: state.bestEndlessWave + delta }) > current) {
      endlessWavesNeeded = delta;
      break;
    }
  }
  if (stagesNeeded === null && endlessWavesNeeded === null) return null;
  return { nextTotalMedals: current + 1, stagesNeeded, endlessWavesNeeded };
}

export interface PrestigeUnlockStatus {
  unlocked: boolean;
  ready: boolean;
  stagesToUnlock: number;
  stagesToReady: number;
  label: string;
}

export function getPrestigeUnlockStatus(state: PrestigeProgress & { prestigeCount?: number }): PrestigeUnlockStatus {
  const unlocked = state.highestStageIndex >= PRESTIGE_UNLOCK_STAGE_INDEX;
  if (!unlocked) {
    const stagesToUnlock = Math.max(1, PRESTIGE_UNLOCK_STAGE_INDEX - Math.max(0, state.highestStageIndex));
    return {
      unlocked: false,
      ready: false,
      stagesToUnlock,
      stagesToReady: stagesToUnlock,
      label: `最高防区还差 ${stagesToUnlock} 关解锁（目标港口 2-4）`,
    };
  }
  const pending = computePendingPrestigeMedals(state);
  if (pending <= 0) {
    const stagesToReady = state.prestigeNeedsClear
      ? Math.max(1, PRESTIGE_RUN_CLEAR_INDEX + 1 - Math.max(0, state.stageIndex))
      : Math.max(1, PRESTIGE_RUN_CLEAR_INDEX + 1 - Math.max(0, state.stageIndex));
    return {
      unlocked: true,
      ready: false,
      stagesToUnlock: 0,
      stagesToReady,
      label: `本轮再推 ${stagesToReady} 关即可重部署领取军功勋章`,
    };
  }
  return {
    unlocked: true,
    ready: true,
    stagesToUnlock: 0,
    stagesToReady: 0,
    label: `已重部署 ${state.prestigeCount ?? 0} 次`,
  };
}
