import { countCombinableGems, planAutoSocketGems } from './gems';
import { UNIT_DEFS } from './towerData';
import { weaponPowerDelta } from './weapons';
import type { Progress } from '@/engine/save';

export type AdvisorActionId =
  | 'unlock-units'
  | 'claim-activity'
  | 'combine-gems'
  | 'socket-gems'
  | 'equip-weapons'
  | 'upgrade-relic'
  | 'upgrade-facility'
  | 'upgrade-talent';

export interface BuildAdviceTip {
  id: AdvisorActionId;
  icon: string;
  title: string;
  detail: string;
  actionLabel: string;
}

export interface AdvisorInput {
  state: Progress;
  claimableActivities: number;
  hasCheapestFacility: boolean;
  hasCheapestTalent: boolean;
  hasCheapestRelic?: boolean;
  hasUnlockableUnits?: boolean;
}

export function evaluateBuildTips(input: AdvisorInput): BuildAdviceTip[] {
  const { state, claimableActivities, hasCheapestFacility, hasCheapestTalent } = input;
  const tips: BuildAdviceTip[] = [];

  if (input.hasUnlockableUnits) {
    const unlockableUnits = UNIT_DEFS.filter(def => !state.units[def.id]?.unlocked && state.gold >= def.baseCost).length;
    if (unlockableUnits > 0) {
      tips.push({
        id: 'unlock-units',
        icon: '🦸',
        title: `可立即解锁 ${unlockableUnits} 位五雄干员`,
        detail: '解锁全队激活羁绊并大幅拉升总秒伤',
        actionLabel: '一键集结',
      });
    }
  }

  if (claimableActivities > 0) {
    tips.push({
      id: 'claim-activity',
      icon: '🎁',
      title: `有 ${claimableActivities} 项活动/悬赏奖励待领`,
      detail: '立即收菜拿钻石、碎片与元素宝石',
      actionLabel: '一键全领',
    });
  }

  const combinable = countCombinableGems(state.gemInventory);
  if (combinable > 0) {
    tips.push({
      id: 'combine-gems',
      icon: '✨',
      title: `元素宝石可三合一晋升 ${combinable} 次`,
      detail: '合成高阶宝石冲击璀璨星环共振',
      actionLabel: '一键合成',
    });
  }

  const gemPlan = planAutoSocketGems(state.gemInventory, state.equippedGems, 'dps');
  if (gemPlan.changed > 0) {
    tips.push({
      id: 'socket-gems',
      icon: '💎',
      title: `可优化 ${gemPlan.changed} 个干员宝石插槽`,
      detail: '自动为五雄镶嵌最高阶输出宝石',
      actionLabel: '火力镶嵌',
    });
  }

  const hasWeaponUpgrade = UNIT_DEFS.some(({ heroId }) => {
    const current = state.equippedWeapons[heroId];
    return state.weaponInventory.some(item => item.heroId === heroId && weaponPowerDelta(item, current).isUpgrade);
  });
  if (hasWeaponUpgrade) {
    tips.push({
      id: 'equip-weapons',
      icon: '⚔️',
      title: '背包里有更高评分的专属武器',
      detail: '一键换上当前最强武装提升战力',
      actionLabel: '最强换装',
    });
  }

  if (input.hasCheapestRelic) {
    tips.push({
      id: 'upgrade-relic',
      icon: '🏺',
      title: '遗物碎片足够锻造传奇遗物',
      detail: '优先补齐最低级遗物激活更多套装共鸣',
      actionLabel: '碎片锻造',
    });
  }

  if (hasCheapestFacility) {
    tips.push({
      id: 'upgrade-facility',
      icon: '🏗️',
      title: '金币足够改装城防设施',
      detail: '电网/哨戒炮/维修无人机全面补强防线',
      actionLabel: '一键改装',
    });
  }

  if (hasCheapestTalent) {
    tips.push({
      id: 'upgrade-talent',
      icon: '⭐',
      title: '可强化永久全局天赋',
      detail: '暴击/射速/击退/搜刮永久生效全队',
      actionLabel: '强化天赋',
    });
  }

  return tips.slice(0, 3);
}

export interface BuildReadinessSummary {
  ready: boolean;
  count: number;
  headline: string;
}

export function getBuildReadinessSummary(tips: readonly BuildAdviceTip[]): BuildReadinessSummary {
  if (tips.length === 0) {
    return {
      ready: true,
      count: 0,
      headline: '✨ 当前战备已拉满，暂无遗漏提升项',
    };
  }
  return {
    ready: false,
    count: tips.length,
    headline: `💡 战术变强建议 (${tips.length}项 · 优先${tips[0].actionLabel})`,
  };
}
