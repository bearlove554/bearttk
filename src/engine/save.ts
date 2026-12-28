import { BOUNTIES, freshBounties } from '@/data/bounties';
import { freshBossBounty } from '@/data/bossBounty';
import { BATTLE_PASS_TIERS, MAX_PASS_XP, PASS_XP_PER_TIER } from '@/data/battlePass';
import { BESTIARY, type MobId } from '@/data/bestiary';
import { getDailyMarketOffers, type MarketOfferId } from '@/data/blackMarket';
import { freshSupplyWheel, WHEEL_MAX_PAID_SPINS } from '@/data/supplyWheel';
import { BGM_MODES, type BgmTrackMode } from '@/engine/bgm';
import { getUnlockedTitles, type CommanderTitleId } from '@/data/careerProfile';
import { MASTERY_TIERS } from '@/data/collectionMastery';
import { TRIAL_MILESTONES } from '@/data/dpsTrial';
import { recordEndlessHallEntry, type EndlessHallEntry } from '@/data/endlessHall';
import { ENDLESS_MILESTONES } from '@/data/endlessMilestones';
import { ACHIEVEMENT_DEFS, DAILY_SUPPLY_DAYS, localDateKey } from '@/data/eventsAndAchievements';
import { FACILITY_DEFS, MAX_FACILITY_LEVEL, type FacilityLevels } from '@/data/facilities';
import { CHRONICLE_MAX_ENTRIES, isChronicleEntry, type ChronicleEntry } from '@/data/chronicle';
import { isFormationId, type FormationId } from '@/data/formations';
import { isGemTier, isGemType, parseGemKey, type EquippedGems, type GemInventory } from '@/data/gems';
import { LOADOUT_SLOTS, type BuildLoadout } from '@/data/loadouts';
import { CHALLENGE_MEDALS, type MedalId } from '@/data/medals';
import { FINAL_STAGE } from '@/data/stages';
import { AEGIS_KILLS, validSpec, type HeroSpecs } from '@/data/specializations';
import { STORY_COMICS, storyUnlocked, type StoryId } from '@/data/storyComics';
import { isChipId, type ChipId } from '@/data/tacticalChips';
import { TARGET_PRIORITIES, type TargetPriority } from '@/data/targeting';
import { isThemeUnlocked, type ThemeId } from '@/data/themes';
import { resolveTutorialDone } from '@/data/tutorial';
import { clampUltimateEnergy } from '@/data/ultimate';
import { isWallSkinUnlocked, type WallSkinId } from '@/data/wallSkins';
import { discoverWeapon, WEAPON_CODEX_KEYS, WEAPON_CODEX_TIERS } from '@/data/weaponCodex';
import { isWeapon, WEAPON_CAPACITY, type Armory, type AutoSalvageFilter, type EquippedWeapons, type Weapon } from '@/data/weapons';
import { BOSS_DEFS, MAX_RELIC_LEVEL, RELIC_DEFS, type BossId, type RelicLevels } from '@/data/relics';
import {
  ACTIVE_SKILLS, HERO_BUFF_SKILLS, MAX_SKILL_LEVEL, MAX_TALENT_LEVEL, MAX_WALL_LEVEL,
  STAGE_NAMES, TALENT_DEFS, UNIT_DEFS, unitAtLevel, type BuffId, type SkillId, type TalentLevels,
} from '@/data/towerData';

export const SAVE_KEY = 'zombie-tower-save-v1';
export const DAMAGE_NUMBER_MODES = [['full', '全部显示'], ['crit-only', '仅暴击与特效'], ['off', '关闭']] as const;
export type DamageNumberMode = typeof DAMAGE_NUMBER_MODES[number][0];

export interface Progress extends ReturnType<typeof freshBounties>, ReturnType<typeof freshBossBounty>, ReturnType<typeof freshSupplyWheel>, Armory {
  gold: number;
  gems: number;
  prestigeMedals: number;
  prestigeCount: number;
  prestigeNeedsClear: boolean;
  stageIndex: number;
  highestStageIndex: number;
  seenStoryIds: StoryId[];
  claimedStoryRewards: StoryId[];
  endlessUnlocked: boolean;
  endlessWave: number;
  bestEndlessWave: number;
  endlessHall: EndlessHallEntry[];
  claimedEndlessMilestones: number[];
  bestTrialDamage: number;
  peakDpsRecord: number;
  claimedTrialMilestones: string[];
  passXp: number;
  claimedPassTiers: number[];
  advisorEnabled: boolean;
  wallLevel: number;
  facilityLevels: FacilityLevels;
  units: Record<string, ReturnType<typeof unitAtLevel>>;
  heroSpecs: HeroSpecs;
  buildLoadouts: (BuildLoadout | null)[];
  aegisKills: number;
  skillLevels: Record<SkillId, number>;
  heroBuffLevels: Record<BuffId, number>;
  talentLevels: TalentLevels;
  relicLevels: RelicLevels;
  relicShards: number;
  bossDefeatCounts: Record<BossId, number>;
  encounteredBosses: BossId[];
  claimedBossCodex: BossId[];
  encounteredMobs: MobId[];
  claimedBestiaryIds: MobId[];
  totalKills: number;
  bossKills: number;
  flawlessBossClears: number;
  perfectClearStreak: number;
  meteorsIntercepted: number;
  bossBreaks: number;
  speed3Clears: number;
  claimedMedals: MedalId[];
  eliteKills: number;
  fieldEventsTriggered: number;
  maxComboRecord: number;
  runKills: number;
  runBossKills: number;
  runDamageLog: Record<string, number>;
  activeChips: ChipId[];
  chipOptions: ChipId[];
  autoPickChips: boolean;
  tutorialDone: boolean;
  skipTitleSplash: boolean;
  autoSalvageBelow: AutoSalvageFilter;
  questKills: number;
  questTarget: number;
  autoCast: boolean;
  ultimateEnergy: number;
  ultimateCasts: number;
  autoUpgradeEnabled: boolean;
  targetPriority: TargetPriority;
  formationId: FormationId;
  chronicle: ChronicleEntry[];
  gameSpeed: 1 | 2 | 3;
  graphicsQuality: 'smooth' | 'high';
  lowPowerMode: boolean;
  damageNumberMode: DamageNumberMode;
  themeId: ThemeId;
  wallSkinId: WallSkinId;
  equippedTitleId: CommanderTitleId;
  muted: boolean;
  volume: number;
  bgmEnabled: boolean;
  bgmVolume: number;
  bgmTrackMode: BgmTrackMode;
  hapticsEnabled: boolean;
  dailyMarketDate: string;
  claimedMarketIds: MarketOfferId[];
  goldBoostUntil: number;
  claimedSupplyDays: number;
  lastSupplyDate: string;
  streakDays: number;
  lastStreakDate: string;
  claimedAchievements: string[];
  claimedMasteryTiers: number[];
  discoveredWeaponKeys: string[];
  claimedWeaponCodexTiers: number[];
  gemInventory: GemInventory;
  equippedGems: EquippedGems;
}

const integer = (value: unknown, fallback: number, min = 0, max = Number.MAX_SAFE_INTEGER) =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max ? value : fallback;

function supplyDate(value: unknown): string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? value : '';
}

function levels<Id extends string>(defs: readonly { id: Id }[], saved: Record<Id, number> | undefined, min: number, max: number) {
  return Object.fromEntries(defs.map(({ id }) => [id, integer(saved?.[id], min, min, max)])) as Record<Id, number>;
}

type SaveData = Progress & { savedAt: number };

const defaultMusic = { bgmEnabled: true, bgmVolume: 0.35, bgmTrackMode: 'auto' } as const;
const defaultCosmetics = { themeId: 'cyber-night', wallSkinId: 'classic', equippedTitleId: 'rookie' } as const;
const defaultTactics = { advisorEnabled: true, endlessUnlocked: false, endlessWave: 0, bestEndlessWave: 0 };
const damageSources = [...UNIT_DEFS, ...FACILITY_DEFS.filter(def => def.id !== 'repairDrone'), { id: 'ultimate' }];

function normalizeRun(saved: Partial<Progress>) {
  const runKills = integer(saved.runKills, 0);
  const runDamageLog: Record<string, number> = {};
  for (const { id } of damageSources) {
    const damage = saved.runDamageLog?.[id];
    if (typeof damage === 'number' && Number.isFinite(damage) && damage >= 0) runDamageLog[id] = damage;
  }
  const options = saved.chipOptions;
  const autoPickChips = saved.autoPickChips === true;
  return {
    runKills, runBossKills: integer(saved.runBossKills, 0, 0, runKills), runDamageLog,
    aegisKills: integer(saved.aegisKills, 0, 0, AEGIS_KILLS - 1),
    ultimateEnergy: clampUltimateEnergy(integer(saved.ultimateEnergy, 0)),
    ultimateCasts: integer(saved.ultimateCasts, 0),
    autoUpgradeEnabled: saved.autoUpgradeEnabled === true,
    targetPriority: TARGET_PRIORITIES.find(mode => mode.id === saved.targetPriority)?.id ?? 'front',
    formationId: isFormationId(saved.formationId) ? saved.formationId : 'balanced',
    chronicle: Array.isArray(saved.chronicle)
      ? saved.chronicle.filter(isChronicleEntry).filter((entry, idx, arr) => arr.findIndex(item => item.id === entry.id) === idx).slice(0, CHRONICLE_MAX_ENTRIES)
      : [],
    activeChips: Array.isArray(saved.activeChips) ? saved.activeChips.filter(isChipId) : [],
    chipOptions: !autoPickChips && Array.isArray(options) && options.length === 3 &&
      new Set(options).size === 3 && options.every(isChipId) ? options : [],
    autoPickChips, tutorialDone: resolveTutorialDone(saved),
  };
}

function normalizeEndlessHall(hall: Progress['endlessHall'] | undefined) {
  if (!Array.isArray(hall)) return [];
  return hall.filter(entry => entry && integer(entry.wave, 0) > 0 && integer(entry.kills, -1) >= 0 &&
    supplyDate(entry.date) && typeof entry.mutatorName === 'string' && entry.mutatorName.trim() &&
    UNIT_DEFS.some(unit => unit.heroId === entry.mvpHeroId)).reduce<EndlessHallEntry[]>(recordEndlessHallEntry, []);
}

function normalizeWeaponCodex(saved: Partial<Progress>, armory: Armory) {
  const discoveredWeaponKeys = Array.isArray(saved.discoveredWeaponKeys)
    ? [...new Set(saved.discoveredWeaponKeys.filter(key => WEAPON_CODEX_KEYS.includes(key)))]
    : [...Object.values(armory.equippedWeapons), ...armory.weaponInventory].reduce<string[]>(discoverWeapon, []);
  const claimedWeaponCodexTiers = WEAPON_CODEX_TIERS.map(tier => tier.count).filter(count =>
    count <= discoveredWeaponKeys.length && Array.isArray(saved.claimedWeaponCodexTiers) && saved.claimedWeaponCodexTiers.includes(count));
  return { discoveredWeaponKeys, claimedWeaponCodexTiers };
}

function normalizeBestiary(saved: Partial<Progress>) {
  const seen = saved.encounteredMobs ?? (integer(saved.totalKills, 0) > 0 ? ['walker'] : []);
  const encounteredMobs = BESTIARY.map(mob => mob.id).filter(id => Array.isArray(seen) && seen.includes(id));
  const claimedBestiaryIds = encounteredMobs.filter(id =>
    Array.isArray(saved.claimedBestiaryIds) && saved.claimedBestiaryIds.includes(id));
  return { encounteredMobs, claimedBestiaryIds };
}

function normalizeLoadouts(slots?: Progress['buildLoadouts']): Progress['buildLoadouts'] {
  return Array.from({ length: LOADOUT_SLOTS }, (_, index) => {
    const slot = Array.isArray(slots) && slots[index];
    if (!slot || typeof slot.name !== 'string' || !slot.name.trim() || integer(slot.savedAt, -1) < 0) return null;
    const { heroSpecs, weaponIds } = slot;
    if (!heroSpecs || typeof heroSpecs !== 'object' || Array.isArray(heroSpecs) ||
        !weaponIds || typeof weaponIds !== 'object' || Array.isArray(weaponIds)) return null;
    if (!Object.entries(heroSpecs).every(([unit, choice]) => UNIT_DEFS.some(({ id, heroId }) => id === unit && validSpec(heroId, choice)))) return null;
    if (!Object.entries(weaponIds).every(([hero, weapon]) => typeof weapon === 'string' && weapon.length && UNIT_DEFS.some(({ heroId }) => heroId === hero))) return null;
    return slot;
  });
}

function normalizeGems(saved: Partial<Progress>) {
  const gemInventory: GemInventory = {};
  if (saved.gemInventory && typeof saved.gemInventory === 'object' && !Array.isArray(saved.gemInventory)) {
    for (const [key, count] of Object.entries(saved.gemInventory)) {
      const validCount = integer(count, 0, 1);
      if (parseGemKey(key) && validCount > 0) gemInventory[key] = validCount;
    }
  }
  const equippedGems: EquippedGems = {};
  if (saved.equippedGems && typeof saved.equippedGems === 'object' && !Array.isArray(saved.equippedGems)) {
    for (const { heroId } of UNIT_DEFS) {
      const gem = saved.equippedGems[heroId];
      if (gem && isGemType(gem.type) && isGemTier(gem.tier)) {
        equippedGems[heroId] = { type: gem.type, tier: gem.tier };
      }
    }
  }
  return { gemInventory, equippedGems };
}

function normalizeArmory(saved: Partial<Progress>) {
  const bossDefeatCounts = levels(BOSS_DEFS, saved.bossDefeatCounts, 0, Number.MAX_SAFE_INTEGER);
  const ids = BOSS_DEFS.map(boss => boss.id);
  const equippedWeapons: EquippedWeapons = {};
  const seen = new Set<string>();
  function accept(weapon: unknown): weapon is Weapon {
    if (!isWeapon(weapon) || seen.has(weapon.id)) return false;
    seen.add(weapon.id);
    return true;
  }
  for (const { heroId } of UNIT_DEFS) {
    const weapon = saved.equippedWeapons?.[heroId];
    if (weapon?.heroId === heroId && accept(weapon)) equippedWeapons[heroId] = weapon;
  }
  const weaponInventory = Array.isArray(saved.weaponInventory)
    ? saved.weaponInventory.filter(accept).slice(0, WEAPON_CAPACITY) : [];
  return {
    equippedWeapons, weaponInventory,
    facilityLevels: levels(FACILITY_DEFS, saved.facilityLevels, 0, MAX_FACILITY_LEVEL),
    relicLevels: levels(RELIC_DEFS, saved.relicLevels, 0, MAX_RELIC_LEVEL),
    relicShards: integer(saved.relicShards, 0),
    bossDefeatCounts,
    encounteredBosses: ids.filter(id => Array.isArray(saved.encounteredBosses) && saved.encounteredBosses.includes(id)),
    claimedBossCodex: ids.filter(id => bossDefeatCounts[id] > 0 && Array.isArray(saved.claimedBossCodex) && saved.claimedBossCodex.includes(id)),
  };
}

function normalizeBounties(saved: Partial<Progress>, today: string) {
  const daily = freshBounties(today);
  if (saved.dailyBountyDate !== today) return daily;
  for (const { id, target } of BOUNTIES) {
    daily.dailyBountyProgress[id] = integer(saved.dailyBountyProgress?.[id], 0, 0, target);
    if (daily.dailyBountyProgress[id] === target && Array.isArray(saved.claimedBounties) && saved.claimedBounties.includes(id)) {
      daily.claimedBounties.push(id);
    }
  }
  daily.claimedBountyChest = saved.claimedBountyChest === true && daily.claimedBounties.length === BOUNTIES.length;
  return daily;
}

export function loadGame(): SaveData {
  try {
    return normalizeSave(JSON.parse(localStorage.getItem(SAVE_KEY) ?? '{}') ?? {});
  } catch {
    return normalizeSave({});
  }
}

function normalizeSave(saved: Partial<SaveData>, bountyDate = localDateKey(), marketDate = bountyDate, wheelDate = bountyDate): SaveData {
  const stageIndex = integer(saved.stageIndex, 0, 0, STAGE_NAMES.length - 1);
  const highestStageIndex = integer(saved.highestStageIndex, stageIndex, stageIndex, FINAL_STAGE);
  const endlessUnlocked = highestStageIndex === FINAL_STAGE && saved.endlessUnlocked === true;
  const legacyStories = saved.seenStoryIds === undefined && saved.claimedStoryRewards === undefined &&
    (saved.savedAt !== undefined || highestStageIndex > 0 || (saved.totalKills ?? 0) > 0);
  const unlocked = STORY_COMICS.filter(comic => storyUnlocked({ highestStageIndex, endlessUnlocked }, comic));
  const seenStoryIds = unlocked.filter(({ id }) => legacyStories ||
    (Array.isArray(saved.seenStoryIds) && saved.seenStoryIds.includes(id))).map(comic => comic.id);
  const claimedStoryRewards = unlocked.filter(({ id }) => Array.isArray(saved.claimedStoryRewards) &&
    saved.claimedStoryRewards.includes(id)).map(comic => comic.id);
  const bestEndlessWave = endlessUnlocked ? integer(saved.bestEndlessWave, 0) : 0;
  const armory = normalizeArmory(saved);
  const records = {
    wallLevel: integer(saved.wallLevel, 2, 1, MAX_WALL_LEVEL),
    highestStageIndex, bestEndlessWave, bestTrialDamage: integer(saved.bestTrialDamage, 0),
    peakDpsRecord: integer(saved.peakDpsRecord, 0),
    totalKills: integer(saved.totalKills, 0), bossKills: integer(saved.bossKills, 0),
    flawlessBossClears: integer(saved.flawlessBossClears, 0),
    perfectClearStreak: integer(saved.perfectClearStreak, 0), meteorsIntercepted: integer(saved.meteorsIntercepted, 0),
    bossBreaks: integer(saved.bossBreaks, 0), speed3Clears: integer(saved.speed3Clears, 0),
    maxComboRecord: integer(saved.maxComboRecord, 0), prestigeCount: integer(saved.prestigeCount, 0),
  };
  const questTarget = integer(saved.questTarget, 25, 1);
  const passXp = Math.min(MAX_PASS_XP, integer(saved.passXp, 0));
  const claimed = new Set(Array.isArray(saved.claimedAchievements) ? saved.claimedAchievements : []);
  const heroSpecs: HeroSpecs = {};
  for (const { id, heroId } of UNIT_DEFS) {
    const choice = saved.heroSpecs?.[id];
    if (validSpec(heroId, choice)) heroSpecs[id] = choice;
  }
  return {
    heroSpecs,
    buildLoadouts: normalizeLoadouts(saved.buildLoadouts),
    ...armory,
    ...normalizeGems(saved),
    ...normalizeWeaponCodex(saved, armory),
    endlessHall: normalizeEndlessHall(saved.endlessHall),
    ...normalizeBestiary(saved),
    ...normalizeRun(saved),
    ...normalizeBounties(saved, bountyDate),
    bossBountyDate: supplyDate(saved.bossBountyDate),
    bossBountyKills: supplyDate(saved.bossBountyDate) ? integer(saved.bossBountyKills, 0, 0, 999) : 0,
    bossBountyClaimed: Boolean(supplyDate(saved.bossBountyDate)) && integer(saved.bossBountyKills, 0) >= 1 && saved.bossBountyClaimed === true,
    wheelDate,
    freeSpinUsed: saved.wheelDate === wheelDate && saved.freeSpinUsed === true,
    paidSpinsToday: saved.wheelDate === wheelDate ? integer(saved.paidSpinsToday, 0, 0, WHEEL_MAX_PAID_SPINS) : 0,
    dailyMarketDate: marketDate,
    claimedMarketIds: saved.dailyMarketDate === marketDate && Array.isArray(saved.claimedMarketIds)
      ? getDailyMarketOffers(marketDate).map(offer => offer.id).filter(id => saved.claimedMarketIds!.includes(id)) : [],
    ...records,
    claimedMedals: CHALLENGE_MEDALS.filter(({ id, counter, target }) => records[counter] >= target &&
      Array.isArray(saved.claimedMedals) && saved.claimedMedals.includes(id)).map(medal => medal.id),
    themeId: typeof saved.themeId === 'string' && isThemeUnlocked(saved.themeId, records) ? saved.themeId : defaultCosmetics.themeId,
    wallSkinId: typeof saved.wallSkinId === 'string' && isWallSkinUnlocked(saved.wallSkinId, records)
      ? saved.wallSkinId : defaultCosmetics.wallSkinId,
    equippedTitleId: getUnlockedTitles(records).find(title => title.id === saved.equippedTitleId)?.id ?? defaultCosmetics.equippedTitleId,
    skipTitleSplash: saved.skipTitleSplash === true,
    autoSalvageBelow: saved.autoSalvageBelow === 'common' || saved.autoSalvageBelow === 'rare' ? saved.autoSalvageBelow : 'off',
    gold: integer(saved.gold, 160), gems: integer(saved.gems, 36),
    prestigeMedals: integer(saved.prestigeMedals, 0),
    prestigeNeedsClear: saved.prestigeNeedsClear === true, stageIndex,
    endlessUnlocked, seenStoryIds, claimedStoryRewards,
    passXp,
    claimedPassTiers: BATTLE_PASS_TIERS.map(item => item.tier).filter(tier => tier * PASS_XP_PER_TIER <= passXp &&
      Array.isArray(saved.claimedPassTiers) && saved.claimedPassTiers.includes(tier)),
    claimedTrialMilestones: TRIAL_MILESTONES.map(tier => tier.id).filter(id =>
      Array.isArray(saved.claimedTrialMilestones) && saved.claimedTrialMilestones.includes(id)),
    claimedEndlessMilestones: ENDLESS_MILESTONES.map(m => m.wave).filter(wave => wave <= bestEndlessWave
      && Array.isArray(saved.claimedEndlessMilestones) && saved.claimedEndlessMilestones.includes(wave)),
    endlessWave: endlessUnlocked ? integer(saved.endlessWave, 0, 0, bestEndlessWave + 1) : 0,
    advisorEnabled: saved.advisorEnabled !== false,
    units: Object.fromEntries(UNIT_DEFS.map(({ id }, index) => {
      const min = index === 0 ? 1 : 0;
      return [id, unitAtLevel(id, integer(saved.units?.[id]?.level, min, min, 1000))];
    })),
    skillLevels: levels(ACTIVE_SKILLS, saved.skillLevels, 1, MAX_SKILL_LEVEL),
    heroBuffLevels: levels(HERO_BUFF_SKILLS, saved.heroBuffLevels, 1, MAX_SKILL_LEVEL),
    talentLevels: levels(TALENT_DEFS, saved.talentLevels, 0, MAX_TALENT_LEVEL),
    eliteKills: integer(saved.eliteKills, 0),
    fieldEventsTriggered: integer(saved.fieldEventsTriggered, 0),
    questKills: integer(saved.questKills, 0, 0, questTarget), questTarget,
    autoCast: typeof saved.autoCast === 'boolean' ? saved.autoCast : true,
    gameSpeed: saved.gameSpeed === 2 || saved.gameSpeed === 3 ? saved.gameSpeed : 1,
    graphicsQuality: saved.graphicsQuality === 'smooth' ? 'smooth' : 'high',
    lowPowerMode: saved.lowPowerMode === true,
    damageNumberMode: DAMAGE_NUMBER_MODES.find(([mode]) => mode === saved.damageNumberMode)?.[0] ?? 'full',
    muted: saved.muted === true,
    volume: typeof saved.volume === 'number' && saved.volume >= 0 && saved.volume <= 1 ? saved.volume : 1,
    bgmEnabled: typeof saved.bgmEnabled === 'boolean' ? saved.bgmEnabled : defaultMusic.bgmEnabled,
    bgmTrackMode: BGM_MODES.find(([mode]) => mode === saved.bgmTrackMode)?.[0] ?? defaultMusic.bgmTrackMode,
    bgmVolume: typeof saved.bgmVolume === 'number' && saved.bgmVolume >= 0 && saved.bgmVolume <= 1
      ? saved.bgmVolume : defaultMusic.bgmVolume,
    hapticsEnabled: typeof saved.hapticsEnabled === 'boolean' ? saved.hapticsEnabled : true,
    claimedSupplyDays: integer(saved.claimedSupplyDays, 0, 0, DAILY_SUPPLY_DAYS.length),
    lastSupplyDate: supplyDate(saved.lastSupplyDate),
    streakDays: integer(saved.streakDays, 0, 0, 9999),
    lastStreakDate: supplyDate(saved.lastStreakDate),
    claimedAchievements: ACHIEVEMENT_DEFS.map(def => def.id).filter(id => claimed.has(id)),
    claimedMasteryTiers: MASTERY_TIERS.map(tier => tier.percent).filter(percent =>
      Array.isArray(saved.claimedMasteryTiers) && saved.claimedMasteryTiers.includes(percent)),
    goldBoostUntil: integer(saved.goldBoostUntil, 0), savedAt: integer(saved.savedAt, Date.now()),
  };
}

export function exportGame(state: Progress & { trialCampaign?: { ultimateEnergy: number } | null }, savedAt = Date.now()) {
  const { gold, gems, prestigeMedals, prestigeCount, stageIndex, highestStageIndex, wallLevel, units, skillLevels, heroBuffLevels,
    talentLevels, totalKills, bossKills, maxComboRecord, questKills, questTarget, autoCast, gameSpeed, goldBoostUntil,
    claimedSupplyDays, lastSupplyDate, claimedAchievements, graphicsQuality, muted, volume, bgmEnabled, bgmVolume } = state;
  return JSON.stringify({
    heroSpecs: state.heroSpecs, buildLoadouts: state.buildLoadouts, aegisKills: state.aegisKills,
    eliteKills: state.eliteKills, claimedMasteryTiers: state.claimedMasteryTiers,
    discoveredWeaponKeys: state.discoveredWeaponKeys, claimedWeaponCodexTiers: state.claimedWeaponCodexTiers,
    endlessHall: state.endlessHall,
    claimedEndlessMilestones: state.claimedEndlessMilestones,
    damageNumberMode: state.damageNumberMode, claimedMedals: state.claimedMedals,
    flawlessBossClears: state.flawlessBossClears, perfectClearStreak: state.perfectClearStreak, meteorsIntercepted: state.meteorsIntercepted,
    bossBreaks: state.bossBreaks, speed3Clears: state.speed3Clears,
    fieldEventsTriggered: state.fieldEventsTriggered,
    runKills: state.runKills, runBossKills: state.runBossKills, runDamageLog: state.runDamageLog,
    ultimateEnergy: state.trialCampaign?.ultimateEnergy ?? state.ultimateEnergy,
    ultimateCasts: state.ultimateCasts, autoUpgradeEnabled: state.autoUpgradeEnabled,
    targetPriority: state.targetPriority,
    formationId: state.formationId,
    chronicle: state.chronicle,
    activeChips: state.activeChips, chipOptions: state.chipOptions,
    autoPickChips: state.autoPickChips, tutorialDone: state.tutorialDone,
    skipTitleSplash: state.skipTitleSplash,
    autoSalvageBelow: state.autoSalvageBelow,
    themeId: state.themeId, wallSkinId: state.wallSkinId, equippedTitleId: state.equippedTitleId,
    seenStoryIds: state.seenStoryIds, claimedStoryRewards: state.claimedStoryRewards,
    dailyBountyDate: state.dailyBountyDate, dailyBountyProgress: state.dailyBountyProgress,
    claimedBounties: state.claimedBounties, claimedBountyChest: state.claimedBountyChest,
    bossBountyDate: state.bossBountyDate, bossBountyKills: state.bossBountyKills, bossBountyClaimed: state.bossBountyClaimed,
    equippedWeapons: state.equippedWeapons, weaponInventory: state.weaponInventory,
    gemInventory: state.gemInventory, equippedGems: state.equippedGems,
    facilityLevels: state.facilityLevels,
    relicLevels: state.relicLevels, relicShards: state.relicShards, bossDefeatCounts: state.bossDefeatCounts,
    encounteredBosses: state.encounteredBosses, claimedBossCodex: state.claimedBossCodex,
    encounteredMobs: state.encounteredMobs, claimedBestiaryIds: state.claimedBestiaryIds,
    advisorEnabled: state.advisorEnabled, endlessUnlocked: state.endlessUnlocked,
    endlessWave: state.endlessWave, bestEndlessWave: state.bestEndlessWave,
    bestTrialDamage: state.bestTrialDamage, peakDpsRecord: state.peakDpsRecord, claimedTrialMilestones: state.claimedTrialMilestones,
    passXp: state.passXp, claimedPassTiers: state.claimedPassTiers,
    prestigeMedals, prestigeCount, prestigeNeedsClear: state.prestigeNeedsClear,
    gold, gems, stageIndex, highestStageIndex, wallLevel, units, skillLevels, heroBuffLevels,
    talentLevels, totalKills, bossKills, maxComboRecord, questKills, questTarget, autoCast, gameSpeed, goldBoostUntil,
    bgmTrackMode: state.bgmTrackMode, hapticsEnabled: state.hapticsEnabled,
    dailyMarketDate: state.dailyMarketDate, claimedMarketIds: state.claimedMarketIds,
    wheelDate: state.wheelDate, freeSpinUsed: state.freeSpinUsed, paidSpinsToday: state.paidSpinsToday,
    claimedSupplyDays, lastSupplyDate, streakDays: state.streakDays, lastStreakDate: state.lastStreakDate, claimedAchievements, graphicsQuality, lowPowerMode: state.lowPowerMode, muted, volume, bgmEnabled, bgmVolume, savedAt,
  } satisfies SaveData);
}

export function newGame(): Progress {
  const { savedAt, ...progress } = normalizeSave({});
  return progress;
}

export function importGame(json: string): Progress | null {
  try {
    const input = JSON.parse(json);
    if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
    const daily = freshBounties();
    const legacy = !Object.keys(daily).some(key => Object.hasOwn(input, key));
    const saved = { graphicsQuality: 'high', lowPowerMode: false, muted: false, volume: 1, hapticsEnabled: true, ...defaultMusic, ...defaultTactics, ...defaultCosmetics,
      ...freshBossBounty(),
      damageNumberMode: 'full', claimedMedals: [], flawlessBossClears: 0, perfectClearStreak: 0, meteorsIntercepted: 0, bossBreaks: 0, speed3Clears: 0,
      bestTrialDamage: 0, peakDpsRecord: 0, claimedTrialMilestones: [], dailyMarketDate: daily.dailyBountyDate, claimedMarketIds: [],
      ...freshSupplyWheel(daily.dailyBountyDate),
      passXp: 0, claimedPassTiers: [], autoSalvageBelow: 'off', streakDays: 0, lastStreakDate: '',
      claimedWeaponCodexTiers: [], endlessHall: [], claimedEndlessMilestones: [], gemInventory: {}, equippedGems: {},
      prestigeMedals: 0, prestigeCount: 0, prestigeNeedsClear: false, heroSpecs: {}, buildLoadouts: normalizeLoadouts(),
      skipTitleSplash: false, maxComboRecord: 0, eliteKills: 0, fieldEventsTriggered: 0, claimedMasteryTiers: [], ...(legacy ? daily : {}),
      ...normalizeArmory({}), ...normalizeBestiary(input), ...normalizeRun({}), tutorialDone: resolveTutorialDone(input), ...input };
    const dailyBountyDate = supplyDate(saved.dailyBountyDate);
    if (!dailyBountyDate || Object.keys(saved.dailyBountyProgress ?? {}).length !== BOUNTIES.length) return null;
    const marketDate = supplyDate(saved.dailyMarketDate);
    const wheelDate = supplyDate(saved.wheelDate);
    if (!marketDate || !wheelDate) return null;
    const { savedAt, ...progress } = normalizeSave(saved, dailyBountyDate, marketDate, wheelDate);
    if (!('discoveredWeaponKeys' in input)) saved.discoveredWeaponKeys = progress.discoveredWeaponKeys;
    if (!('seenStoryIds' in saved) && !('claimedStoryRewards' in saved)) {
      saved.seenStoryIds = progress.seenStoryIds;
      saved.claimedStoryRewards = progress.claimedStoryRewards;
    }
    if (saved.savedAt !== savedAt || progress.bossKills > progress.totalKills) return null;
    for (const [key, value] of Object.entries(progress)) {
      if (key === 'buildLoadouts') {
        const slots = saved.buildLoadouts;
        if (!Array.isArray(slots) || slots.length !== LOADOUT_SLOTS || slots.some((slot, index) => slot !== progress.buildLoadouts[index])) return null;
      } else if (key === 'chronicle') {
        const list = saved.chronicle;
        if (!Array.isArray(list) || list.length !== progress.chronicle.length
          || list.some((entry, idx) => entry?.id !== progress.chronicle[idx]?.id || entry?.kind !== progress.chronicle[idx]?.kind)) return null;
      } else if (Array.isArray(value)) {
        const ids = saved[key];
        if (!Array.isArray(ids) || ids.length !== value.length || !value.every(id => ids.includes(id))) return null;
      } else if (key === 'equippedWeapons' || key === 'heroSpecs') {
        const slots = saved[key];
        if (!slots || typeof slots !== 'object' || Array.isArray(slots) || Object.keys(slots).length !== Object.keys(value).length) return null;
      } else if (key === 'equippedGems') {
        const slots = saved.equippedGems;
        if (!slots || typeof slots !== 'object' || Array.isArray(slots) || Object.keys(slots).length !== Object.keys(value).length) return null;
        if (Object.entries(value as EquippedGems).some(([hero, gem]) => slots[hero]?.type !== gem?.type || slots[hero]?.tier !== gem?.tier)) return null;
      } else if (key === 'gemInventory') {
        const inv = saved.gemInventory;
        if (!inv || typeof inv !== 'object' || Array.isArray(inv) || Object.keys(inv).length !== Object.keys(value).length) return null;
        if (Object.entries(value as GemInventory).some(([gemKey, count]) => inv[gemKey] !== count)) return null;
      } else if (key === 'runDamageLog') {
        const log = saved.runDamageLog;
        if (!log || typeof log !== 'object' || Array.isArray(log) || Object.keys(log).length !== Object.keys(value).length) return null;
      } else if (key === 'units') {
        if (UNIT_DEFS.some(({ id }) => saved.units?.[id]?.level !== progress.units[id].level)) return null;
      } else if (typeof value === 'object') {
        if (key === 'facilityLevels' && Object.keys(saved.facilityLevels ?? {}).length !== FACILITY_DEFS.length) return null;
        if (Object.entries(value).some(([id, level]) => saved[key]?.[id] !== level)) return null;
      } else if (saved[key] !== value) return null;
    }
    if (wheelDate !== daily.dailyBountyDate) Object.assign(progress, freshSupplyWheel(daily.dailyBountyDate));
    if (marketDate !== daily.dailyBountyDate) {
      progress.dailyMarketDate = daily.dailyBountyDate;
      progress.claimedMarketIds = [];
    }
    return dailyBountyDate === daily.dailyBountyDate ? progress : { ...progress, ...daily };
  } catch {
    return null;
  }
}

export function saveGame(state: Progress, savedAt = Date.now()) {
  try {
    localStorage.setItem(SAVE_KEY, exportGame(state, savedAt));
    return true;
  } catch {
    return false;
  }
}

export const MAX_OFFLINE_SECONDS = 8 * 3600;
export const defenseGoldRate = (dps: number, stageIndex: number) => dps * 0.015 * (1 + stageIndex * 0.12);
export const defenseGold = (seconds: number, dps: number, stageIndex: number) =>
  Math.max(1, Math.floor(seconds * defenseGoldRate(dps, stageIndex)));

export const offlineSupplyBonus = (seconds: number) => seconds >= 3600 ? 2 : 0;

export function calculateOfflineEarnings(savedAt: number, dps: number, stageIndex: number, now = Date.now()) {
  const seconds = Math.min(MAX_OFFLINE_SECONDS, Math.floor((now - savedAt) / 1000));
  if (!(seconds >= 60)) return { seconds: 0, gold: 0, gems: 0 };
  return {
    seconds,
    gold: defenseGold(seconds, dps, stageIndex),
    gems: 1 + Math.floor(seconds / 1800) + offlineSupplyBonus(seconds),
  };
}

export function previewOfflineYields(dps: number, stageIndex: number) {
  return {
    oneHour: calculateOfflineEarnings(0, dps, stageIndex, 3600 * 1000),
    maxEightHours: calculateOfflineEarnings(0, dps, stageIndex, MAX_OFFLINE_SECONDS * 1000),
  };
}

export function previewNextStageOfflineBoost(dps: number, stageIndex: number): number {
  if (stageIndex >= FINAL_STAGE) return 0;
  const now1h = calculateOfflineEarnings(0, dps, stageIndex, 3600 * 1000).gold;
  const next1h = calculateOfflineEarnings(0, dps, stageIndex + 1, 3600 * 1000).gold;
  return Math.max(0, next1h - now1h);
}

export interface OfflineCapProgress {
  percent: number;
  capped: boolean;
  remainingToCapSec: number;
}

export function getOfflineCapProgress(seconds: number): OfflineCapProgress {
  const safe = Math.min(MAX_OFFLINE_SECONDS, Math.max(0, Math.floor(seconds) || 0));
  return {
    percent: Math.round((safe / MAX_OFFLINE_SECONDS) * 100),
    capped: safe >= MAX_OFFLINE_SECONDS,
    remainingToCapSec: Math.max(0, MAX_OFFLINE_SECONDS - safe),
  };
}

export function formatOfflineCapLabel(seconds: number): string {
  const cap = getOfflineCapProgress(seconds);
  if (cap.capped) return '🏆 挂机金库已蓄满 100%！';
  const hrs = Math.floor(cap.remainingToCapSec / 3600);
  const mins = Math.ceil((cap.remainingToCapSec % 3600) / 60);
  const remText = hrs > 0 ? `${hrs}小时${mins > 0 ? `${mins}分` : ''}` : `${Math.max(1, mins)}分钟`;
  return `挂机金库蓄能 ${cap.percent}% · 距满仓还差 ${remText}`;
}

export function buildSaveFilename(date = localDateKey()): string {
  return `五雄末日高楼_存档_${date}.json`;
}

export function downloadSaveFile(state: Progress): void {
  const blob = new Blob([exportGame(state)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = buildSaveFilename();
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
}

export interface SaveHealthSummary {
  valid: boolean;
  bytes: number;
  sizeKb: string;
}

export function getSaveHealthSummary(state: Progress): SaveHealthSummary {
  const json = exportGame(state);
  const bytes = json.length;
  const valid = importGame(json) !== null;
  return {
    valid,
    bytes,
    sizeKb: (bytes / 1024).toFixed(1),
  };
}
