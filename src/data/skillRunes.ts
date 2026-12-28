import { skillUpgradeCost, type BuffId, type SkillId } from './towerData';

type RuneId = SkillId | BuffId;

const base = {
  missile: { shots: 1, radius: 105, heavyMultiplier: 1, burnMs: 0, burnRatio: 0 },
  lightning: { targets: 8, slowMs: 0, bossHits: 1, energy: 0 },
  barrage: { pierceShield: false, critBonus: 0, waves: 10, knockback: 50 },
  yanxiong: { durationBonus: 0, push: 0, attack: 1 },
  laosi: { durationBonus: 0, critBonus: 0, rate: 1 },
  laopeng: { durationBonus: 0, freezeMs: 0, vulnerability: 1 },
};

type SkillRune = {
  [Id in RuneId]: {
    skillId: Id; level: 3 | 6; name: string; description: string; effects: Partial<typeof base[Id]>;
  }
}[RuneId];

export const SKILL_RUNES: readonly SkillRune[] = [
  { skillId: 'missile', level: 3, name: '集束分裂', description: '导弹 +2 发，爆炸半径 +25%', effects: { shots: base.missile.shots + 2, radius: base.missile.radius * 1.25 } },
  { skillId: 'missile', level: 6, name: '核爆破盾', description: '对首领与护盾伤害 +40%，附带 3 秒高额灼烧', effects: { heavyMultiplier: 1.4, burnMs: 3000, burnRatio: 0.6 } },
  { skillId: 'lightning', level: 3, name: '超导链式', description: '连锁目标 +3，命中感电减速 1 秒', effects: { targets: base.lightning.targets + 3, slowMs: 1000 } },
  { skillId: 'lightning', level: 6, name: '雷暴充能', description: '对首领双倍落雷，每次释放合击能量 +6%', effects: { bossHits: 2, energy: 6 } },
  { skillId: 'barrage', level: 3, name: '穿甲齐射', description: '无视盾牌丧尸减伤，技能暴击率 +25%', effects: { pierceShield: true, critBonus: 0.25 } },
  { skillId: 'barrage', level: 6, name: '轨道天罚', description: '压制延长至 15 波，附加强力击退', effects: { waves: 15, knockback: 150 } },
  { skillId: 'yanxiong', level: 3, name: '震荡余波', description: '持续 +2 秒，开启瞬间全线击退', effects: { durationBonus: 2, push: 100 } },
  { skillId: 'yanxiong', level: 6, name: '狂熊战吼', description: '增益期间全队攻击力 +20%', effects: { attack: 1.2 } },
  { skillId: 'laosi', level: 3, name: '超频弹链', description: '持续 +2 秒，全队暴击率 +12%', effects: { durationBonus: 2, critBonus: 0.12 } },
  { skillId: 'laosi', level: 6, name: '无限弹匣', description: '增益期间全队射速额外 +20%', effects: { rate: 1.2 } },
  { skillId: 'laopeng', level: 3, name: '深度霜冻', description: '持续 +2 秒，开启瞬间冻结全屏非首领 1.2 秒', effects: { durationBonus: 2, freezeMs: 1200 } },
  { skillId: 'laopeng', level: 6, name: '极寒易伤', description: '增益期间敌人受到伤害 +20%', effects: { vulnerability: 1.2 } },
];

export function getUnlockedSkillRunes(skillId: RuneId, level: number) {
  return SKILL_RUNES.filter(rune => rune.skillId === skillId && level >= rune.level);
}

export function runeEffects<Id extends RuneId>(skillId: Id, level: number): typeof base[Id] {
  const result = { ...base[skillId] };
  for (const rune of getUnlockedSkillRunes(skillId, level)) Object.assign(result, rune.effects);
  return result;
}

export function getSkillRuneModifiers(skillLevels: Record<SkillId, number>, heroSkillLevels: Record<BuffId, number>) {
  return {
    missile: runeEffects('missile', skillLevels.missile),
    lightning: runeEffects('lightning', skillLevels.lightning),
    barrage: runeEffects('barrage', skillLevels.barrage),
    yanxiong: runeEffects('yanxiong', heroSkillLevels.yanxiong),
    laosi: runeEffects('laosi', heroSkillLevels.laosi),
    laopeng: runeEffects('laopeng', heroSkillLevels.laopeng),
  };
}

export type BuffRuneEffects = Partial<{
  attack: number; rate: number; critBonus: number; vulnerability: number;
}>;

export interface NextSkillRuneGoal {
  rune: SkillRune;
  levelsRemaining: number;
  gemsNeeded: number;
}

export function getNextSkillRune(skillId: RuneId, level: number): NextSkillRuneGoal | null {
  const cur = Math.max(1, Math.floor(level) || 1);
  const next = SKILL_RUNES.find(r => r.skillId === skillId && cur < r.level);
  if (!next) return null;
  let gemsNeeded = 0;
  for (let lv = cur; lv < next.level; lv++) {
    gemsNeeded += skillUpgradeCost(lv);
  }
  return {
    rune: next,
    levelsRemaining: next.level - cur,
    gemsNeeded,
  };
}

export interface SkillRunesOverview {
  unlockedCount: number;
  totalRunes: number;
  percent: number;
}

export function getSkillRunesOverview(
  skillLevels: Record<SkillId, number>,
  heroSkillLevels: Record<BuffId, number>,
): SkillRunesOverview {
  const levels: Record<RuneId, number> = { ...skillLevels, ...heroSkillLevels };
  let unlockedCount = 0;
  for (const rune of SKILL_RUNES) {
    if ((levels[rune.skillId] ?? 1) >= rune.level) unlockedCount += 1;
  }
  const totalRunes = SKILL_RUNES.length;
  return {
    unlockedCount,
    totalRunes,
    percent: totalRunes > 0 ? Math.round((unlockedCount / totalRunes) * 100) : 0,
  };
}
