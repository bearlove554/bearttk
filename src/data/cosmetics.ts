import { isThemeUnlocked, THEMES } from './themes';
import { isWallSkinUnlocked, WALL_SKINS } from './wallSkins';

export type CosmeticState = Parameters<typeof isThemeUnlocked>[1] & Parameters<typeof isWallSkinUnlocked>[1];

export interface CosmeticCollectionProgress {
  themesUnlocked: number;
  themesTotal: number;
  skinsUnlocked: number;
  skinsTotal: number;
  totalUnlocked: number;
  totalCosmetics: number;
  percent: number;
}

export function getCosmeticCollectionProgress(state: CosmeticState): CosmeticCollectionProgress {
  const themesUnlocked = THEMES.filter(theme => isThemeUnlocked(theme, state)).length;
  const skinsUnlocked = WALL_SKINS.filter(skin => isWallSkinUnlocked(skin, state)).length;
  const totalUnlocked = themesUnlocked + skinsUnlocked;
  const totalCosmetics = THEMES.length + WALL_SKINS.length;
  return {
    themesUnlocked,
    themesTotal: THEMES.length,
    skinsUnlocked,
    skinsTotal: WALL_SKINS.length,
    totalUnlocked,
    totalCosmetics,
    percent: totalCosmetics > 0 ? Math.round((totalUnlocked / totalCosmetics) * 100) : 0,
  };
}

export interface NextCosmeticHint {
  kind: 'theme' | 'wallSkin';
  icon: string;
  name: string;
  hint: string;
}

export function getNextCosmeticUnlockHint(state: CosmeticState): NextCosmeticHint | null {
  const lockedTheme = THEMES.find(theme => !isThemeUnlocked(theme, state));
  if (lockedTheme) {
    return { kind: 'theme', icon: lockedTheme.icon, name: lockedTheme.name, hint: lockedTheme.hint };
  }
  const lockedSkin = WALL_SKINS.find(skin => !isWallSkinUnlocked(skin, state));
  if (lockedSkin) {
    return { kind: 'wallSkin', icon: lockedSkin.icon, name: lockedSkin.name, hint: lockedSkin.hint };
  }
  return null;
}
