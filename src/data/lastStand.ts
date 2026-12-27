export const LAST_STAND_THRESHOLD = 0.3;

export const LAST_STAND_BONUS = {
  damageMult: 1.25,
  rateMult: 1.15,
  knockbackMult: 1.2,
} as const;

export function isLastStandActive(breachHp: number, breachMaxHp: number, trialActive = false): boolean {
  if (trialActive || breachHp <= 0 || breachMaxHp <= 0) return false;
  return breachHp / breachMaxHp <= LAST_STAND_THRESHOLD;
}

export type BreachHealthLevel = 'healthy' | 'warning' | 'critical';

export interface BreachHealthStatus {
  percent: number;
  level: BreachHealthLevel;
  label: string;
}

export function getBreachHealthStatus(breachHp: number, breachMaxHp: number): BreachHealthStatus {
  if (breachMaxHp <= 0) return { percent: 0, level: 'critical', label: '危急' };
  const ratio = Math.min(1, Math.max(0, breachHp / breachMaxHp));
  const percent = Math.round(ratio * 100);
  if (ratio <= LAST_STAND_THRESHOLD) return { percent, level: 'critical', label: '危急' };
  if (ratio <= 0.6) return { percent, level: 'warning', label: '受损' };
  return { percent, level: 'healthy', label: '稳固' };
}
