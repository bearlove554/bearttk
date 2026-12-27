import type { BossId } from './relics';

interface BossAbility {
  id: BossId;
  name: string;
  icon: string;
  description: string;
  counterplay: string;
  cooldownMs: number;
}

export const BOSS_ABILITIES = [
  {
    id: 'ch1', name: '钢铁冲锋', icon: '⚠️', cooldownMs: 9000,
    description: '每 9 秒蓄力 1.6 秒，随后加速冲向防线。',
    counterplay: '蓄力时用高压天雷阵、言熊冲击波或重击退打断，使其眩晕 1.5 秒，3 秒内受到的伤害增加 35%。',
    chargeMs: 1600, surgeMs: 900, speedMultiplier: 3, heavyKnockback: 60,
    stunMs: 1500, vulnerableMs: 3000, damageMultiplier: 1.35,
  },
  {
    id: 'ch2', name: '潮汐召唤', icon: '🌊', cooldownMs: 10000,
    description: '每 10 秒召唤 2 名疾行尸，回复 3.5% 最大生命，每战累计最多回复 14%。',
    counterplay: '在潮汐呼啸前施加冰霜或灼烧，令本次回复减半。',
    healPercent: 3.5, maxHealPercent: 14,
  },
  {
    id: 'ch3', name: '熔岩陨石', icon: '🔥', cooldownMs: 8500,
    description: '每 8.5 秒抛出陨石，2.8 秒后命中高楼，扣除 2 点防线耐久。',
    counterplay: '点击空中陨石，或施放精准高爆弹、终极技将其击碎，获得 25 金币和 6 点终极能量。',
    flightMs: 2800, breachDamage: 2, gold: 25, energy: 6,
  },
  {
    id: 'ch4', name: '寒霜护盾', icon: '❄️', cooldownMs: 11000,
    description: '每 11 秒获得相当于最大生命 14% 的护盾，护盾存在时生命受到的伤害降低 35%。',
    counterplay: '集中火力击碎护盾，额外造成最大生命 6% 的破盾伤害。',
    shieldPercent: 14, reduction: 0.35, shatterPercent: 6,
  },
] as const satisfies readonly (BossAbility & Record<string, unknown>)[];

export function getBossAbility(chapterIndex: number) {
  return BOSS_ABILITIES[chapterIndex] ?? BOSS_ABILITIES[0];
}

export function computeBossShieldHp(maxHp: number) {
  return Math.round(Math.max(0, maxHp) * BOSS_ABILITIES[3].shieldPercent / 100);
}

export function computeBossHealAmount(maxHp: number, hasStatusDebuff: boolean) {
  return Math.round(Math.max(0, maxHp) * BOSS_ABILITIES[1].healPercent / (hasStatusDebuff ? 200 : 100));
}

export function resolveBossShieldHit(maxHp: number, shieldHp: number, damage: number) {
  const { reduction, shatterPercent } = BOSS_ABILITIES[3];
  const shieldHit = Math.min(shieldHp, damage);
  const shattered = shieldHp > 0 && shieldHit === shieldHp;
  return {
    shieldHp: shieldHp - shieldHit,
    damage: Math.round(damage - shieldHit * reduction) + (shattered ? Math.round(maxHp * shatterPercent / 100) : 0),
  };
}
