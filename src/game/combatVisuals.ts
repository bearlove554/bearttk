import { comboBonus, type BuffId, type HeroId, type SkillId } from '@/data/towerData';

export function formatCompactDamage(value: number): string {
  const damage = Math.round(value);
  if (damage < 10_000) return String(damage);
  if (damage < 100_000_000) return `${Math.round(damage / 1_000) / 10}万`;
  return `${(Math.round(damage / 1_000_000) / 100).toFixed(2)}亿`;
}

export function getComboVisualTier(comboCount: number): 0 | 1 | 2 | 3 {
  const bonus = comboBonus(comboCount);
  return bonus === 50 ? 3 : bonus === 25 ? 2 : bonus === 10 ? 1 : 0;
}

export function getWallVisualTier(wallLevel: number): 1 | 2 | 3 {
  if (wallLevel >= 9) return 3;
  return wallLevel >= 5 ? 2 : 1;
}

export function getProjectileVisualTier(level: number): 1 | 2 | 3 | 4 {
  if (level >= 50) return 4;
  if (level >= 25) return 3;
  return level >= 10 ? 2 : 1;
}

export const PROJECTILE_COLORS: Record<HeroId, [number, number]> = {
  yanxiong: [0xff5722, 0xffc444],
  xiaoshuo: [0xff781c, 0xffe074],
  laopeng: [0x188aff, 0x73faff],
  laosi: [0xffa011, 0xffec68],
  wangmengxin: [0xab50ff, 0xff335e],
};

export const SKILL_CALLOUTS = {
  missile: { text: '【导弹齐射】', color: '#ff994d' },
  lightning: { text: '【连锁闪电】', color: '#85ffcf' },
  barrage: { text: '【火力覆盖】', color: '#ff726a' },
  yanxiong: { text: '【狂熊震撼弹】', color: '#ffba57' },
  laosi: { text: '【老司极速倾泻】', color: '#ffeb70' },
  laopeng: { text: '【老彭冰霜领域】', color: '#76e7ff' },
} satisfies Record<SkillId | BuffId, { text: string; color: string }>;
