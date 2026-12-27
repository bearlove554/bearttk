import { weaponPowerScore, type Weapon, type WeaponRarity } from './weapons';

export const WEAPON_SORT_MODES = [
  { id: 'score', label: '评分↓' },
  { id: 'rarity', label: '品质↓' },
  { id: 'enhance', label: '强化↓' },
] as const;

export type WeaponSortMode = typeof WEAPON_SORT_MODES[number]['id'];

const RARITY_ORDER: Record<WeaponRarity, number> = {
  common: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
};

export function sortWeapons(weapons: readonly Weapon[], mode: WeaponSortMode): Weapon[] {
  return [...weapons].sort((a, b) => {
    const scoreDiff = weaponPowerScore(b) - weaponPowerScore(a);
    const rarityDiff = RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity];
    const enhanceDiff = (b.enhanceLevel ?? 0) - (a.enhanceLevel ?? 0);
    if (mode === 'rarity') return rarityDiff || scoreDiff || enhanceDiff || a.id.localeCompare(b.id);
    if (mode === 'enhance') return enhanceDiff || scoreDiff || rarityDiff || a.id.localeCompare(b.id);
    return scoreDiff || rarityDiff || enhanceDiff || a.id.localeCompare(b.id);
  });
}
