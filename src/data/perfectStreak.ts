export const PERFECT_STREAK_MAX_BONUS_STEPS = 5;
export const PERFECT_STREAK_GOLD_STEP_PCT = 10;

export function nextPerfectStreak(current: number, flawless: boolean): number {
  return flawless ? Math.max(0, current) + 1 : 0;
}

export function perfectStreakGoldBonusPct(streak: number): number {
  if (streak <= 0) return 0;
  return Math.min(PERFECT_STREAK_MAX_BONUS_STEPS, streak) * PERFECT_STREAK_GOLD_STEP_PCT;
}

export function isPerfectStreakMilestone(streak: number): boolean {
  return streak > 0 && streak % 3 === 0;
}

export interface PerfectStreakProgress {
  streak: number;
  goldBonusPct: number;
  clearsUntilGem: number;
  bonusGemsEarned: number;
}

export function getPerfectStreakProgress(rawStreak: number): PerfectStreakProgress {
  const streak = Math.max(0, Math.floor(rawStreak) || 0);
  return {
    streak,
    goldBonusPct: perfectStreakGoldBonusPct(streak),
    clearsUntilGem: 3 - (streak % 3),
    bonusGemsEarned: Math.floor(streak / 3),
  };
}

export function formatPerfectStreakBadge(rawStreak: number): string {
  const p = getPerfectStreakProgress(rawStreak);
  if (p.streak <= 0) return '0 场（满血通关开启连胜奖）';
  const capTag = p.streak >= PERFECT_STREAK_MAX_BONUS_STEPS ? '满档' : '';
  return `${p.streak} 场 (${capTag}+${p.goldBonusPct}%金 · 差${p.clearsUntilGem}场掉宝石)`;
}
