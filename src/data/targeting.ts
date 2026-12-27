export const TARGET_PRIORITIES = [
  { id: 'front', name: '🎯 前排优先', pill: '🎯 前排', description: '优先拦截最接近城墙的丧尸' },
  { id: 'boss-elite', name: '👑 首领精英', pill: '🎯 首领', description: '优先集火首领、财宝尸与变异精英，无目标时回退前排' },
  { id: 'ranged-flyer', name: '🦅 远程飞尸', pill: '🎯 防空', description: '优先点杀夜翼飞尸与毒液喷吐者，无目标时回退前排' },
] as const;

export type TargetPriority = typeof TARGET_PRIORITIES[number]['id'];

export function selectTargetZombie<T extends {
  x: number; type: string; isBoss?: boolean; isElite?: boolean; isGolden?: boolean;
}>(candidates: T[], priority: TargetPriority): T | undefined {
  let front: T | undefined;
  let preferred: T | undefined;
  for (const zombie of candidates) {
    if (!front || zombie.x < front.x) front = zombie;
    const matches = priority === 'boss-elite'
      ? zombie.isBoss || zombie.isElite || zombie.isGolden || zombie.type === 'boss' || zombie.type === 'golden' || zombie.type === 'elite'
      : priority === 'ranged-flyer' && (zombie.type === 'flyer' || zombie.type === 'spitter');
    if (matches && (!preferred || zombie.x < preferred.x)) preferred = zombie;
  }
  return preferred ?? front;
}

export interface TargetPriorityRecommendation {
  id: TargetPriority;
  reason: string;
}

export function recommendTargetPriority(context: {
  isBossWave: boolean;
  stageIndex: number;
  endlessWave?: number;
}): TargetPriorityRecommendation {
  if (context.isBossWave) {
    return { id: 'boss-elite', reason: '首领波优先集火首领与精英' };
  }
  if ((context.endlessWave ?? 0) === 0 && context.stageIndex >= 12) {
    return { id: 'ranged-flyer', reason: '第四章极寒水坝飞尸密集，推荐防空点杀' };
  }
  return { id: 'front', reason: '常规尸潮优先清理贴脸前排' };
}
