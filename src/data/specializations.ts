import type { SynergyUnits } from '@/data/synergies';
import type { HeroId, UnitId } from '@/data/towerData';

export const SPEC_UNLOCK_LEVEL = 15;
export const AEGIS_KILLS = 40;
export type HeroSpecs = Partial<Record<UnitId, string>>;

type Branch = { id: string; icon: string; name: string; description: string };

export const SPECIALIZATIONS = {
  laosi: [
    { id: 'pierce', icon: '🎯', name: '穿甲连发', description: '子弹穿透 +1，暴击率 +8%' },
    { id: 'barrage', icon: '🔥', name: '压制弹幕', description: '射速 +22%，击杀合击蓄能 +1' },
  ],
  yanxiong: [
    { id: 'quake', icon: '💥', name: '裂地重霰', description: '击退力 +30%，每枪附加冲击溅射' },
    { id: 'dragonbreath', icon: '🔥', name: '龙息烈焰', description: '高额灼烧，对首领与精英伤害 +20%' },
  ],
  laopeng: [
    { id: 'absolute-zero', icon: '❄️', name: '绝对零度', description: '减速 +15%，12% 概率冻结非首领 1 秒' },
    { id: 'aurora-shatter', icon: '⚡', name: '极光碎冰', description: '对减速或冻结目标暴伤 +45%，冰爆范围 +25%' },
  ],
  wangmengxin: [
    { id: 'executioner', icon: '☠️', name: '斩首狙击', description: '斩杀阈值 +6%，对首领伤害 +28%' },
    { id: 'bounty-hunter', icon: '💎', name: '赏金猎手', description: '暴击击杀金币 +25%，全队主动冷却 −10%' },
  ],
  xiaoshuo: [
    { id: 'inferno', icon: '🌋', name: '熔岩炼狱', description: '灼烧伤害 +40%，范围 +20%' },
    { id: 'flame-aegis', icon: '🛡️', name: '烈焰护盾', description: `全队攻击 +10%，每击杀 ${AEGIS_KILLS} 只修复 1 点防线` },
  ],
} as const satisfies Record<HeroId, readonly [Branch, Branch]>;

export function validSpec(hero: HeroId, id: unknown): id is string {
  return SPECIALIZATIONS[hero].some(branch => branch.id === id);
}

export function activeSpec(units: SynergyUnits | undefined, specs: HeroSpecs | undefined, id: UnitId) {
  const unit = units?.[id];
  return unit?.unlocked && unit.level >= SPEC_UNLOCK_LEVEL ? specs?.[id] : undefined;
}

const ALL_UNIT_IDS: readonly UnitId[] = ['rifleman', 'shotgunner', 'frostmage', 'rocket', 'sniper'];

export interface SpecCompletionSummary {
  eligibleCount: number;
  assignedCount: number;
  pendingCount: number;
}

export function getSpecCompletionSummary(
  units: SynergyUnits | undefined,
  specs: HeroSpecs | undefined,
): SpecCompletionSummary {
  let eligibleCount = 0;
  let assignedCount = 0;
  for (const id of ALL_UNIT_IDS) {
    const unit = units?.[id];
    if (unit?.unlocked && unit.level >= SPEC_UNLOCK_LEVEL) {
      eligibleCount += 1;
      if (specs?.[id]) assignedCount += 1;
    }
  }
  return {
    eligibleCount,
    assignedCount,
    pendingCount: Math.max(0, eligibleCount - assignedCount),
  };
}

const SPEC_ROLE_TAGS: Record<string, string> = {
  pierce: '🎯 穿透暴击',
  barrage: '⚡ 充能清群',
  quake: '🛡️ 强力击退',
  dragonbreath: '🔥 破甲灼烧',
  'absolute-zero': '❄️ 硬控冰封',
  'aurora-shatter': '💥 碎冰爆发',
  executioner: '☠️ 首领斩杀',
  'bounty-hunter': '💰 刷金减CD',
  inferno: '🌋 范围灼烧',
  'flame-aegis': '💚 续航增伤',
};

export function getSpecRoleTag(specId: string): string {
  return SPEC_ROLE_TAGS[specId] ?? '✨ 觉醒专精';
}
