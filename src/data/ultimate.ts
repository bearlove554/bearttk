export const ULTIMATE_MAX_ENERGY = 100;
const ENERGY_GAIN = { normal: 2, elite: 8, boss: 25, cast: 10 } as const;

export function clampUltimateEnergy(energy: number): number {
  return Math.max(0, Math.min(ULTIMATE_MAX_ENERGY, energy));
}

export function chargeUltimateEnergy(energy: number, event: keyof typeof ENERGY_GAIN): number {
  return clampUltimateEnergy(energy + ENERGY_GAIN[event]);
}

export function computeUltimateDamage(teamDps: number, unlockedHeroesCount: number): number {
  return Math.max(220, Math.round(teamDps * (8 + unlockedHeroesCount * 1.4)));
}

export interface UltimateReadiness {
  percent: number;
  ready: boolean;
  missingEnergy: number;
  estimatedDamage: number;
}

export function getUltimateReadiness(
  energy: number,
  teamDps: number,
  unlockedHeroesCount: number,
): UltimateReadiness {
  const clamped = clampUltimateEnergy(energy);
  const percent = Math.round((clamped / ULTIMATE_MAX_ENERGY) * 100);
  return {
    percent,
    ready: clamped >= ULTIMATE_MAX_ENERGY,
    missingEnergy: Math.max(0, ULTIMATE_MAX_ENERGY - Math.floor(clamped)),
    estimatedDamage: computeUltimateDamage(teamDps, unlockedHeroesCount),
  };
}

export interface UltimateChargeSteps {
  normalKills: number;
  eliteKills: number;
  skillCasts: number;
}

export function estimateUltimateChargeSteps(energy: number): UltimateChargeSteps {
  const missing = Math.max(0, ULTIMATE_MAX_ENERGY - clampUltimateEnergy(energy));
  if (missing <= 0) return { normalKills: 0, eliteKills: 0, skillCasts: 0 };
  return {
    normalKills: Math.ceil(missing / ENERGY_GAIN.normal),
    eliteKills: Math.ceil(missing / ENERGY_GAIN.elite),
    skillCasts: Math.ceil(missing / ENERGY_GAIN.cast),
  };
}
