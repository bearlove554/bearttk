import { useEffect, useRef, useState } from 'react';
import { careerSummary, COMMANDER_TITLES, formatBattleReport, getCareerHighlightBadge, getCommanderRank, getEquippedTitle, getNextTitleProgress, getTitleCollectionProgress, getUnlockedTitles } from '@/data/careerProfile';
import { computeAccountScore, getNextAccountGradeGoal } from '@/data/accountScore';
import { getLowestCompletionItem, getOverallCompletion } from '@/data/completion';
import { CHRONICLE_ICONS, CHRONICLE_KINDS, deriveCareerChronicle, getChronicleKindCounts, getLatestChronicleHighlight } from '@/data/chronicle';
import { getCollectionMastery } from '@/data/collectionMastery';
import { getStreakStatusLabel } from '@/data/dailyStreak';
import { DPS_TRIAL_DURATION_SEC, getTrialRating } from '@/data/dpsTrial';
import { CHALLENGE_MEDALS, getChallengeMedalsSummary, MEDAL_CRIT_PERCENT, sortMedalsByPriority } from '@/data/medals';
import { getPerfectStreakProgress } from '@/data/perfectStreak';
import { getSquadMaturitySummary } from '@/data/towerData';
import { downloadBattlePoster } from '@/engine/battlePoster';
import { playSfx } from '@/engine/sfx';
import type { TowerGameState } from '@/store/towerStore';

function ChallengeMedals({ stats }: { stats: TowerGameState }) {
  const ordered = sortMedalsByPriority(stats);
  const readyCount = ordered.filter(m => !stats.claimedMedals.includes(m.id) && stats[m.counter] >= m.target).length;
  return <section className="mb-3">
    <div className="flex items-center justify-between font-black text-amber-200">
      <h4>🎖️ 荣誉挑战勋章</h4>
      <div className="flex items-center gap-1.5">
        {readyCount > 0 && <button type="button" className="defense-pill"
          onClick={() => { if (stats.claimAllChallengeMedals() > 0) playSfx('coin'); }}>
          ⚡ 全领 ({readyCount})
        </button>}
        <span className="text-xs tabular-nums">{stats.claimedMedals.length}/{CHALLENGE_MEDALS.length}</span>
      </div>
    </div>
    {(() => {
      const ms = getChallengeMedalsSummary(stats.claimedMedals);
      return <p className="mt-0.5 mb-2 text-[11px] text-slate-300">
        每领取一枚，全队暴击伤害永久 +{MEDAL_CRIT_PERCENT}% · 当前 <b className="hud-accent">+{ms.currentCritPct}%/{ms.maxCritPct}%</b>
        {ms.allClaimed ? ' · ✓ 全勋章制霸' : ` · 待领 ${ms.remainingGems}💎`}
      </p>;
    })()}
    <div className="grid grid-cols-2 gap-1.5">
      {ordered.map(({ id, icon, name, description, counter, target, gems }) => {
        const progress = Math.min(stats[counter], target);
        const claimed = stats.claimedMedals.includes(id);
        const ready = progress === target && !claimed;
        return <article key={id} className={'flex flex-col rounded-xl border p-2 ' + (claimed ? 'border-teal-300/30 bg-teal-300/5'
          : ready ? 'border-amber-300/60 bg-amber-300/10' : 'border-white/10 bg-slate-950/60')}>
          <h5 className="text-xs font-black text-slate-100">{icon} {name}</h5>
          <p className="my-1 flex-1 text-[11px] leading-4 text-slate-300">{description}</p>
          <div className="mb-1 flex items-center gap-2 text-[11px] text-slate-200 tabular-nums">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-slate-700">
              <div className={ready ? 'h-full bg-amber-300' : 'h-full hud-fill'} style={{ width: `${progress / target * 100}%` }} />
            </div>
            {progress}/{target}
          </div>
          <button type="button" disabled={!ready || !!stats.offline} aria-label={`${name} · ${claimed ? '已领取' : `领奖 +${gems}💎`}`}
            className={'rounded-lg py-2 text-xs font-black ' + (claimed ? 'text-teal-200' : 'bg-amber-200 text-amber-950 disabled:bg-white/5 disabled:text-slate-400')}
            onClick={() => { if (stats.claimMedal(id)) playSfx('coin'); }}>
            {claimed ? `✓ 已领取 · 暴伤 +${MEDAL_CRIT_PERCENT}%` : `领奖 +${gems}💎`}
          </button>
        </article>;
      })}
    </div>
  </section>;
}

export default function CareerProfile({ stats }: { stats: TowerGameState }) {
  const [manualReport, setManualReport] = useState('');
  const [feedback, setFeedback] = useState('');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const rank = getCommanderRank(stats);
  const equipped = getEquippedTitle(stats);
  const unlocked = getUnlockedTitles(stats);
  const titleProgress = getTitleCollectionProgress(stats);
  const percent = Math.floor(rank.progress * 100);
  const summary = careerSummary(stats);
  const collectionPct = getCollectionMastery(stats).percent;
  const chronicle = deriveCareerChronicle(stats);
  const accountScore = computeAccountScore(stats);
  const accountGradeGoal = getNextAccountGradeGoal(accountScore);
  const completion = getOverallCompletion(stats);
  const perfectStreak = getPerfectStreakProgress(stats.perfectClearStreak);
  const squadMaturity = getSquadMaturitySummary(stats.units);
  const entries = [
    ['指挥官综合评分', `${accountScore.toLocaleString()} 分 (${accountGradeGoal.current.grade} · ${accountGradeGoal.current.label}${accountGradeGoal.next ? ` · 差 ${accountGradeGoal.pointsNeeded.toLocaleString()} 升 ${accountGradeGoal.next.grade}` : ' · 满级'})`],
    ['五雄战备', `${squadMaturity.unlockedCount}/${squadMaturity.totalUnits}人 · Lv.${squadMaturity.totalLevels} · 特性 ${squadMaturity.awakenedTraits}/${squadMaturity.maxTraits}`],
    ['无伤连胜', `${perfectStreak.streak} 场 (+${perfectStreak.goldBonusPct}%金 · 差${perfectStreak.clearsUntilGem}场掉宝石)`],
    ['最高防区', summary.stage], ['无尽纪录', `${stats.bestEndlessWave} 波`],
    ['累计击杀', stats.totalKills.toLocaleString()], ['首领击杀', stats.bossKills.toLocaleString()],
    ['精英击杀', stats.eliteKills.toLocaleString()], ['图鉴收藏', `${collectionPct}%`],
    ['最高连杀', stats.maxComboRecord.toLocaleString()], ['激活羁绊', `${summary.synergies.length} 组`],
    ['遗物总等级', `${summary.relicTotal} 级`], ['成就进度', summary.achievements],
    ...(stats.peakDpsRecord > 0 ? [['历史峰值秒伤', stats.peakDpsRecord.toLocaleString()]] : []),
    ...(stats.streakDays > 0 ? [['连续打卡', getStreakStatusLabel(stats.streakDays)]] : []),
    ...(stats.bestTrialDamage > 0 ? [
      ['试炼最高总伤', stats.bestTrialDamage.toLocaleString()],
      [`${DPS_TRIAL_DURATION_SEC}秒火力试炼评级`, getTrialRating(stats.bestTrialDamage)],
    ] : []),
    ...(stats.prestigeMedals > 0 ? [['军功勋章', `${stats.prestigeMedals} 枚`], ['战术重部署', `${stats.prestigeCount} 次`]] : []),
  ];

  const showFeedback = (message: string) => {
    window.clearTimeout(timer.current);
    setFeedback(message);
    timer.current = window.setTimeout(() => setFeedback(''), 2600);
  };

  const savePoster = () => {
    try {
      downloadBattlePoster(stats);
      showFeedback('🖼️ 战报海报已保存！');
    } catch {
      showFeedback('海报生成失败，请重试或复制战报。');
    }
  };

  const copyReport = async () => {
    const report = formatBattleReport(stats, collectionPct);
    try {
      await navigator.clipboard.writeText(report);
    } catch {
      setFeedback('');
      setManualReport(report);
      return;
    }
    setManualReport('');
    showFeedback('已复制战报，快发给好友炫耀吧！');
  };

  return <section className="border-y border-cyan-300/20 py-3 text-left text-sm" aria-labelledby="career-title">
    <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
      <h3 id="career-title" className="font-black hud-accent">🏅 战绩档案</h3>
      <div className="flex items-center gap-1.5">
        <span className="rounded border border-cyan-300/35 bg-cyan-300/10 px-2 py-0.5 text-[11px] font-bold text-cyan-200">
          {getCareerHighlightBadge(stats)}
        </span>
        <span className="rounded border border-amber-300/40 bg-amber-300/10 px-2 py-1 text-xs font-black text-amber-200">{rank.rank}</span>
      </div>
    </div>
    <div className="mb-1 flex justify-between text-xs text-slate-300">
      <span>{rank.nextRank ? `下一军衔 · ${rank.nextRank}（差 ${rank.pointsToNextRank} 分）` : '已达最高军衔'}</span>
      <span className="hud-accent">{percent}%</span>
    </div>
    <div className="mb-3 h-1.5 overflow-hidden rounded bg-slate-800" role="progressbar" aria-label="军衔晋升进度" aria-valuenow={percent}>
      <div className="h-full hud-fill" style={{ width: `${rank.progress * 100}%` }} />
    </div>
    <div className="mb-3 rounded-xl border border-teal-300/20 bg-slate-950/75 px-3 py-2 text-xs">
      <div className="mb-1 flex items-center justify-between font-black text-teal-200">
        <span>🌟 全游戏综合完成度</span>
        <span className="tabular-nums">{completion.percent}%</span>
      </div>
      <div className="mb-1.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
        <div className="h-full bg-gradient-to-r from-teal-300 to-amber-300" style={{ width: `${completion.percent}%` }} />
      </div>
      <div className="grid grid-cols-3 gap-1 text-[10px] text-slate-300 tabular-nums">
        {completion.items.map(item => <span key={item.label}>{item.label} {item.done}/{item.total}</span>)}
      </div>
      {(() => {
        const lowest = getLowestCompletionItem(completion.items);
        return <div className="mt-1.5 text-[10px] font-bold text-amber-200">
          {lowest
            ? `🎯 优先推进：${lowest.item.label}（${lowest.percent}% · 还差 ${lowest.remaining} 项）`
            : '👑 六维全收集大满贯达成！'}
        </div>;
      })()}
    </div>
    <ChallengeMedals stats={stats} />
    <fieldset className="mb-3">
      <legend className="mb-2 text-xs font-bold text-slate-300">
        指挥官称号 ({titleProgress.unlocked}/{titleProgress.total}) · <span className="hud-accent">{equipped.icon} {equipped.name}</span>
      </legend>
      {(() => {
        const ntp = getNextTitleProgress(stats);
        return ntp && <p className="mb-1.5 text-[10px] font-bold text-cyan-200/85">
          🎯 下一称号「{ntp.title.icon} {ntp.title.name}」：{ntp.label} ({ntp.percent}%)
        </p>;
      })()}
      <div className="grid grid-cols-2 gap-1.5">
        {COMMANDER_TITLES.map(title => {
          const locked = !unlocked.includes(title);
          const selected = title.id === equipped.id;
          return <button key={title.id} type="button" className="title-pill" disabled={locked} aria-pressed={selected}
            onClick={() => {
              if (!selected && stats.equipTitle(title.id)) {
                setManualReport('');
                setFeedback('');
              }
            }}>
            {title.icon} {title.name}{selected && ' ✓'}
            {locked && <small>🔒 {title.hint}</small>}
          </button>;
        })}
      </div>
    </fieldset>
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded border border-white/10 bg-white/10">
      {entries.map(([label, value]) => <div key={label} className="min-w-0 bg-slate-950/90 px-3 py-1.5">
        <dt className="text-xs text-slate-400">{label}</dt>
        <dd className="font-bold text-slate-100 tabular-nums [overflow-wrap:anywhere]">{value}</dd>
      </div>)}
    </dl>
    <details className="mt-3 rounded-xl border border-cyan-300/20 bg-slate-950/75 px-3 py-2">
      <summary className="flex cursor-pointer items-center justify-between gap-2 text-xs font-black text-cyan-200">
        <span>📜 战地编年史 ({chronicle.length})</span>
        {(() => {
          const latest = getLatestChronicleHighlight(chronicle);
          return latest && <small className="truncate font-normal text-amber-200/85">最新：{latest}</small>;
        })()}
      </summary>
      {chronicle.length > 0 && (() => {
        const kc = getChronicleKindCounts(chronicle);
        return <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10px] font-bold text-slate-300">
          {CHRONICLE_KINDS.filter(k => kc[k] > 0).map(k => (
            <span key={k} className="rounded bg-slate-900/90 px-1.5 py-0.5">{CHRONICLE_ICONS[k]} ×{kc[k]}</span>
          ))}
        </div>;
      })()}
      {chronicle.length > 0 ? <ol className="mt-2 max-h-44 space-y-1.5 overflow-y-auto pr-1 text-xs">
        {chronicle.map(item => <li key={item.id} className="flex items-start justify-between gap-2 rounded-lg border border-white/5 bg-slate-900/80 px-2.5 py-1.5">
          <div className="min-w-0">
            <div className="font-bold text-slate-100">{CHRONICLE_ICONS[item.kind]} {item.title}</div>
            <div className="text-[11px] text-slate-400">{item.detail}</div>
          </div>
          <span className="shrink-0 text-[10px] text-slate-400 tabular-nums">{item.date}</span>
        </li>)}
      </ol> : <p className="mt-2 text-[11px] text-slate-400">推进章节、合成高阶宝石或开启无尽深渊后，这里将自动铭刻你的高光战绩。</p>}
    </details>
    <div className="relative mt-3 grid grid-cols-2 gap-1.5 text-xs font-bold">
      <button type="button" className="rounded-lg border border-cyan-300/40 bg-cyan-300/10 py-3 text-cyan-100" onClick={copyReport}>
        📋 复制战报分享
      </button>
      <button type="button" className="rounded-lg border border-amber-300/50 bg-amber-300/15 py-3 text-amber-100" onClick={savePoster}>
        🖼️ 保存战报海报
      </button>
      {feedback && <div role="status" className="pointer-events-none absolute inset-0 grid place-items-center rounded-lg bg-teal-200 text-center text-teal-950">
        {feedback}
      </div>}
    </div>
    {manualReport && <label className="mt-2 block text-xs text-amber-100">
      无法自动复制，请长按或选中下方战报复制。
      <textarea autoFocus readOnly className="mt-2 h-32 w-full resize-none select-text rounded-lg bg-slate-950 p-2 text-slate-100"
        value={manualReport} onFocus={event => event.currentTarget.select()} />
    </label>}
  </section>;
}
