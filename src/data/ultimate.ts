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
