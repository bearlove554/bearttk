import type { Progress } from '@/engine/save';

export const DAILY_SUPPLY_DAYS: { gold: number; gems: number }[] = [
  { gold: 200, gems: 3 },
  { gold: 350, gems: 5 },
  { gold: 500, gems: 7 },
  { gold: 750, gems: 9 },
  { gold: 1000, gems: 12 },
  { gold: 1500, gems: 15 },
  { gold: 2500, gems: 20 },
];

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  badge: { unlocked: string; locked: string };
  metric: 'totalKills' | 'wallLevel' | 'unlockedUnitsCount' | 'bossKills' | 'highestStageIndex';
  target: number;
  gems: number;
}

function badge(name: string, unlockedHash: string, lockedHash: string): AchievementDef['badge'] {
  const prefix = `achievement-${name}`;
  return { unlocked: `${prefix}-${unlockedHash}.webp`, locked: `${prefix}-locked-${lockedHash}.webp` };
}

export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  { id: 'kills-100', name: '初露锋芒', description: '累计击杀 100 只僵尸', metric: 'totalKills', target: 100, gems: 5,
    badge: badge('burst-20', 'Bv4xyMao', 'C_GzF1qy') },
  { id: 'kills-500', name: '防线卫士', description: '累计击杀 500 只僵尸', metric: 'totalKills', target: 500, gems: 8,
    badge: badge('clear-paladin', 'BpYhu0yL', 'C2J5Htoy') },
  { id: 'kills-2000', name: '尸潮克星', description: '累计击杀 2000 只僵尸', metric: 'totalKills', target: 2000, gems: 12,
    badge: badge('clear-necro', 'BZLwLLb_', 'D_UB9AZv') },
  { id: 'kills-10000', name: '末日猎手', description: '累计击杀 10000 只僵尸', metric: 'totalKills', target: 10000, gems: 20,
    badge: badge('clear-huntress', 'Db0IBjnB', 'B0xvK2Cq') },
  { id: 'wall-5', name: '坚实屏障', description: '城墙升至 5 级', metric: 'wallLevel', target: 5, gems: 6,
    badge: badge('chapter-1', 'CtupXRp4', 'iJotKx08') },
  { id: 'wall-8', name: '钢铁堡垒', description: '城墙升至 8 级', metric: 'wallLevel', target: 8, gems: 10,
    badge: badge('chapter-2', 'BuCAgnz6', 'CY6hTHki') },
  { id: 'wall-11', name: '铜墙铁壁', description: '城墙升至 11 级', metric: 'wallLevel', target: 11, gems: 15,
    badge: badge('chapter-3', 'CkpNZRjm', 'DDmjDbUr') },
  { id: 'heroes-3', name: '并肩作战', description: '解锁 3 名英雄', metric: 'unlockedUnitsCount', target: 3, gems: 6,
    badge: badge('clear-1', 'CRLVlOlK', 'Dydb1k7m') },
  { id: 'heroes-5', name: '全员集结', description: '解锁 5 名英雄', metric: 'unlockedUnitsCount', target: 5, gems: 12,
    badge: badge('clear-2', 'B9hZubBH', 'B5H6LO11') },
  { id: 'boss-1', name: '首战告捷', description: '击杀 1 只首领', metric: 'bossKills', target: 1, gems: 8,
    badge: badge('clear-0', 'B76xyG_a', 'BoRP90mA') },
  { id: 'boss-5', name: '首领猎手', description: '累计击杀 5 只首领', metric: 'bossKills', target: 5, gems: 15,
    badge: badge('clear-barbarian', 'Be5J7c3M', 'DIhusUnb') },
  { id: 'stage-16', name: '极寒前线', description: '解锁第 16 关（冰封水坝 4-4）', metric: 'highestStageIndex', target: 15, gems: 18,
    badge: badge('chapter-4', 'nEUiHosM', 'BQUb6FY9') },
];

export function localDateKey(date = new Date()): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function canClaimSupply(state: Pick<Progress, 'claimedSupplyDays' | 'lastSupplyDate'>, today: string): boolean {
  return state.claimedSupplyDays < DAILY_SUPPLY_DAYS.length && state.lastSupplyDate < today;
}

export function achievementProgress(state: Progress, def: AchievementDef): number {
  if (def.metric === 'unlockedUnitsCount') return Object.values(state.units).filter(unit => unit.unlocked).length;
  return state[def.metric];
}

export function achievementMultiplier(claimedAchievements: string[]): number {
  return 1 + claimedAchievements.length * 0.03;
}
