import { MAX_RELIC_LEVEL, RELIC_COST, RELIC_DEFS } from './relics';
import {
  MAX_TALENT_LEVEL, TALENT_DEFS, UNIT_DEFS, talentUpgradeCost, wallUpgradeCost, type HeroId,
} from './towerData';
import type { Progress } from '../engine/save';

const HERO_NAMES: Record<HeroId, string> = {
  laosi: '老司', yanxiong: '言熊', laopeng: '老彭', wangmengxin: '王萌新', xiaoshuo: '小硕',
};

export function calculateMvp(unitDamageLog: Readonly<Record<string, number>>) {
  let total = 0;
  let best: { unitId: string; heroId: HeroId; damage: number } | null = null;
  for (const { id, heroId } of UNIT_DEFS) {
    const damage = unitDamageLog[id];
    if (!Number.isFinite(damage) || damage <= 0) continue;
    total += damage;
    if (!best || damage > best.damage) best = { unitId: id, heroId, damage };
  }
  if (!best) return null;
  return { ...best, name: HERO_NAMES[best.heroId], share: Math.round(best.damage / total * 100) };
}

export function rankDamageSources<T extends { id: string }>(
  sources: readonly T[],
  damageLog: Readonly<Record<string, number>>,
): T[] {
  return [...sources].sort((a, b) => (damageLog[b.id] ?? 0) - (damageLog[a.id] ?? 0));
}

type DefeatContext = Pick<Progress,
  'wallLevel' | 'gold' | 'gems' | 'units' | 'relicShards' | 'relicLevels' | 'talentLevels'>;

export function getDefeatAdvice(state: DefeatContext): string {
  const wallCost = wallUpgradeCost(state.wallLevel);
  if (state.wallLevel <= 2 && state.gold >= wallCost) {
    return `花 ${wallCost} 金币升级城墙，拉长尸群接近防线的距离。`;
  }
  const recruit = UNIT_DEFS.find(unit => !state.units[unit.id].unlocked && state.gold >= unit.unlockCost);
  if (recruit) return `花 ${recruit.unlockCost} 金币解锁「${recruit.name}」，补上${recruit.roleTag}火力。`;

  const relic = RELIC_DEFS.find(def => state.relicLevels[def.id] < MAX_RELIC_LEVEL);
  if (relic && state.relicShards >= RELIC_COST.shards) {
    return `用 ${RELIC_COST.shards} 枚遗物碎片升级「${relic.name}」，保留晶钻给天赋。`;
  }
  if (relic && state.gems >= RELIC_COST.gems) {
    return `用 ${RELIC_COST.gems} 颗晶钻升级遗物「${relic.name}」：${relic.summary(state.relicLevels[relic.id] + 1)}。`;
  }
  for (const talent of TALENT_DEFS) {
    const level = state.talentLevels[talent.id];
    const cost = talentUpgradeCost(talent, level);
    if (level < MAX_TALENT_LEVEL && state[talent.currency] >= cost) {
      const currency = talent.currency === 'gold' ? '金币' : '晶钻';
      return `花 ${cost} ${currency}升级天赋「${talent.name}」，提升${talent.effect}。`;
    }
  }
  if (state.wallLevel <= 2) return `再攒 ${wallCost - state.gold} 金币就能升级城墙，给小队争取射击时间。`;
  return '等尸群聚拢再释放导弹，首领出现时开启老司的「火力全开」。';
}

export function getDefeatHighlight(input: {
  runKills: number;
  runBossKills: number;
  endlessWave: number;
  mvp: { name: string; share: number } | null;
}): string {
  if (input.endlessWave >= 20) return `🔥 苦战无尽第 ${input.endlessWave} 波，重创末日尸潮！`;
  if (input.runBossKills >= 2) return `💀 单局连斩 ${input.runBossKills} 头首领，战意惊人！`;
  if (input.mvp && input.mvp.share >= 60) return `👑 ${input.mvp.name} 独揽 ${input.mvp.share}% 伤害，孤胆扛起防线！`;
  if (input.runKills >= 100) return `⚔️ 本局顶住狂潮斩杀 ${input.runKills} 只丧尸，突破就在眼前！`;
  return '🛡️ 稳住阵脚，一键强化战备后再战必胜！';
}
