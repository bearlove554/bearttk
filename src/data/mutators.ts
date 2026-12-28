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

const MUTATOR_TIPS: Record<string, string> = {
  'blood-moon': '推荐铁壁阵型与言熊击退稳住快跑尸潮，吃满 +35% 暴伤与刷金红利',
  'overclock-grid': '优先升级高压电网与主动技能，配合高频一键齐射压制高血首领',
  'cryo-storm': '搭配老彭极光碎冰与溅射芯片，清剿密集尸群并放大暴击率加成',
  'gold-rush': '切刷金宝石方案与赏金猎手专精，高频捡空投滚雪球冲波次',
  'forge-fury': '首领移速加快，留好冰冻大招与五雄合击破招，借 +22% 攻击速战速决',
};

export function getMutatorCounterTip(mutator: Pick<DailyMutator, 'id'>): string {
  return MUTATOR_TIPS[mutator.id] ?? '灵活切换阵型与索敌策略，合理搭配局内芯片应对异变';
}

const MUTATOR_FOCUS_TAGS: Record<string, string> = {
  'blood-moon': '🩸 高危高爆日',
  'overclock-grid': '⚡ 技能速刷日',
  'cryo-storm': '❄️ 暴击清群日',
  'gold-rush': '💰 刷金红利日',
  'forge-fury': '🔥 爆发冲波日',
};

export function getMutatorFocusTag(mutator: Pick<DailyMutator, 'id'>): string {
  return MUTATOR_FOCUS_TAGS[mutator.id] ?? '✨ 异变挑战日';
}
