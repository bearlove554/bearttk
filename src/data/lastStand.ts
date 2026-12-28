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

export interface LastStandThresholdInfo {
  thresholdHp: number;
  active: boolean;
  hpAboveThreshold: number;
  tooltip: string;
}

export function getLastStandThresholdInfo(
  breachHp: number,
  breachMaxHp: number,
  trialActive = false,
): LastStandThresholdInfo {
  const safeMax = Math.max(1, Math.floor(breachMaxHp) || 1);
  const safeHp = Math.max(0, Math.floor(breachHp) || 0);
  const thresholdHp = Math.floor(safeMax * LAST_STAND_THRESHOLD);
  const active = isLastStandActive(safeHp, safeMax, trialActive);
  const hpAboveThreshold = Math.max(0, safeHp - thresholdHp);
  const tooltip = trialActive
    ? '火力试炼模式：防线无损耗'
    : active
      ? `🔥 破釜沉舟生效中（≤ ${thresholdHp} HP）：全队伤害 +25% · 射速 +15% · 击退 +20%`
      : `🧱 防线耐久 ${safeHp}/${safeMax} · 降至 ≤ ${thresholdHp} HP（缓冲 ${hpAboveThreshold} 点）自动触发破釜沉舟爆发`;
  return { thresholdHp, active, hpAboveThreshold, tooltip };
}
