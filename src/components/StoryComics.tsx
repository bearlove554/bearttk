import { useLayoutEffect, useRef } from 'react';
import { formatRewardBadge } from '@/data/eventsAndAchievements';
import { getNextStoryUnlockCountdown, getStoryGallerySummary, STORY_COMICS, storyUnlocked, type StoryComic } from '@/data/storyComics';
import { playSfx } from '@/engine/sfx';
import type { TowerGameState } from '@/store/towerStore';

type StoryProps = { state: TowerGameState };

function ArchiveReward({ state, comic }: StoryProps & { comic: StoryComic }) {
  const claimed = state.claimedStoryRewards.includes(comic.id);
  return <button className="archive-reward" disabled={claimed} aria-label={`${comic.title} · ${claimed ? '已领取' : '领取档案奖励'}`}
    onClick={() => { if (state.claimStoryReward(comic.id)) playSfx('coin'); }}>
    {claimed ? '已领取 ✓' : `领 +${comic.reward} 💎`}
  </button>;
}

export function StoryGallery({ state }: StoryProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const summary = getStoryGallerySummary(state);
  const nextUnlock = getNextStoryUnlockCountdown(state);
  const available = summary.claimableCount > 0;
  return <>
    <button className="relative ml-auto mr-2 rounded-md border border-amber-300/40 bg-amber-950/50 px-2 py-2 text-xs font-black text-amber-100"
      aria-haspopup="dialog"
      title={available ? `有 ${summary.claimableCount} 话漫画钻奖可领 (+${summary.claimableGems}💎)` : '阅读战地漫画'}
      onClick={() => dialog.current?.showModal()}>
      📖 战地漫画{available && <span className="reward-dot flex items-center justify-center px-1 text-[9px] leading-none font-black text-white">{formatRewardBadge(summary.claimableCount)}</span>}
    </button>
    <dialog ref={dialog} className="armory comic-book" aria-labelledby="gallery-title"
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="p-3">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="gallery-title" className="text-lg font-black text-amber-100">📖 战地漫画</h2>
          <span className="mr-auto text-xs text-amber-200/80">
            已解锁 {summary.unlockedCount}/{summary.totalComics} · 已领钻 {summary.claimedCount}/{summary.totalComics}
            {nextUnlock ? ` · ${nextUnlock.label}` : ' · ✓ 全话集齐'}
          </span>
          {available && <button type="button" className="defense-pill"
            onClick={() => { if (state.claimAllStoryRewards() > 0) playSfx('coin'); }}>
            ⚡ 全领 +{summary.claimableGems}💎
          </button>}
          <button className="size-8 text-xl" aria-label="关闭战地漫画" onClick={() => dialog.current?.close()}>×</button>
        </div>
        <div className="grid gap-2">
          {STORY_COMICS.map(comic => {
            const unlocked = storyUnlocked(state, comic);
            return <div className="comic-strip" key={comic.id} data-locked={!unlocked}>
              <button disabled={!unlocked} className="flex min-w-0 flex-1 items-center gap-2 text-left" aria-haspopup="dialog"
                onClick={() => state.openStory(comic.id)}>
                <img loading="lazy" src={import.meta.env.BASE_URL + comic.image} alt="" />
                <span><small className="block text-[10px] tracking-widest text-amber-300">{comic.tag}</small>
                  <strong className="block text-[13px]">{comic.title}</strong>
                  <small className="text-[11px] text-zinc-300">{unlocked ? '▶ 阅读' : `🔒 ${comic.unlockHint}解锁`}</small>
                </span>
              </button>
              {unlocked && <ArchiveReward state={state} comic={comic} />}
            </div>;
          })}
        </div>
      </div>
    </dialog>
  </>;
}

export function StoryPanel({ state }: StoryProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const comic = STORY_COMICS.find(entry => entry.id === state.activeStoryId);
  useLayoutEffect(() => { dialog.current?.showModal(); }, [comic]);
  if (!comic) return null;
  return <dialog ref={dialog} className="armory comic-book comic-panel" aria-labelledby="comic-title" onCancel={state.closeStory}>
    <div className="flex items-center justify-between px-4 py-3">
      <span className="comic-tag">{comic.tag}</span>
      <h2 id="comic-title" className="text-xl font-black tracking-widest text-amber-50">{comic.title}</h2>
    </div>
    <img className="block w-full border-y-2 border-amber-100/60" src={import.meta.env.BASE_URL + comic.image} alt={comic.title} />
    <div className="comic-caption">{comic.caption.map(line => <p key={line}>{line}</p>)}</div>
    <div className="flex items-center gap-3 px-4 pb-4">
      <ArchiveReward state={state} comic={comic} />
      <button autoFocus className="comic-continue" onClick={state.closeStory}>
        {state.storyReplay ? '‹ 返回漫画' : comic.id === 'ending' ? '✨ 收入纪念馆' : '▶ 投入战斗'}
      </button>
    </div>
  </dialog>;
}
