export const CHALLENGE_MEDALS = [
  { id: 'flawless-boss', icon: '🛡️', name: '零伤斩首', description: '城墙满血时击败任意章节首领',
    counter: 'flawlessBossClears', target: 1, gems: 15 },
  { id: 'meteor-ace', icon: '☄️', name: '陨石拦截王', description: '累计在空中击碎 3 颗熔岩陨石',
    counter: 'meteorsIntercepted', target: 3, gems: 15 },
  { id: 'breaker-pro', icon: '⚡', name: '破招大师', description: '累计触发 3 次首领破招打断或破盾虚弱',
    counter: 'bossBreaks', target: 3, gems: 15 },
  { id: 'speed-demon', icon: '🚀', name: '极速清剿', description: '在 ×3 倍速下通关任意常规关卡',
    counter: 'speed3Clears', target: 1, gems: 10 },
] as const;

export type MedalId = typeof CHALLENGE_MEDALS[number]['id'];
export const MEDAL_CRIT_PERCENT = 4;
export const medalCritPercent = (claimed: readonly MedalId[]) =>
  CHALLENGE_MEDALS.reduce((total, medal) => total + (claimed.includes(medal.id) ? MEDAL_CRIT_PERCENT : 0), 0);

export type MedalDef = typeof CHALLENGE_MEDALS[number];

export function sortMedalsByPriority(
  state: Record<MedalDef['counter'], number> & { claimedMedals: readonly MedalId[] },
): MedalDef[] {
  const rank = (medal: MedalDef) => {
    const claimed = state.claimedMedals.includes(medal.id);
    const ready = !claimed && state[medal.counter] >= medal.target;
    return ready ? 0 : claimed ? 2 : 1;
  };
  return [...CHALLENGE_MEDALS].sort((a, b) => {
    const r = rank(a) - rank(b);
    if (r !== 0) return r;
    if (rank(a) === 1) {
      return state[b.counter] / b.target - state[a.counter] / a.target;
    }
    return 0;
  });
}

export interface ChallengeMedalsSummary {
  claimedCount: number;
  totalCount: number;
  currentCritPct: number;
  maxCritPct: number;
  remainingGems: number;
  allClaimed: boolean;
}

export function getChallengeMedalsSummary(claimed: readonly MedalId[]): ChallengeMedalsSummary {
  let claimedCount = 0;
  let remainingGems = 0;
  for (const medal of CHALLENGE_MEDALS) {
    if (claimed.includes(medal.id)) claimedCount += 1;
    else remainingGems += medal.gems;
  }
  return {
    claimedCount,
    totalCount: CHALLENGE_MEDALS.length,
    currentCritPct: claimedCount * MEDAL_CRIT_PERCENT,
    maxCritPct: CHALLENGE_MEDALS.length * MEDAL_CRIT_PERCENT,
    remainingGems,
    allClaimed: claimedCount >= CHALLENGE_MEDALS.length,
  };
}
