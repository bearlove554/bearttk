import type { HeroId } from './towerData';

export interface EndlessHallEntry {
  wave: number;
  date: string;
  mvpHeroId: HeroId;
  mutatorName: string;
  kills: number;
}

export function recordEndlessHallEntry(hall: readonly EndlessHallEntry[], entry: EndlessHallEntry) {
  return [...hall, entry].sort((first, second) => second.wave - first.wave || second.kills - first.kills).slice(0, 5);
}

export function isNewEndlessHallRecord(hall: readonly EndlessHallEntry[], wave: number, kills: number): boolean {
  if (wave <= 0 || hall.length === 0) return false;
  const best = hall[0];
  return wave > best.wave || (wave === best.wave && kills > best.kills);
}
