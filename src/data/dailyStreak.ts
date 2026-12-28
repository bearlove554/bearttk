import { localDateKey } from './eventsAndAchievements';

export function previousDateKey(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) - 1);
  return localDateKey(dt);
}

export function advanceDailyStreak(
  lastStreakDate: string,
  streakDays: number,
  today = localDateKey(),
): { streakDays: number; lastStreakDate: string; incremented: boolean } {
  if (lastStreakDate === today) {
    return { streakDays: Math.max(1, streakDays), lastStreakDate: today, incremented: false };
  }
  const yesterday = previousDateKey(today);
  const nextDays = lastStreakDate === yesterday ? Math.max(1, streakDays) + 1 : 1;
  return { streakDays: nextDays, lastStreakDate: today, incremented: true };
}

export function getStreakGoldBonus(streakDays: number): number {
  if (streakDays >= 7) return 10;
  if (streakDays >= 3) return 5;
  if (streakDays >= 1) return 2;
  return 0;
}

export interface NextStreakTier {
  targetDays: number;
  bonusPct: number;
  daysRemaining: number;
}

const STREAK_TIERS = [
  { targetDays: 1, bonusPct: 2 },
  { targetDays: 3, bonusPct: 5 },
  { targetDays: 7, bonusPct: 10 },
] as const;

export function getNextStreakTier(streakDays: number): NextStreakTier | null {
  const days = Math.max(0, Math.floor(streakDays) || 0);
  const next = STREAK_TIERS.find(t => days < t.targetDays);
  if (!next) return null;
  return {
    targetDays: next.targetDays,
    bonusPct: next.bonusPct,
    daysRemaining: next.targetDays - days,
  };
}

export function getStreakStatusLabel(streakDays: number): string {
  const days = Math.max(0, Math.floor(streakDays) || 0);
  if (days <= 0) return '尚未开启（首签 +2%金）';
  const bonus = getStreakGoldBonus(days);
  const next = getNextStreakTier(days);
  return next
    ? `${days} 天 (+${bonus}%金 · 差${next.daysRemaining}天升+${next.bonusPct}%)`
    : `${days} 天 (+${bonus}%金 · 满档)`;
}
