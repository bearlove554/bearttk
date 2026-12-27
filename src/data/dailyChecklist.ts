import { getDailyMarketOffers } from './blackMarket';
import { canClaimBossBounty } from './bossBounty';
import { canClaimSupply, DAILY_SUPPLY_DAYS, localDateKey } from './eventsAndAchievements';
import type { Progress } from '@/engine/save';

export interface DailyCheckItem {
  id: 'supply' | 'wheel' | 'market' | 'boss-bounty';
  icon: string;
  label: string;
  done: boolean;
}

export function getDailyChecklist(state: Progress, today = localDateKey()): DailyCheckItem[] {
  const supplyDone = state.claimedSupplyDays >= DAILY_SUPPLY_DAYS.length || !canClaimSupply(state, today);
  const wheelDone = state.wheelDate === today && state.freeSpinUsed;
  const goldOffers = getDailyMarketOffers(today, state.highestStageIndex).filter(o => o.currency === 'gold');
  const marketDone = goldOffers.length === 0
    || (state.dailyMarketDate === today && goldOffers.every(o => state.claimedMarketIds.includes(o.id)));
  const bossDone = state.bossBountyDate === today && state.bossBountyClaimed;

  return [
    { id: 'supply', icon: '🎁', label: '每日补给', done: supplyDone },
    { id: 'wheel', icon: '🎡', label: '免费转盘', done: wheelDone },
    { id: 'market', icon: '🕶️', label: '黑市金币', done: marketDone },
    {
      id: 'boss-bounty',
      icon: '🎯',
      label: canClaimBossBounty(state, today) ? '通缉可领!' : '首领通缉',
      done: bossDone,
    },
  ];
}

export function countPendingDailyTasks(state: Progress, today = localDateKey()): number {
  return getDailyChecklist(state, today).filter(item => !item.done).length;
}

export interface DailyChecklistProgress {
  items: DailyCheckItem[];
  doneCount: number;
  totalCount: number;
  percent: number;
  allDone: boolean;
}

export function getDailyChecklistProgress(state: Progress, today = localDateKey()): DailyChecklistProgress {
  const items = getDailyChecklist(state, today);
  const doneCount = items.filter(item => item.done).length;
  const totalCount = items.length;
  const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 100;
  return { items, doneCount, totalCount, percent, allDone: doneCount >= totalCount };
}
