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

export interface ArchetypeMatchSummary {
  matched: number;
  eligible: number;
  fullyMatched: boolean;
}

export function getArchetypeMatchCount(
  units: Readonly<Record<string, { unlocked: boolean; level: number }>>,
  heroSpecs: HeroSpecs,
  presetId: ArchetypeId,
  unlockLevel = 15,
): ArchetypeMatchSummary {
  const preset = SMART_BUILD_PRESETS.find(p => p.id === presetId);
  if (!preset) return { matched: 0, eligible: 0, fullyMatched: false };
  let eligible = 0;
  let matched = 0;
  for (const [unitId, specId] of Object.entries(preset.heroSpecs) as [UnitId, string][]) {
    const u = units[unitId];
    if (!u?.unlocked || u.level < unlockLevel) continue;
    eligible += 1;
    if (heroSpecs[unitId] === specId) matched += 1;
  }
  return { matched, eligible, fullyMatched: eligible > 0 && matched === eligible };
}

export function formatLoadoutSlotDetail(slot: BuildLoadout | null | undefined): {
  shortLabel: string;
  tooltip: string;
} {
  if (!slot) {
    return { shortLabel: '未保存', tooltip: '空方案槽：先点击「存」保存当前专精与武器组合' };
  }
  const specCount = Object.keys(slot.heroSpecs).length;
  const weaponCount = Object.keys(slot.weaponIds).length;
  const shortLabel = `${specCount}专精 · ${weaponCount}武器`;
  return {
    shortLabel,
    tooltip: `已保存「${slot.name}」：${shortLabel} · 点击一键切换`,
  };
}
