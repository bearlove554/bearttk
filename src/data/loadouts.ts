import type { HeroSpecs } from '@/data/specializations';
import type { HeroId, UnitId } from '@/data/towerData';
import type { Armory, EquippedWeapons, Weapon } from '@/data/weapons';

export const LOADOUT_SLOTS = 3;
export const LOADOUT_NAMES = ['方案一 · 推图', '方案二 · 首领', '方案三 · 刷金'] as const;
export type LoadoutSlot = 0 | 1 | 2;

export interface BuildLoadout {
  name: string;
  heroSpecs: HeroSpecs;
  weaponIds: Partial<Record<HeroId, string>>;
  savedAt: number;
}

export const SMART_BUILD_PRESETS = [
  {
    id: 'boss-slayer', name: '👑 首领攻坚流',
    heroSpecs: { rifleman: 'pierce', shotgunner: 'dragonbreath', frostmage: 'aurora-shatter', rocket: 'executioner', sniper: 'inferno' },
  },
  {
    id: 'gold-farm', name: '💰 挂机刷金流',
    heroSpecs: { rifleman: 'barrage', shotgunner: 'quake', frostmage: 'absolute-zero', rocket: 'bounty-hunter', sniper: 'flame-aegis' },
  },
] as const satisfies readonly { id: string; name: string; heroSpecs: Record<UnitId, string> }[];

export type ArchetypeId = typeof SMART_BUILD_PRESETS[number]['id'];

export function applyLoadoutWeapons(equippedWeapons: EquippedWeapons, weaponInventory: readonly Weapon[],
  targetWeaponIds: BuildLoadout['weaponIds']): Armory {
  const equipped = { ...equippedWeapons };
  const remaining: Weapon[] = [];
  for (const weapon of weaponInventory) {
    const current = equipped[weapon.heroId];
    if (targetWeaponIds[weapon.heroId] !== weapon.id) {
      remaining.push(weapon);
      continue;
    }
    if (current) remaining.push(current);
    equipped[weapon.heroId] = weapon;
  }
  return { equippedWeapons: equipped, weaponInventory: remaining };
}

export interface LoadoutSlotsSummary {
  savedCount: number;
  totalSlots: number;
  emptyCount: number;
}

export function getLoadoutSlotsSummary(slots: readonly (BuildLoadout | null | undefined)[]): LoadoutSlotsSummary {
  const savedCount = slots.slice(0, LOADOUT_SLOTS).filter(Boolean).length;
  return {
    savedCount,
    totalSlots: LOADOUT_SLOTS,
    emptyCount: Math.max(0, LOADOUT_SLOTS - savedCount),
  };
}
