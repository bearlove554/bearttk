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
