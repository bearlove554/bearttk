export const WHEEL_PAID_COST = 10;
export const WHEEL_MAX_PAID_SPINS = 5;

export const SUPPLY_WHEEL_PRIZES = [
  { id: 'gold-bag', icon: '💰', name: '战备金袋', weight: 22 },
  { id: 'gems-8', icon: '💎', name: '晶钻小袋', weight: 20, gems: 8 },
  { id: 'gems-15', icon: '💎', name: '晶钻礼盒', weight: 10, gems: 15 },
  { id: 'shard-1', icon: '🏺', name: '遗物碎片×1', weight: 16, shards: 1 },
  { id: 'shard-2', icon: '🏺', name: '遗物碎片×2', weight: 7, shards: 2 },
  { id: 'weapon-rare', icon: '⚔️', name: '稀有武器箱', weight: 11, minRarity: 'rare' },
  { id: 'weapon-epic', icon: '⚔️', name: '史诗武器箱', weight: 4, minRarity: 'epic' },
  { id: 'frenzy-boost', icon: '⚡', name: '双倍金币3分', weight: 10 },
] as const;

export type SupplyWheelPrize = typeof SUPPLY_WHEEL_PRIZES[number];
const totalWeight = SUPPLY_WHEEL_PRIZES.reduce((sum, prize) => sum + prize.weight, 0);

export function rollSupplyWheel(rng = Math.random): SupplyWheelPrize {
  const roll = rng() * totalWeight;
  let threshold = 0;
  for (const prize of SUPPLY_WHEEL_PRIZES) {
    threshold += prize.weight;
    if (roll < threshold) return prize;
  }
  return SUPPLY_WHEEL_PRIZES[SUPPLY_WHEEL_PRIZES.length - 1];
}

export function freshSupplyWheel(wheelDate: string) {
  return { wheelDate, freeSpinUsed: false, paidSpinsToday: 0 };
}

export function getPrizeProbabilityPct(prize: SupplyWheelPrize): number {
  return totalWeight > 0 ? Math.round((prize.weight / totalWeight) * 100) : 0;
}

export interface SupplyWheelStatus {
  freeAvailable: boolean;
  paidRemaining: number;
  totalRemaining: number;
  nextCost: number | null;
}

export function getSupplyWheelStatus(
  state: { wheelDate: string; freeSpinUsed: boolean; paidSpinsToday: number },
  today: string,
): SupplyWheelStatus {
  const isToday = state.wheelDate === today;
  const freeAvailable = !isToday || !state.freeSpinUsed;
  const paidUsed = isToday ? Math.max(0, Math.floor(state.paidSpinsToday) || 0) : 0;
  const paidRemaining = Math.max(0, WHEEL_MAX_PAID_SPINS - paidUsed);
  const totalRemaining = (freeAvailable ? 1 : 0) + paidRemaining;
  const nextCost = freeAvailable ? 0 : paidRemaining > 0 ? WHEEL_PAID_COST : null;
  return { freeAvailable, paidRemaining, totalRemaining, nextCost };
}

const RARE_PRIZE_IDS = new Set(['gems-15', 'shard-2', 'weapon-rare', 'weapon-epic']);

export function getWheelRareOddsPct(): number {
  const rareWeight = SUPPLY_WHEEL_PRIZES.reduce(
    (sum, prize) => sum + (RARE_PRIZE_IDS.has(prize.id) ? prize.weight : 0),
    0,
  );
  return totalWeight > 0 ? Math.round((rareWeight / totalWeight) * 100) : 0;
}
