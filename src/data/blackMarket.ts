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

export interface DailyMarketSummary {
  remainingCount: number;
  totalCount: number;
  goldOffersRemaining: number;
  goldOffersTotalCost: number;
  affordableGoldOffers: number;
}

export function getDailyMarketSummary(
  dateStr: string,
  highestStageIndex: number,
  claimedIds: readonly string[],
  gold: number,
): DailyMarketSummary {
  const offers = getDailyMarketOffers(dateStr, highestStageIndex);
  let remainingCount = 0;
  let goldOffersRemaining = 0;
  let goldOffersTotalCost = 0;
  let affordableGoldOffers = 0;
  let budget = Math.max(0, gold);
  for (const offer of offers) {
    if (claimedIds.includes(offer.id)) continue;
    remainingCount += 1;
    if (offer.currency === 'gold') {
      goldOffersRemaining += 1;
      goldOffersTotalCost += offer.cost;
      if (budget >= offer.cost) {
        affordableGoldOffers += 1;
        budget -= offer.cost;
      }
    }
  }
  return {
    remainingCount,
    totalCount: offers.length,
    goldOffersRemaining,
    goldOffersTotalCost,
    affordableGoldOffers,
  };
}

const MARKET_OFFER_TAGS: Record<MarketOfferId, string> = {
  shard: '6折特惠',
  exchange: '必买换钻',
  crate: '保底史诗+',
};

export function getMarketOfferTag(id: MarketOfferId): string {
  return MARKET_OFFER_TAGS[id];
}
