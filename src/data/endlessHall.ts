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
