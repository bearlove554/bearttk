import { weaponPowerScore, weaponRollQuality, type Weapon, type WeaponRarity } from './weapons';

export const WEAPON_SORT_MODES = [
  { id: 'score', label: '评分↓' },
  { id: 'rarity', label: '品质↓' },
  { id: 'enhance', label: '强化↓' },
  { id: 'quality', label: '完美度↓' },
] as const;

export type WeaponSortMode = typeof WEAPON_SORT_MODES[number]['id'];

export const WEAPON_RARITY_FILTERS = [
  { id: 'all', label: '全品质' },
  { id: 'legendary', label: '传奇' },
  { id: 'epic', label: '史诗' },
  { id: 'rare', label: '稀有' },
  { id: 'ascendable', label: '可升品' },
] as const;

export type WeaponRarityFilter = typeof WEAPON_RARITY_FILTERS[number]['id'];

export function filterWeaponsByRarity(weapons: readonly Weapon[], filter: WeaponRarityFilter): Weapon[] {
  if (filter === 'all') return [...weapons];
  if (filter === 'ascendable') return weapons.filter(w => w.rarity === 'rare' || w.rarity === 'epic');
  return weapons.filter(w => w.rarity === filter);
}

export function getWeaponFilterCounts(weapons: readonly Weapon[]): Record<WeaponRarityFilter, number> {
  const counts: Record<WeaponRarityFilter, number> = {
    all: weapons.length,
    legendary: 0,
    epic: 0,
    rare: 0,
    ascendable: 0,
  };
  for (const w of weapons) {
    if (w.rarity === 'legendary') counts.legendary++;
    else if (w.rarity === 'epic') {
      counts.epic++;
      counts.ascendable++;
    } else if (w.rarity === 'rare') {
      counts.rare++;
      counts.ascendable++;
    }
  }
  return counts;
}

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
    const qualityDiff = weaponRollQuality(b).percent - weaponRollQuality(a).percent;
    if (mode === 'rarity') return rarityDiff || scoreDiff || enhanceDiff || a.id.localeCompare(b.id);
    if (mode === 'enhance') return enhanceDiff || scoreDiff || rarityDiff || a.id.localeCompare(b.id);
    if (mode === 'quality') return qualityDiff || scoreDiff || rarityDiff || a.id.localeCompare(b.id);
    return scoreDiff || rarityDiff || enhanceDiff || a.id.localeCompare(b.id);
  });
}
