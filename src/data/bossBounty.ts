import { BOSS_DEFS, type BossId } from './relics';
import { localDateKey } from './eventsAndAchievements';

export interface DailyBossBounty {
  date: string;
  bossId: BossId;
  bossName: string;
  chapterIndex: number;
  stageIndex: number;
  stageLabel: string;
  codename: string;
  tip: string;
  rewardGems: number;
  rewardShards: number;
  rewardGemTier: 2;
}

const BOUNTY_META: Record<BossId, { stageIndex: number; stageLabel: string; codename: string; tip: string }> = {
  ch1: {
    stageIndex: 3, stageLabel: '老城 1-4', codename: '钢铁冲锋通缉令',
    tip: '首领冲锋蓄力时用闪电或导弹打断可触发易伤！',
  },
  ch2: {
    stageIndex: 7, stageLabel: '港口 2-4', codename: '潮汐领主通缉令',
    tip: '优先清理召唤物并切换狂攻阵型压低首领回血！',
  },
  ch3: {
    stageIndex: 11, stageLabel: '炼油厂 3-4', codename: '熔岩巨兽通缉令',
    tip: '及时点击拦截熔岩陨石，避免防线被瞬间爆破！',
  },
  ch4: {
    stageIndex: 15, stageLabel: '冰封水坝 4-4', codename: '极寒暴君通缉令',
    tip: '高频攻速与破盾火力可快速击碎寒霜护盾！',
  },
};

export const BOSS_BOUNTY_REWARD = {
  gems: 12,
  shards: 2,
  gemTier: 2 as const,
};

function dateHash(date: string): number {
  let h = 2166136261;
  for (let i = 0; i < date.length; i++) {
    h ^= date.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getDailyBossBounty(date = localDateKey()): DailyBossBounty {
  const chapterIndex = dateHash(date) % BOSS_DEFS.length;
  const boss = BOSS_DEFS[chapterIndex];
  const meta = BOUNTY_META[boss.id];
  return {
    date,
    bossId: boss.id,
    bossName: boss.name,
    chapterIndex,
    stageIndex: meta.stageIndex,
    stageLabel: meta.stageLabel,
    codename: meta.codename,
    tip: meta.tip,
    rewardGems: BOSS_BOUNTY_REWARD.gems,
    rewardShards: BOSS_BOUNTY_REWARD.shards,
    rewardGemTier: BOSS_BOUNTY_REWARD.gemTier,
  };
}

export function freshBossBounty() {
  return {
    bossBountyDate: '',
    bossBountyKills: 0,
    bossBountyClaimed: false,
  };
}

export function canClaimBossBounty(state: { bossBountyDate: string; bossBountyKills: number; bossBountyClaimed: boolean }, today = localDateKey()): boolean {
  return state.bossBountyDate === today && state.bossBountyKills >= 1 && !state.bossBountyClaimed;
}

export type DailyBossBountyState = 'claimed' | 'ready' | 'locked' | 'hunt';

export interface DailyBossBountyStatus {
  status: DailyBossBountyState;
  target: DailyBossBounty;
  kills: number;
  stagesUntilUnlock: number;
}

export function getDailyBossBountyStatus(
  state: { bossBountyDate: string; bossBountyKills: number; bossBountyClaimed: boolean; highestStageIndex: number },
  today = localDateKey(),
): DailyBossBountyStatus {
  const target = getDailyBossBounty(today);
  const kills = state.bossBountyDate === today ? state.bossBountyKills : 0;
  const claimed = state.bossBountyDate === today && state.bossBountyClaimed;
  const stagesUntilUnlock = Math.max(0, target.stageIndex - state.highestStageIndex);
  if (claimed) return { status: 'claimed', target, kills, stagesUntilUnlock: 0 };
  if (kills >= 1) return { status: 'ready', target, kills, stagesUntilUnlock: 0 };
  if (stagesUntilUnlock > 0) return { status: 'locked', target, kills, stagesUntilUnlock };
  return { status: 'hunt', target, kills, stagesUntilUnlock: 0 };
}

export function formatBossBountySummary(bountyStatus: DailyBossBountyStatus): string {
  const { status, target, stagesUntilUnlock } = bountyStatus;
  const reward = `${target.rewardGems}💎 + ${target.rewardShards}◆ + T${target.rewardGemTier}宝石`;
  if (status === 'claimed') return `今日通缉「${target.bossName}」已完成领奖 ✓`;
  if (status === 'ready') return `🎁 已斩杀「${target.bossName}」，可立即领取 ${reward}！`;
  if (status === 'locked') return `🔒 还差 ${stagesUntilUnlock} 关解锁 ${target.stageLabel}（奖 ${reward}）`;
  return `⚔️ 前往 ${target.stageLabel} 斩杀「${target.bossName}」赢取 ${reward}`;
}
