import type { Progress } from '@/engine/save';

type ThemeStats = Pick<Progress, 'highestStageIndex' | 'totalKills' | 'bestTrialDamage'>;

export const THEMES = [
  { id: 'cyber-night', icon: '🌌', name: '赛博暗夜', hint: '', unlocked: () => true },
  { id: 'blood-moon', icon: '🩸', name: '血月末日', hint: '到达第 5 关或累计击杀 300',
    unlocked: (state: ThemeStats) => state.highestStageIndex >= 4 || state.totalKills >= 300 },
  { id: 'aurora-frost', icon: '❄️', name: '极光霜夜', hint: '到达第 9 关或试炼伤害 1 万',
    unlocked: (state: ThemeStats) => state.highestStageIndex >= 8 || state.bestTrialDamage >= 10000 },
] as const;

type Theme = typeof THEMES[number];
export type ThemeId = Theme['id'];

export function isThemeUnlocked(theme: Theme | ThemeId, state: ThemeStats): boolean {
  const definition = typeof theme === 'string' ? THEMES.find(entry => entry.id === theme) : theme;
  return definition?.unlocked(state) ?? false;
}
