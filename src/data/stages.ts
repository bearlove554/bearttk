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
