export const FORMATION_DEFS = [
  {
    id: 'balanced',
    name: '均衡阵型',
    shortName: '均衡',
    icon: '⚖️',
    description: '攻防平衡，全队属性标准发挥',
    damageMult: 1,
    rateMult: 1,
    knockbackMult: 1,
    critChanceBonus: 0,
  },
  {
    id: 'assault',
    name: '狂攻阵型',
    shortName: '狂攻',
    icon: '🔥',
    description: '伤害 +15% · 暴击率 +4% · 击退 -15%',
    damageMult: 1.15,
    rateMult: 1,
    knockbackMult: 0.85,
    critChanceBonus: 0.04,
  },
  {
    id: 'bastion',
    name: '铁壁阵型',
    shortName: '铁壁',
    icon: '🛡️',
    description: '击退 +25% · 射速 +8% · 伤害 -10%',
    damageMult: 0.9,
    rateMult: 1.08,
    knockbackMult: 1.25,
    critChanceBonus: 0,
  },
] as const;

export type FormationId = typeof FORMATION_DEFS[number]['id'];

export function isFormationId(value: unknown): value is FormationId {
  return typeof value === 'string' && FORMATION_DEFS.some(def => def.id === value);
}

export function getFormationDef(id?: FormationId) {
  return FORMATION_DEFS.find(def => def.id === id) ?? FORMATION_DEFS[0];
}

export function nextFormationId(current: FormationId): FormationId {
  const index = FORMATION_DEFS.findIndex(def => def.id === current);
  return FORMATION_DEFS[(index + 1) % FORMATION_DEFS.length].id;
}
