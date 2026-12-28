import type { Progress } from '@/engine/save';
import { getCollectionMastery } from './collectionMastery';
import { getOverallCompletion } from './completion';
import { computeAccountScore } from './accountScore';
import { getGemResonance } from './gems';
import { DPS_TRIAL_DURATION_SEC, getTrialRating } from './dpsTrial';
import { ACHIEVEMENT_DEFS } from './eventsAndAchievements';
import { STAGE_NAMES } from './towerData';
import { activeSynergies, type SynergyUnits } from './synergies';

type TitleStats = Pick<Progress, 'totalKills' | 'bossKills' | 'maxComboRecord' | 'bestTrialDamage' | 'bestEndlessWave' | 'prestigeCount'>;

export const COMMANDER_TITLES = [
  { id: 'rookie', icon: '🛡️', name: '末日新兵', hint: '', unlocked: () => true },
  { id: 'reaper', icon: '💀', name: '尸潮收割者', hint: '累计击杀 500', unlocked: (state: TitleStats) => state.totalKills >= 500 },
  { id: 'slayer', icon: '👑', name: '首领终结者', hint: '击杀 5 名首领', unlocked: (state: TitleStats) => state.bossKills >= 5 },
  { id: 'berserker', icon: '🔥', name: '百连狂战', hint: '达成 50 连杀', unlocked: (state: TitleStats) => state.maxComboRecord >= 50 },
  { id: 'gunner', icon: '🎯', name: '靶场战神', hint: '试炼伤害 5 万', unlocked: (state: TitleStats) => state.bestTrialDamage >= 50000 },
  { id: 'abyssal', icon: '🌌', name: '深渊主宰', hint: '无尽 5 波或重部署 1 次',
    unlocked: (state: TitleStats) => state.bestEndlessWave >= 5 || state.prestigeCount >= 1 },
] as const;

export type CommanderTitleId = typeof COMMANDER_TITLES[number]['id'];

export function getUnlockedTitles(state: TitleStats) {
  return COMMANDER_TITLES.filter(title => title.unlocked(state));
}

export function getTitleCollectionProgress(state: TitleStats) {
  const unlocked = getUnlockedTitles(state);
  const nextLocked = COMMANDER_TITLES.find(title => !title.unlocked(state)) ?? null;
  return {
    unlocked: unlocked.length,
    total: COMMANDER_TITLES.length,
    percent: Math.round((unlocked.length / COMMANDER_TITLES.length) * 100),
    nextLocked,
  };
}

export function getEquippedTitle(state: Pick<Progress, 'equippedTitleId'>) {
  return COMMANDER_TITLES.find(title => title.id === state.equippedTitleId) ?? COMMANDER_TITLES[0];
}

export interface NextTitleProgress {
  title: typeof COMMANDER_TITLES[number];
  current: number;
  target: number;
  percent: number;
  label: string;
}

export function getNextTitleProgress(state: TitleStats): NextTitleProgress | null {
  const next = COMMANDER_TITLES.find(title => !title.unlocked(state));
  if (!next) return null;
  if (next.id === 'reaper') {
    const cur = Math.min(500, Math.max(0, state.totalKills));
    return { title: next, current: cur, target: 500, percent: Math.round((cur / 500) * 100), label: `${cur}/500 击杀` };
  }
  if (next.id === 'slayer') {
    const cur = Math.min(5, Math.max(0, state.bossKills));
    return { title: next, current: cur, target: 5, percent: Math.round((cur / 5) * 100), label: `${cur}/5 首领` };
  }
  if (next.id === 'berserker') {
    const cur = Math.min(50, Math.max(0, state.maxComboRecord));
    return { title: next, current: cur, target: 50, percent: Math.round((cur / 50) * 100), label: `${cur}/50 连杀` };
  }
  if (next.id === 'gunner') {
    const cur = Math.min(50_000, Math.max(0, state.bestTrialDamage));
    return { title: next, current: cur, target: 50_000, percent: Math.round((cur / 50_000) * 100), label: `${cur.toLocaleString()}/50,000 试炼伤` };
  }
  const cur = Math.min(5, Math.max(0, state.bestEndlessWave));
  return { title: next, current: cur, target: 5, percent: Math.round((cur / 5) * 100), label: `无尽 ${cur}/5 波（或重部署 1 次）` };
}

export interface CareerStats {
  highestStageIndex: number;
  bestEndlessWave: number;
  totalKills: number;
  bossKills: number;
  maxComboRecord: number;
  claimedAchievements: readonly string[];
  units: SynergyUnits;
  relicLevels: Record<string, number>;
}

const ranks = [
  { name: '新兵列兵', threshold: 0 }, { name: '前线班长', threshold: 100 },
  { name: '战术中尉', threshold: 300 }, { name: '防线校官', threshold: 650 },
  { name: '末日上将', threshold: 1100 }, { name: '无限传奇', threshold: 1800 },
] as const;
const safe = (value: number) => Number.isFinite(value) && value > 0 ? value : 0;

type RankStats = Pick<CareerStats, 'highestStageIndex' | 'bestEndlessWave' | 'totalKills' | 'bossKills' | 'claimedAchievements'>;

export function getCommanderRank(stats: RankStats) {
  const score = safe(stats.highestStageIndex) * 80 + safe(stats.bestEndlessWave) * 5 + safe(stats.totalKills) / 20 +
    safe(stats.bossKills) * 30 + stats.claimedAchievements.length * 45;
  let index = 0;
  while (index < ranks.length - 1 && score >= ranks[index + 1].threshold) index++;
  const current = ranks[index];
  const next = ranks[index + 1];
  return {
    rank: current.name,
    index,
    progress: next ? (score - current.threshold) / (next.threshold - current.threshold) : 1,
    score: Math.floor(score),
    nextRank: next?.name ?? null,
    pointsToNextRank: next ? Math.max(0, Math.ceil(next.threshold - score)) : 0,
  };
}

export function careerSummary(stats: CareerStats) {
  const stageIndex = Math.min(STAGE_NAMES.length - 1, Math.floor(safe(stats.highestStageIndex)));
  return {
    stage: STAGE_NAMES[stageIndex].split(' ')[1],
    synergies: activeSynergies(stats.units).map(synergy => synergy.name),
    relicTotal: Object.values(stats.relicLevels).reduce((sum, level) => sum + level, 0),
    achievements: `${stats.claimedAchievements.length}/${ACHIEVEMENT_DEFS.length}`,
  };
}

export function formatBattleReport(stats: Progress, collectionPct = getCollectionMastery(stats).percent): string {
  const { stage, synergies, relicTotal, achievements } = careerSummary(stats);
  const title = getEquippedTitle(stats);
  const { bestTrialDamage } = stats;
  const gemRes = getGemResonance(stats.equippedGems);
  const medals = stats.prestigeMedals > 0 ? `　军功勋章：${stats.prestigeMedals} 枚` : '';
  return [
    `🏅 五雄末日高楼 v8.0 · ${getCommanderRank(stats).rank}战报 · ${getCareerHighlightBadge(stats)}`,
    `指挥官称号：${title.icon} ${title.name}　综合评分：${computeAccountScore(stats).toLocaleString()} 分`,
    `最高防区：${stage}　无尽纪录：${stats.bestEndlessWave} 波`,
    ...(bestTrialDamage > 0 ? [`🎯 极限火力试炼 · ${DPS_TRIAL_DURATION_SEC}秒最高总伤：${bestTrialDamage}　评级：${getTrialRating(bestTrialDamage)}`] : []),
    `累计击杀：${stats.totalKills}　首领击杀：${stats.bossKills}`,
    `最高连杀：${stats.maxComboRecord}　遗物总等级：${relicTotal}`,
    `激活羁绊：${synergies.length} 组${synergies.length ? `（${synergies.join('、')}）` : ''}${gemRes.tier > 0 ? `　💎 ${gemRes.name}` : ''}`,
    `图鉴收藏：${collectionPct}%　综合完成度：${getOverallCompletion(stats).percent}%${medals}`,
    `成就：${achievements}　这座楼还在，你能守到第几波？`,
  ].join('\n');
}

export function getCareerHighlightBadge(stats: Pick<Progress, 'bestEndlessWave' | 'highestStageIndex' | 'bossKills' | 'maxComboRecord'>): string {
  if (stats.bestEndlessWave >= 30) return `👑 无尽第${stats.bestEndlessWave}波主宰`;
  if (stats.bestEndlessWave >= 10) return `🔥 无尽第${stats.bestEndlessWave}波悍将`;
  if (stats.highestStageIndex >= STAGE_NAMES.length - 1) return `⚔️ ${STAGE_NAMES.length}关末日全制霸`;
  if (stats.bossKills >= 20) return `💀 首领猎手 (${stats.bossKills}斩)`;
  if (stats.maxComboRecord >= 50) return `⚡ ${stats.maxComboRecord}连杀狂潮`;
  return '🛡️ 末日防线新锐';
}
