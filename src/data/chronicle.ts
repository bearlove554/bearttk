export const CHRONICLE_MAX_ENTRIES = 40;

export const CHRONICLE_KINDS = ['chapter', 'legendary', 'endless', 'prestige', 'gem', 'trial'] as const;
export type ChronicleKind = typeof CHRONICLE_KINDS[number];

export interface ChronicleEntry {
  id: string;
  kind: ChronicleKind;
  title: string;
  detail: string;
  date: string;
}

export const CHRONICLE_ICONS: Record<ChronicleKind, string> = {
  chapter: '🚩',
  legendary: '🌟',
  endless: '🌀',
  prestige: '🎖️',
  gem: '💎',
  trial: '🎯',
};

export function isChronicleKind(value: unknown): value is ChronicleKind {
  return typeof value === 'string' && (CHRONICLE_KINDS as readonly string[]).includes(value);
}

export function isChronicleEntry(value: unknown): value is ChronicleEntry {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const entry = value as Record<string, unknown>;
  return typeof entry.id === 'string' && entry.id.trim().length > 0
    && isChronicleKind(entry.kind)
    && typeof entry.title === 'string' && entry.title.trim().length > 0
    && typeof entry.detail === 'string'
    && typeof entry.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.date);
}

/**
 * Appends a unique milestone entry to the front of the chronicle (newest first),
 * deduplicating by `entry.id` and capping total entries at CHRONICLE_MAX_ENTRIES.
 */
export function recordChronicleEntry(
  chronicle: readonly ChronicleEntry[],
  entry: ChronicleEntry,
): ChronicleEntry[] {
  if (chronicle.some(item => item.id === entry.id)) return [...chronicle];
  return [entry, ...chronicle].slice(0, CHRONICLE_MAX_ENTRIES);
}

export interface CareerChronicleSnapshot {
  chronicle: readonly ChronicleEntry[];
  highestStageIndex: number;
  endlessUnlocked: boolean;
  bestEndlessWave: number;
  prestigeCount: number;
  prestigeMedals: number;
  bestTrialDamage: number;
}

const CHAPTER_CLEARS: readonly { stageIndex: number; id: string; title: string; detail: string }[] = [
  { stageIndex: 4, id: 'chapter-1', title: '光复老城防区', detail: '突破 1-4 首领防线，进军港口' },
  { stageIndex: 8, id: 'chapter-2', title: '突破港口封锁', detail: '击溃 2-4 潮汐巨兽，挺进炼油厂' },
  { stageIndex: 12, id: 'chapter-3', title: '平定炼油厂炼狱', detail: '击穿 3-4 熔岩霸主，抵达冰封水坝' },
];

export function deriveCareerChronicle(state: CareerChronicleSnapshot): ChronicleEntry[] {
  const seen = new Set(state.chronicle.map(item => item.id));
  const derived: ChronicleEntry[] = [];
  for (const ch of CHAPTER_CLEARS) {
    if (state.highestStageIndex >= ch.stageIndex && !seen.has(ch.id)) {
      derived.push({ id: ch.id, kind: 'chapter', title: ch.title, detail: ch.detail, date: '生涯' });
    }
  }
  if (state.endlessUnlocked && !seen.has('endless-unlock')) {
    derived.push({ id: 'endless-unlock', kind: 'endless', title: '通关冰封水坝 · 开启无尽深渊', detail: '4-4 终极防线告捷', date: '生涯' });
  }
  if (state.bestEndlessWave >= 5 && !seen.has(`endless-w${state.bestEndlessWave}`)) {
    derived.push({ id: `endless-w${state.bestEndlessWave}`, kind: 'endless', title: `无尽深渊推进至第 ${state.bestEndlessWave} 波`, detail: '五雄极限防线纪录', date: '生涯' });
  }
  if (state.prestigeCount > 0 && !seen.has(`prestige-${state.prestigeCount}`)) {
    derived.push({ id: `prestige-${state.prestigeCount}`, kind: 'prestige', title: `完成第 ${state.prestigeCount} 次战术重部署`, detail: `累计军功勋章 ${state.prestigeMedals} 枚`, date: '生涯' });
  }
  if (state.bestTrialDamage >= 50_000 && !seen.has('trial-50k')) {
    derived.push({ id: 'trial-50k', kind: 'trial', title: '火力试炼突破 5 万总伤', detail: `最高纪录 ${state.bestTrialDamage.toLocaleString()}`, date: '生涯' });
  }
  return [...state.chronicle, ...derived].slice(0, CHRONICLE_MAX_ENTRIES);
}

export function getChronicleKindCounts(entries: readonly ChronicleEntry[]): Record<ChronicleKind, number> {
  const counts: Record<ChronicleKind, number> = {
    chapter: 0,
    legendary: 0,
    endless: 0,
    prestige: 0,
    gem: 0,
    trial: 0,
  };
  for (const entry of entries) {
    counts[entry.kind] += 1;
  }
  return counts;
}

export function getLatestChronicleHighlight(entries: readonly ChronicleEntry[]): string | null {
  const latest = entries[0];
  if (!latest) return null;
  return `${CHRONICLE_ICONS[latest.kind]} ${latest.title}`;
}
