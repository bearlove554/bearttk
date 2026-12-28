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
    counterplay: '蓄力时用连锁闪电、狂熊震撼弹或重击退打断，使其眩晕 1.5 秒，3 秒内受到的伤害增加 35%。',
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
    counterplay: '点击空中陨石，或施放导弹齐射、终极技将其击碎，获得 25 金币和 6 点终极能量。',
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

export const BOSS_ENRAGE_HP_RATIO = 0.5;

export interface BossEnrageProgress {
  hpPercent: number;
  enraged: boolean;
  percentUntilEnrage: number;
}

export function getBossEnrageProgress(hp: number, maxHp: number): BossEnrageProgress {
  if (maxHp <= 0) return { hpPercent: 0, enraged: true, percentUntilEnrage: 0 };
  const ratio = Math.min(1, Math.max(0, hp / maxHp));
  const hpPercent = Math.ceil(ratio * 100);
  const enraged = ratio <= BOSS_ENRAGE_HP_RATIO;
  return {
    hpPercent,
    enraged,
    percentUntilEnrage: enraged ? 0 : Math.max(0, hpPercent - Math.round(BOSS_ENRAGE_HP_RATIO * 100)),
  };
}

export type BossHudPhase = 'idle' | 'charging' | 'surging' | 'weakened' | 'roaring' | 'meteor' | 'shielded' | 'shattered';

export function getBossPhaseCounterCue(chapterIndex: number, phase: BossHudPhase, shieldHp = 0): string | null {
  if (phase === 'weakened' || phase === 'shattered') return '🔥 易伤爆发窗口，全力集火！';
  if (shieldHp > 0 || phase === 'shielded') return '❄️ 集火破盾触发 6% 斩杀！';
  if (phase === 'charging') return '⚡ 闪电/震撼弹打断冲锋！';
  if (phase === 'roaring') return '🔥 挂冰霜/灼烧减半回血！';
  if (phase === 'meteor') return '🎯 点击空中陨石或大招击碎！';
  if (phase === 'surging' && chapterIndex === 0) return '🛡️ 注意稳住防线击退！';
  return null;
}
