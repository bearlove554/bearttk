import { battleWave, waveSpawnPace } from './stages';

export const AMMO_OVERCLOCK = { id: 'ammo-overclock', icon: '⚡', name: '弹药超载狂欢', color: '#a5f3fc', duration: 12 } as const;

export const FIELD_EVENTS = [
  { id: 'golden-raider', icon: '💰', name: '黄金财宝尸突袭', color: '#ffe477' },
  AMMO_OVERCLOCK,
  { id: 'allied-airstrike', icon: '✈️', name: '盟军空袭支援', color: '#ffb27a' },
] as const;

export type FieldEventId = typeof FIELD_EVENTS[number]['id'];

export function pickFieldEvent(rng = Math.random) {
  return FIELD_EVENTS[Math.min(FIELD_EVENTS.length - 1, Math.floor(rng() * FIELD_EVENTS.length))];
}

export function computeGoldenRaiderGold(stageIndex: number, endlessWave: number) {
  const { goldScale } = battleWave(stageIndex, 0, endlessWave);
  const { batch, interval } = waveSpawnPace(0, endlessWave);
  return Math.round(35 * batch / interval * 10 * goldScale);
}
