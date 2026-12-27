export const BESTIARY_REWARD = 3;

export const BESTIARY = [
  { id: 'walker', name: '行尸', role: '集群攀爬', sprite: 'assets/ash/sprites/mob_walker_hd.webp',
    tip: '尸群会叠罗汉攀墙，用言熊的击退打散队形。' },
  { id: 'runner', name: '疾行尸', role: '高速突进', sprite: 'assets/ash/sprites/mob_runner_hd.webp',
    tip: '冲锋速度快，优先用老彭的冰霜减速拦截。' },
  { id: 'brute', name: '重甲巨尸', role: '重装承伤', sprite: 'assets/ash/sprites/mob_brute_hd.webp',
    tip: '血厚又耐打，用破甲配合王萌新的狙击。' },
  { id: 'shield', name: '防爆盾尸', role: '正面减伤', sprite: 'assets/ash/sprites/mob_shield_hd.webp',
    tip: '正面护盾大幅减伤，穿甲弹、穿甲齐射和雷电可无视护盾。' },
  { id: 'spitter', name: '毒液喷吐者', role: '远程腐蚀', sprite: 'assets/ash/sprites/mob_spitter_hd.webp',
    tip: '酸液能远程腐蚀城墙，尽快集火秒杀。' },
  { id: 'flyer', name: '夜翼飞尸', role: '空中突袭', sprite: 'assets/ash/sprites/mob_flyer_hd.webp',
    tip: '越过尸群直扑楼顶，用高射速武器和哨戒副炮拦截。' },
  { id: 'golden', name: '💰 黄金财宝尸', role: '突发奇遇', sprite: 'assets/ash/sprites/mob_runner_hd.webp',
    tip: '出现就集火！击杀掉落大量金币、晶钻和光柱武器。' },
] as const;

export type MobId = typeof BESTIARY[number]['id'];

export interface BestiarySummary {
  seenCount: number;
  claimedCount: number;
  claimableCount: number;
  totalCount: number;
  remainingGems: number;
}

export function getBestiarySummary(
  encounteredMobs: readonly string[],
  claimedBestiaryIds: readonly string[],
): BestiarySummary {
  const seenCount = BESTIARY.filter(m => encounteredMobs.includes(m.id)).length;
  const claimedCount = BESTIARY.filter(m => claimedBestiaryIds.includes(m.id)).length;
  const claimableCount = BESTIARY.filter(
    m => encounteredMobs.includes(m.id) && !claimedBestiaryIds.includes(m.id),
  ).length;
  return {
    seenCount,
    claimedCount,
    claimableCount,
    totalCount: BESTIARY.length,
    remainingGems: (BESTIARY.length - claimedCount) * BESTIARY_REWARD,
  };
}
