import { FINAL_STAGE } from '@/data/stages';

export const STORY_COMICS = [
  {
    id: 'ch1', tag: '第一章', title: '老城夜幕', image: 'assets/ash/comics/ch1_intro.webp',
    caption: ['老司攀上箱顶，言熊一脚踹掉最后一截梯子。', '五个人，半箱子弹。整座老城都在往上爬。'],
    stage: 0, unlockHint: '进入 1-1', reward: 5,
  },
  {
    id: 'ch2', tag: '第二章', title: '废弃港口', image: 'assets/ash/comics/ch2_intro.webp',
    caption: ['老彭的照明弹撕开暴雨，码头空无一人。', '王萌新压低枪口。潮水里，巨鳄尸王睁开了眼。'],
    stage: 4, unlockHint: '进入 2-1', reward: 5,
  },
  {
    id: 'ch3', tag: '第三章', title: '熔炉工业区', image: 'assets/ash/comics/ch3_intro.webp',
    caption: ['小硕刚接通钢桥的电，炉膛里就响起了心跳。', '熔炉泰坦踏出火海，老司只喊了一声：守桥！'],
    stage: 8, unlockHint: '进入 3-1', reward: 5,
  },
  {
    id: 'ch4', tag: '第四章', title: '极寒水坝', image: 'assets/ash/comics/ch4_intro.webp',
    caption: ['言熊把冻僵的手绑上枪托，身后是最后一道闸。', '极寒冰魔撞碎冰面，五道枪火同时亮起。'],
    stage: 12, unlockHint: '进入 4-1', reward: 5,
  },
  {
    id: 'ending', tag: '终章', title: '黎明', image: 'assets/ash/comics/ending_victory.webp',
    caption: ['天亮了。老彭数了数篝火旁的影子，五个都在。', '小硕调响电台，无尽深渊传来第一声求救。'],
    stage: null, unlockHint: '通关 4-4', reward: 5,
  },
] as const;

export type StoryComic = typeof STORY_COMICS[number];
export type StoryId = StoryComic['id'];
type Campaign = { highestStageIndex: number; endlessUnlocked: boolean };

export function storyUnlocked(progress: Campaign, comic: StoryComic) {
  return comic.stage === null ? progress.endlessUnlocked : progress.highestStageIndex >= comic.stage;
}

export function nextStory(progress: Campaign & { stageIndex: number; endlessWave: number; seenStoryIds: StoryId[] }) {
  if (progress.endlessWave) return;
  return STORY_COMICS.find(comic => storyUnlocked(progress, comic) && !progress.seenStoryIds.includes(comic.id) &&
    (comic.stage ?? FINAL_STAGE) === progress.stageIndex);
}

export interface StoryGallerySummary {
  unlockedCount: number;
  claimedCount: number;
  claimableCount: number;
  claimableGems: number;
  totalComics: number;
}

export function getStoryGallerySummary(
  progress: Campaign & { claimedStoryRewards: readonly StoryId[] },
): StoryGallerySummary {
  let unlockedCount = 0;
  let claimedCount = 0;
  let claimableCount = 0;
  let claimableGems = 0;
  for (const comic of STORY_COMICS) {
    const unlocked = storyUnlocked(progress, comic);
    const claimed = progress.claimedStoryRewards.includes(comic.id);
    if (unlocked) unlockedCount += 1;
    if (claimed) claimedCount += 1;
    if (unlocked && !claimed) {
      claimableCount += 1;
      claimableGems += comic.reward;
    }
  }
  return {
    unlockedCount,
    claimedCount,
    claimableCount,
    claimableGems,
    totalComics: STORY_COMICS.length,
  };
}

export interface NextStoryUnlockCountdown {
  comic: StoryComic;
  stagesRemaining: number;
  label: string;
}

export function getNextStoryUnlockCountdown(progress: Campaign): NextStoryUnlockCountdown | null {
  const locked = STORY_COMICS.find(comic => !storyUnlocked(progress, comic));
  if (!locked) return null;
  const targetStage = locked.stage ?? (FINAL_STAGE + 1);
  const stagesRemaining = Math.max(1, targetStage - Math.max(0, progress.highestStageIndex));
  return {
    comic: locked,
    stagesRemaining,
    label: `下一话「${locked.title}」还差 ${stagesRemaining} 关`,
  };
}
