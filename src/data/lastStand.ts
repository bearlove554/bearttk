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
