export const TUTORIAL_STEPS = {
  1: '① 升级「步枪兵 · 老司小队」提升初期火力',
  2: '② 攒够金币解锁「霰弹枪手 · 言熊防线」',
  3: '③ 点击主动技能或英雄头像释放技能清场',
} as const;

export const TUTORIAL_REWARD_GEMS = 10;
export type TutorialStep = keyof typeof TUTORIAL_STEPS;

type TutorialProgress = {
  tutorialDone: boolean;
  units: Record<string, { level: number; unlocked: boolean }>;
};

export function resolveTutorialDone(saved: {
  tutorialDone?: boolean; stageIndex?: number; wallLevel?: number; totalKills?: number; kills?: number;
}): boolean {
  if (typeof saved.tutorialDone === 'boolean') return saved.tutorialDone;
  return (saved.stageIndex ?? 0) > 0 || (saved.wallLevel ?? 0) > 2 || (saved.totalKills ?? saved.kills ?? 0) > 50;
}

export function getTutorialStep(progress: TutorialProgress): TutorialStep | null {
  if (progress.tutorialDone) return null;
  if (progress.units.rifleman.level < 2) return 1;
  return progress.units.shotgunner.unlocked ? 3 : 2;
}

export function advanceTutorial(progress: TutorialProgress, event: 'cast' | 'skip') {
  const completed = event === 'cast' && getTutorialStep(progress) === 3;
  return {
    tutorialDone: progress.tutorialDone || event === 'skip' || completed,
    rewardGems: completed ? TUTORIAL_REWARD_GEMS : 0,
  };
}
