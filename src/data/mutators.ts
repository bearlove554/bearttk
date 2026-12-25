const baseModifiers = {
  damageMultiplier: 1,
  critDamageBonus: 0,
  critChanceBonus: 0,
  gridDamageMultiplier: 1,
  slowMultiplier: 1,
  dropIntervalMultiplier: 1,
  waveCountBonus: 0,
  enemyHpMultiplier: 1,
  enemySpeedMultiplier: 1,
  bossHpMultiplier: 1,
  bossSpeedMultiplier: 1,
  goldMultiplier: 1,
  cooldownMultiplier: 1,
  comboBonusMs: 0,
};

export type DailyMutator = {
  id: string;
  icon: string;
  name: string;
  description: string;
  modifiers: typeof baseModifiers;
};

export const DAILY_MUTATORS: DailyMutator[] = [
  {
    id: 'blood-moon', icon: '🩸', name: '血月狂潮',
    description: '丧尸移速 +15%，全队暴击伤害 +35%，金币 +25%',
    modifiers: { ...baseModifiers, enemySpeedMultiplier: 1.15, critDamageBonus: 0.35, goldMultiplier: 1.25 },
  },
  {
    id: 'overclock-grid', icon: '⚡', name: '过载电网',
    description: '技能冷却 -18%，高压电网伤害 +40%，首领血量 +15%',
    modifiers: { ...baseModifiers, cooldownMultiplier: 0.82, gridDamageMultiplier: 1.4, bossHpMultiplier: 1.15 },
  },
  {
    id: 'cryo-storm', icon: '❄️', name: '极寒风暴',
    description: '全队暴击率 +8%，减速效果增强，每波敌数 +15%',
    modifiers: { ...baseModifiers, critChanceBonus: 0.08, slowMultiplier: 1.25, waveCountBonus: 0.15 },
  },
  {
    id: 'gold-rush', icon: '💰', name: '黄金劫掠',
    description: '空投间隔 -25%，金币 +35%，丧尸血量 +12%',
    modifiers: { ...baseModifiers, dropIntervalMultiplier: 0.75, goldMultiplier: 1.35, enemyHpMultiplier: 1.12 },
  },
  {
    id: 'forge-fury', icon: '🔥', name: '焚城烈焰',
    description: '全队攻击 +22%，连杀狂热持续 +1.5s，首领移速 +12%',
    modifiers: { ...baseModifiers, damageMultiplier: 1.22, comboBonusMs: 1500, bossSpeedMultiplier: 1.12 },
  },
];

export function getDailyMutator(dateStr: string): DailyMutator {
  const day = Math.floor(Date.parse(dateStr) / 86_400_000);
  const count = DAILY_MUTATORS.length;
  return DAILY_MUTATORS[((day % count) + count) % count] ?? DAILY_MUTATORS[0];
}
