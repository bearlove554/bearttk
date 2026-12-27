import type { Progress } from '@/engine/save';

type WallSkinStats = Pick<Progress, 'wallLevel' | 'highestStageIndex' | 'bossKills' | 'prestigeCount' | 'bestEndlessWave' | 'bestTrialDamage'>;

export const WALL_SKINS = [
  {
    id: 'classic', icon: '🏗️', name: '工业彩漆', hint: '',
    bodyColors: [0x2c6e91, 0x2f7d57, 0x623b82, 0xb88628, 0x993232, 0xc26327, 0x2b5d8a, 0x3b7a4f, 0x733b7a, 0xb36b24, 0x2e6f73],
    ribColor: 0x000000, trimColor: 0x8394a4, hazardColor: 0xffcf34, seamColor: null,
    swatches: ['#2c6e91', '#2f7d57', '#623b82', '#993232', '#ffcf34'],
    unlocked: () => true,
  },
  {
    id: 'obsidian', icon: '🖤', name: '暗黑重甲', hint: '城墙 5 级或到达第 5 关',
    bodyColors: [0x202632, 0x363f4b, 0x171c25, 0x2a323e],
    ribColor: 0x02050a, trimColor: 0xa8bac9, hazardColor: 0xffb51b, seamColor: null,
    swatches: ['#171c25', '#202632', '#363f4b', '#a8bac9', '#ffb51b'],
    unlocked: (state: WallSkinStats) => state.wallLevel >= 5 || state.highestStageIndex >= 4,
  },
  {
    id: 'crimson-forge', icon: '🔥', name: '炽焰熔炉', hint: '击杀 3 个首领或到达第 9 关',
    bodyColors: [0x392128, 0x251b22, 0x502523, 0x2d2026],
    ribColor: 0x070308, trimColor: 0xe7491c, hazardColor: 0xffb32d, seamColor: 0xff651b,
    swatches: ['#251b22', '#502523', '#e7491c', '#ff651b', '#ffb32d'],
    unlocked: (state: WallSkinStats) => state.bossKills >= 3 || state.highestStageIndex >= 8,
  },
  {
    id: 'cyber-neon', icon: '💎', name: '极光赛博', hint: '重部署 1 次、无尽第 5 波或试炼伤害 5 万',
    bodyColors: [0x151842, 0x28205c, 0x102750, 0x201947],
    ribColor: 0x6168dd, trimColor: 0x26f6ff, hazardColor: 0xff42cf, seamColor: 0x26f6ff,
    swatches: ['#151842', '#28205c', '#102750', '#26f6ff', '#ff42cf'],
    unlocked: (state: WallSkinStats) => state.prestigeCount >= 1 || state.bestEndlessWave >= 5 || state.bestTrialDamage >= 50_000,
  },
] as const;

type WallSkin = typeof WALL_SKINS[number];
export type WallSkinId = WallSkin['id'];

export function isWallSkinUnlocked(skin: WallSkin | WallSkinId, state: WallSkinStats): boolean {
  const definition = typeof skin === 'string' ? WALL_SKINS.find(entry => entry.id === skin) : skin;
  return definition?.unlocked(state) ?? false;
}
