export type ChipRarity = 'common' | 'rare' | 'epic';

const baseBonuses = {
  rate: 0, attack: 0, critDamage: 0, critChance: 0, gold: 0, slow: 0,
  cooldown: 0, bossDamage: 0, dropInterval: 0, frenzySeconds: 0, wallHp: 0,
};

export type ChipBonuses = typeof baseBonuses;

export interface TacticalChip {
  id: string;
  icon: string;
  name: string;
  description: string;
  rarity: ChipRarity;
  effects: Partial<ChipBonuses>;
  repair?: number;
  gems?: number;
}

export const TACTICAL_CHIPS = [
  { id: 'magazine', icon: '⚡', name: '高压弹夹', description: '全队射速 +16%', rarity: 'epic', effects: { rate: 0.16 } },
  { id: 'headshot', icon: '💥', name: '破甲爆头', description: '暴击伤害 +40%', rarity: 'rare', effects: { critDamage: 0.4 } },
  { id: 'incendiary', icon: '🔥', name: '燃烧弹头', description: '全队攻击 +15%', rarity: 'epic', effects: { attack: 0.15 } },
  { id: 'loot', icon: '💰', name: '战地掠夺', description: '金币掉落 +22%', rarity: 'rare', effects: { gold: 0.22 } },
  { id: 'weld', icon: '🛡️', name: '紧急焊接', description: '立即修复 5 点城墙并提升本局城墙上限 +2', rarity: 'rare', effects: { wallHp: 2 }, repair: 5 },
  { id: 'nitrogen', icon: '❄️', name: '液氮寒流', description: '全队命中额外减速 +12%', rarity: 'rare', effects: { slow: 0.12 } },
  { id: 'precision', icon: '🎯', name: '精准校准', description: '全队暴击率 +5%', rarity: 'common', effects: { critChance: 0.05 } },
  { id: 'reload', icon: '🚀', name: '快速装填', description: '主动技能冷却 -10%', rarity: 'rare', effects: { cooldown: 0.1 } },
  { id: 'slayer', icon: '👑', name: '首领杀手', description: '对首领与精英伤害 +25%', rarity: 'epic', effects: { bossDamage: 0.25 } },
  { id: 'frenzy', icon: '🔥', name: '狂热延续', description: '连杀狂热持续时间 +1.2s', rarity: 'common', effects: { frenzySeconds: 1.2 } },
  { id: 'airdrop', icon: '📦', name: '空投加急', description: '战术空投刷新间隔 -18%', rarity: 'common', effects: { dropInterval: 0.18 } },
  { id: 'diamond', icon: '💎', name: '晶钻探测', description: '立刻获得 +4 💎', rarity: 'common', effects: {}, gems: 4 },
] as const satisfies readonly TacticalChip[];

export type ChipId = typeof TACTICAL_CHIPS[number]['id'];

const chips = new Map<string, TacticalChip>(TACTICAL_CHIPS.map(chip => [chip.id, chip]));
export const isChipId = (id: unknown): id is ChipId => typeof id === 'string' && chips.has(id);
export const chipById = (id: ChipId) => chips.get(id)!;

const caps: Partial<ChipBonuses> = { cooldown: 0.6, dropInterval: 0.72, slow: 0.6 };

export function rollChipOptions(random = Math.random, activeChips: readonly ChipId[] = []): ChipId[] {
  const totals = chipBonuses(activeChips);
  const capped = (Object.keys(caps) as (keyof ChipBonuses)[]).filter(key => totals[key] >= caps[key]!);
  const pool = TACTICAL_CHIPS.map(chip => chip.id).filter(id => !capped.some(key => chipById(id).effects[key]));
  return Array.from({ length: 3 }, () => pool.splice(Math.floor(random() * pool.length), 1)[0]);
}

const priority: ChipId[] = [
  'magazine', 'incendiary', 'slayer', 'reload', 'weld', 'nitrogen',
  'loot', 'headshot', 'precision', 'airdrop', 'frenzy', 'diamond',
];

export function pickBestChip(options: readonly ChipId[]): ChipId {
  return options.reduce((best, id) => priority.indexOf(id) < priority.indexOf(best) ? id : best);
}

const cache = new WeakMap<readonly ChipId[], Readonly<ChipBonuses>>();

function addEffects(totals: ChipBonuses, id: ChipId, count: number) {
  const effects = chipById(id).effects;
  for (const key of Object.keys(effects) as (keyof ChipBonuses)[]) {
    const value = Math.round((totals[key] + effects[key]! * count) * 100) / 100;
    totals[key] = Math.min(caps[key] ?? Infinity, value);
  }
}

export function chipBonuses(ids: readonly ChipId[]): Readonly<ChipBonuses> {
  const cached = cache.get(ids);
  if (cached) return cached;
  const totals = { ...baseBonuses };
  for (const id of ids) addEffects(totals, id, 1);
  cache.set(ids, Object.freeze(totals));
  return totals;
}

export function chipSummary(id: ChipId, count: number): string {
  const chip = chipById(id);
  const totals = { ...baseBonuses };
  addEffects(totals, id, count);
  if (chip.gems) return `已获得 ${chip.gems * count} 💎`;
  if (chip.repair) return `城墙上限 +${totals.wallHp} · 已触发 ${count} 次修复`;
  if (id === 'frenzy') return `连杀狂热持续时间 +${totals.frenzySeconds}s`;
  const key = Object.keys(chip.effects)[0] as keyof ChipBonuses;
  return chip.description.replace(/\d+%/, `${Math.round(totals[key] * 100)}%`);
}

export interface ChipLoadoutSummary {
  total: number;
  unique: number;
  epic: number;
  rare: number;
  common: number;
}

export function getChipLoadoutSummary(ids: readonly ChipId[]): ChipLoadoutSummary {
  let epic = 0;
  let rare = 0;
  let common = 0;
  const seen = new Set<ChipId>();
  for (const id of ids) {
    seen.add(id);
    const r = chipById(id).rarity;
    if (r === 'epic') epic += 1;
    else if (r === 'rare') rare += 1;
    else common += 1;
  }
  return { total: ids.length, unique: seen.size, epic, rare, common };
}

const CHIP_RARITY_RANK: Record<ChipRarity, number> = { common: 1, rare: 2, epic: 3 };

export function getTopStackedChip(ids: readonly ChipId[]): { chip: TacticalChip; count: number } | null {
  if (ids.length === 0) return null;
  const counts = new Map<ChipId, number>();
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  let best: { chip: TacticalChip; count: number } | null = null;
  for (const [id, count] of counts.entries()) {
    const chip = chipById(id);
    if (!best || count > best.count || (count === best.count && CHIP_RARITY_RANK[chip.rarity] > CHIP_RARITY_RANK[best.chip.rarity])) {
      best = { chip, count };
    }
  }
  return best;
}
