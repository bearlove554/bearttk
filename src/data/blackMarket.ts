export function getDailyMarketOffers(dateStr: string, highestStageIndex = 0) {
  const day = Math.floor(Date.parse(dateStr) / 86_400_000);
  const goldCost = 800 + 200 * highestStageIndex + (day % 5) * 50;
  return [
    { id: 'shard', name: '特惠遗物碎片 ×1', icon: '🏺', currency: 'gems', cost: 9 },
    { id: 'exchange', name: '战备金换钻', icon: '🪙', currency: 'gold', cost: goldCost, gems: 6 },
    { id: 'crate', name: '黑市史诗武器箱', icon: '🎁', currency: 'gems', cost: 18 },
  ] as const;
}

export type MarketOfferId = ReturnType<typeof getDailyMarketOffers>[number]['id'];
