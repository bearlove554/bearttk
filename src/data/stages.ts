import type { DailyMutator } from './mutators';
import { STAGE_NAMES } from './towerData';

export const FINAL_STAGE = STAGE_NAMES.length - 1;
export const BOSS_INTERVAL = 5;

export function waveSpawnPace(waveIndex: number, endlessWave: number) {
  return {
    batch: endlessWave || waveIndex >= 2 ? 3 : 2,
    interval: endlessWave ? 0.4 : 0.72 - waveIndex * 0.08,
  };
}

export function isEliteWave(waveIndex: number, endlessWave: number) {
  if (!endlessWave) return waveIndex === 1 || waveIndex === 2;
  const nonBossWave = endlessWave - Math.floor(endlessWave / BOSS_INTERVAL);
  return endlessWave % BOSS_INTERVAL !== 0 && nonBossWave % 2 === 0;
}

export function endlessWaveConfig(wave: number) {
  const depth = wave - 1;
  return {
    chapter: Math.floor(depth / BOSS_INTERVAL) % 4,
    boss: wave % BOSS_INTERVAL === 0,
    count: 90 + depth * 3,
    hpScale: 1.42 ** FINAL_STAGE * (2 + depth * 0.12 + depth ** 2 * 0.002),
    goldScale: 1.28 ** FINAL_STAGE * (1 + depth * 0.045),
  };
}

export function battleWave(stageIndex: number, waveIndex: number, endlessWave: number, mutator: DailyMutator | null = null) {
  if (endlessWave > 0) {
    const wave = endlessWaveConfig(endlessWave);
    if (mutator) {
      wave.hpScale *= mutator.modifiers.enemyHpMultiplier;
      wave.count += Math.round(wave.count * mutator.modifiers.waveCountBonus);
    }
    return wave;
  }
  const secondWaveCount = 58 + stageIndex * 12;
  const openingCount = stageIndex ? Math.min(50 + stageIndex * 18, secondWaveCount) : 45;
  return {
    chapter: Math.floor(stageIndex / 4),
    boss: waveIndex === 4,
    count: waveIndex ? secondWaveCount + (waveIndex - 1) * 16 : openingCount,
    hpScale: 1.42 ** stageIndex * (1 + waveIndex * 0.25),
    goldScale: 1.28 ** stageIndex,
  };
}

export interface ChapterClearProgress {
  cleared: number;
  total: number;
  mastered: boolean;
}

export function getChapterClearProgress(
  chapterIndex: number,
  highestStageIndex: number,
  endlessUnlocked: boolean,
): ChapterClearProgress {
  const start = Math.max(0, chapterIndex) * 4;
  const total = 4;
  let cleared = 0;
  for (let offset = 0; offset < total; offset++) {
    const idx = start + offset;
    if (endlessUnlocked || highestStageIndex > idx) cleared += 1;
  }
  return { cleared, total, mastered: cleared >= total };
}

export interface StageWaveProgress {
  waveNumber: number;
  totalWaves: number;
  wavesUntilBoss: number;
  isBossWave: boolean;
  label: string;
}

export function getStageWaveProgress(waveIndex: number, endlessWave = 0): StageWaveProgress {
  if (endlessWave > 0) {
    const waveNumber = Math.max(1, Math.floor(endlessWave));
    const rem = waveNumber % BOSS_INTERVAL;
    const isBossWave = rem === 0;
    const wavesUntilBoss = isBossWave ? 0 : BOSS_INTERVAL - rem;
    return {
      waveNumber,
      totalWaves: BOSS_INTERVAL,
      wavesUntilBoss,
      isBossWave,
      label: isBossWave ? `💀 无尽第 ${waveNumber} 波 · 首领降临` : `无尽第 ${waveNumber} 波 · 距首领还差 ${wavesUntilBoss} 波`,
    };
  }
  const waveNumber = Math.min(5, Math.max(1, Math.floor(waveIndex) + 1));
  const isBossWave = waveNumber === 5;
  const wavesUntilBoss = Math.max(0, 5 - waveNumber);
  return {
    waveNumber,
    totalWaves: 5,
    wavesUntilBoss,
    isBossWave,
    label: isBossWave ? '💀 第 5/5 波 · 章节首领降临' : `第 ${waveNumber}/5 波 · 距首领还差 ${wavesUntilBoss} 波`,
  };
}

export interface CampaignProgressSummary {
  clearedStages: number;
  totalStages: number;
  percent: number;
  completed: boolean;
}

export function getCampaignProgressSummary(
  highestStageIndex: number,
  endlessUnlocked: boolean,
): CampaignProgressSummary {
  const totalStages = STAGE_NAMES.length;
  const clearedStages = endlessUnlocked
    ? totalStages
    : Math.min(totalStages, Math.max(0, Math.floor(highestStageIndex) || 0));
  return {
    clearedStages,
    totalStages,
    percent: Math.round((clearedStages / totalStages) * 100),
    completed: clearedStages >= totalStages,
  };
}

export interface EndlessThreatTier {
  tier: 1 | 2 | 3 | 4 | 5;
  icon: string;
  label: string;
  color: string;
}

export function getEndlessThreatTier(wave: number): EndlessThreatTier {
  const safe = Math.max(0, Math.floor(wave) || 0);
  if (safe >= 40) return { tier: 5, icon: '🌌', label: '神话深渊', color: '#e879f9' };
  if (safe >= 25) return { tier: 4, icon: '🔥', label: '炼狱终焉', color: '#fb7185' };
  if (safe >= 15) return { tier: 3, icon: '⚡', label: '末日狂潮', color: '#fbbf24' };
  if (safe >= 6) return { tier: 2, icon: '☣️', label: '高危异变', color: '#38bdf8' };
  return { tier: 1, icon: '🛡️', label: '常规尸潮', color: '#94a3b8' };
}
