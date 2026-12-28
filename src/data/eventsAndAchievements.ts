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
  metric: 'totalKills' | 'wallLevel' | 'unlockedUnitsCount' | 'bossKills' | 'highestStageIndex'
    | 'eliteKills' | 'maxWeaponEnhance' | 'bestTrialDamage' | 'ultimateCasts' | 'facilityTotal' | 'prestigeCount';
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
  { id: 'elite-hunter', name: '精英猎手', description: '累计击败 15 名变异精英', metric: 'eliteKills', target: 15, gems: 12,
    badge: badge('clear-rogue', '88w6TL1T', '85DJKPhE') },
  { id: 'weapon-forger', name: '锻造大师', description: '将任意专属武器强化至 +5', metric: 'maxWeaponEnhance', target: 5, gems: 15,
    badge: badge('clear-barbarian', 'Be5J7c3M', 'DIhusUnb') },
  { id: 'trial-ace', name: '试炼王牌', description: '60 秒极限火力试炼单局伤害达到 50,000', metric: 'bestTrialDamage', target: 50_000, gems: 15,
    badge: badge('burst-20', 'Bv4xyMao', 'C_GzF1qy') },
  { id: 'ultimate-master', name: '合击宗师', description: '累计释放 10 次五雄终极合击', metric: 'ultimateCasts', target: 10, gems: 12,
    badge: badge('clear-mage', 'BIWXikns', 'Bjo7uQ7B') },
  { id: 'facility-engineer', name: '城防工程师', description: '城防改装总等级达到 10 级', metric: 'facilityTotal', target: 10, gems: 12,
    badge: badge('clear-druid', 'BPwnR1bS', 'uxuco-KM') },
  { id: 'prestige-veteran', name: '百战老兵', description: '完成 1 次战术重部署转生', metric: 'prestigeCount', target: 1, gems: 20,
    badge: badge('chapter-5', '78TTSCBe', 'CYyBj338') },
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
  if (def.metric === 'maxWeaponEnhance') {
    return Math.max(0, ...[...state.weaponInventory, ...Object.values(state.equippedWeapons)].map(item => item?.enhanceLevel ?? 0));
  }
  if (def.metric === 'facilityTotal') return Object.values(state.facilityLevels).reduce((total, level) => total + level, 0);
  return state[def.metric];
}

export function achievementMultiplier(claimedAchievements: string[]): number {
  return 1 + claimedAchievements.length * 0.03;
}

export function sortAchievementsByPriority<T extends { def: AchievementDef; progress: number; claimed: boolean; ready: boolean }>(
  items: readonly T[],
): T[] {
  const rank = (item: T) => (item.ready ? 0 : item.claimed ? 2 : 1);
  return [...items].sort((a, b) => {
    const r = rank(a) - rank(b);
    if (r !== 0) return r;
    if (rank(a) === 1) {
      const ratioA = a.def.target > 0 ? a.progress / a.def.target : 0;
      const ratioB = b.def.target > 0 ? b.progress / b.def.target : 0;
      if (ratioB !== ratioA) return ratioB - ratioA;
    }
    return 0;
  });
}

export function remainingAchievementGems(claimedAchievements: readonly string[]): number {
  return ACHIEVEMENT_DEFS.reduce(
    (sum, def) => (claimedAchievements.includes(def.id) ? sum : sum + def.gems),
    0,
  );
}

export interface SevenDaySupplySummary {
  claimedDays: number;
  totalDays: number;
  remainingGold: number;
  remainingGems: number;
  completed: boolean;
}

export function getSevenDaySupplySummary(claimedSupplyDays: number): SevenDaySupplySummary {
  const claimedDays = Math.min(DAILY_SUPPLY_DAYS.length, Math.max(0, Math.floor(claimedSupplyDays) || 0));
  let remainingGold = 0;
  let remainingGems = 0;
  for (let i = claimedDays; i < DAILY_SUPPLY_DAYS.length; i++) {
    remainingGold += DAILY_SUPPLY_DAYS[i].gold;
    remainingGems += DAILY_SUPPLY_DAYS[i].gems;
  }
  return {
    claimedDays,
    totalDays: DAILY_SUPPLY_DAYS.length,
    remainingGold,
    remainingGems,
    completed: claimedDays >= DAILY_SUPPLY_DAYS.length,
  };
}

export function formatRewardBadge(count: number): string {
  const n = Math.floor(count) || 0;
  if (n <= 0) return '';
  return n > 9 ? '9+' : String(n);
}

export interface ClosestAchievementGoal {
  def: AchievementDef;
  percent: number;
  remaining: number;
}

export function getClosestAchievementGoal<T extends { def: AchievementDef; progress: number; claimed: boolean; ready: boolean }>(
  items: readonly T[],
): ClosestAchievementGoal | null {
  let best: { def: AchievementDef; ratio: number; remaining: number } | null = null;
  for (const item of items) {
    if (item.claimed || item.ready) continue;
    const target = Math.max(1, item.def.target);
    const ratio = Math.min(1, Math.max(0, item.progress / target));
    const remaining = Math.max(1, target - item.progress);
    if (!best || ratio > best.ratio) {
      best = { def: item.def, ratio, remaining };
    }
  }
  if (!best) return null;
  return {
    def: best.def,
    percent: Math.round(best.ratio * 100),
    remaining: best.remaining,
  };
}
