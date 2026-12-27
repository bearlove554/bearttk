import { create } from 'zustand';
import {
  ACTIVE_SKILLS,
  HERO_BUFF_SKILLS,
  UNIT_DEFS,
  unitAttack,
  SHOP_COSTS, TALENT_DEFS, MAX_SKILL_LEVEL, MAX_TALENT_LEVEL, buffDuration, combatStats,
  computeBulkUnitUpgrade, computeBulkWallUpgrade, goldMultiplier, maxBreach, skillCooldown, skillUpgradeCost,
  talentUpgradeCost, unitAtLevel, type BuyMode, type ShopItem, type TalentDef, type TalentId, type SkillId, type BuffId,
  comboBonus, hasDoubleGold, heroBuffCooldown, type HeroId, type UnitId, type ActiveSkillDef,
  type HeroActiveBuffDef,
} from '@/data/towerData';

import { ACHIEVEMENT_DEFS, DAILY_SUPPLY_DAYS, achievementProgress, canClaimSupply, localDateKey } from '@/data/eventsAndAchievements';
import { advanceDailyStreak } from '@/data/dailyStreak';
import { isPerfectStreakMilestone, nextPerfectStreak } from '@/data/perfectStreak';
import { getCollectionMastery } from '@/data/collectionMastery';
import { discoverWeapon, getWeaponCodex, WEAPON_CODEX_TIERS } from '@/data/weaponCodex';
import { calculateMvp } from '@/data/defeatAdvice';
import { recordEndlessHallEntry } from '@/data/endlessHall';
import { ENDLESS_MILESTONES, getClaimableEndlessMilestones } from '@/data/endlessMilestones';
import { getClaimablePassTiers, MAX_PASS_XP, PASS_XP } from '@/data/battlePass';
import { getDailyMarketOffers, type MarketOfferId } from '@/data/blackMarket';
import { freshSupplyWheel, rollSupplyWheel, WHEEL_MAX_PAID_SPINS, WHEEL_PAID_COST, type SupplyWheelPrize } from '@/data/supplyWheel';
import { AMMO_OVERCLOCK, computeGoldenRaiderGold, type FieldEventId } from '@/data/fieldEvents';
import { getUnlockedTitles } from '@/data/careerProfile';
import { CHALLENGE_MEDALS, type MedalId } from '@/data/medals';
import { isThemeUnlocked, THEMES } from '@/data/themes';
import { isWallSkinUnlocked, WALL_SKINS } from '@/data/wallSkins';
import { DPS_TRIAL_DURATION_SEC, getNewlyReachedTrialMilestones, getTrialRating, type TrialResult } from '@/data/dpsTrial';
import { FACILITY_DEFS, facilityUpgradeCost, type FacilityId } from '@/data/facilities';
import { recordChronicleEntry, type ChronicleEntry } from '@/data/chronicle';
import { getFormationDef, nextFormationId, recommendFormation, type FormationId } from '@/data/formations';
import { pickFormationBanter } from '@/data/heroBanter';
import {
  formatGemLabel, GEM_COMBINE_COUNT, GEM_CRAFT_SHARD_COST, GEM_TYPES, getGemKey, MAX_GEM_TIER,
  planAutoSocketGems, rollRandomGemType, type GemTier, type GemType,
} from '@/data/gems';
import { calculateOfflineEarnings, defenseGold, defenseGoldRate, loadGame, MAX_OFFLINE_SECONDS, newGame, saveGame, type Progress } from '@/engine/save';
import { playSfx } from '@/engine/sfx';
import { setHapticsEnabled, triggerHaptic } from '@/engine/haptics';
import { battleWave, BOSS_INTERVAL, FINAL_STAGE, getStageWaveProgress } from '@/data/stages';
import { getDailyMutator, type DailyMutator } from '@/data/mutators';
import { STORY_COMICS, nextStory, storyUnlocked, type StoryId } from '@/data/storyComics';
import { BOSS_DEFS, CODEX_REWARD, MAX_RELIC_LEVEL, RELIC_COST, RELIC_DEFS, RELIC_STEP, type BossId, type RelicId } from '@/data/relics';
import { scheduleNotice, type Broadcast, type Notice } from '@/data/advisors';
import { runeEffects, type BuffRuneEffects } from '@/data/skillRunes';
import { chipBonuses, chipById, pickBestChip, rollChipOptions, type ChipId } from '@/data/tacticalChips';
import { advanceTutorial } from '@/data/tutorial';
import { chargeUltimateEnergy, ULTIMATE_MAX_ENERGY } from '@/data/ultimate';
import { pickNextAutoUpgrade } from '@/data/autoUpgrade';
import { recommendTargetPriority, TARGET_PRIORITIES, type TargetPriority } from '@/data/targeting';
import { synergyBonuses } from '@/data/synergies';
import { resonanceBonuses } from '@/data/resonances';
import { activeSpec, AEGIS_KILLS, SPEC_UNLOCK_LEVEL, SPECIALIZATIONS, validSpec } from '@/data/specializations';
import { applyLoadoutWeapons, LOADOUT_NAMES, SMART_BUILD_PRESETS, type ArchetypeId, type LoadoutSlot } from '@/data/loadouts';
import { BESTIARY, BESTIARY_REWARD, type MobId } from '@/data/bestiary';
import {
  addWeapon, ascendWeaponRarity, autoEquipBestWeapons, FORGE_COST, rollWeapon, salvageUnusedWeapons, WEAPON_ASCEND_COST, WEAPON_CAPACITY,
  MAX_WEAPON_ENHANCE, weaponEnhanceCost, weaponLabel, salvageValue, shouldAutoSalvageWeapon, type AutoSalvageFilter,
  canLockWeaponAffix, reforgeWeaponAffixes, reforgeWeaponCost, weaponPowerScore, weaponRollQuality, WEAPON_RARITIES, type Weapon,
} from '@/data/weapons';
import { BOUNTIES, BOUNTY_CHEST, advanceBounties, canClaimBounty, canClaimBountyChest, freshBounties, type BountyId } from '@/data/bounties';
import { BOSS_BOUNTY_REWARD, canClaimBossBounty, getDailyBossBounty } from '@/data/bossBounty';
import { computePendingPrestigeMedals, PRESTIGE_RUN_CLEAR_INDEX } from '@/data/prestige';

export type UnitState = Progress['units'][string];
export const WALL_AEGIS_MS = 4000;
type DropPoint = { x: number; y: number };
type ActivitySummary = { claimedCount: number; gems: number; gold: number; shards: number; weapons: number };

export interface ActiveBuffBanner {
  id: string;
  heroId: string;
  title: string;
  color: string;
  expiresAt: number;
  pausedMs?: number;
  runes?: BuffRuneEffects;
}

export interface TowerGameState extends Progress {
  titleSplashOpen: boolean;
  dailyMutator: DailyMutator | null;
  activeStoryId: StoryId | null;
  storyReplay: boolean;
  openStory: (id?: StoryId) => boolean;
  closeStory: () => void;
  claimStoryReward: (id: StoryId) => boolean;
  claimAllStoryRewards: () => number;
  startDefense: () => void;
  refreshBounties: () => void;
  buyMarketOffer: (id: MarketOfferId) => boolean;
  buyAllGoldMarketOffers: () => number;
  runDailyRoutine: () => { activities: number; spunFreeWheel: boolean; marketBought: number };
  runDailyAndOptimize: () => {
    daily: { activities: number; spunFreeWheel: boolean; marketBought: number };
    optimize: { activities: number; unlockedUnits: number; gemsCombined: number; weaponsEnhanced: number };
  };
  spinSupplyWheel: (rng?: () => number) => (SupplyWheelPrize & { result: string }) | null;
  claimAllActivityRewards: () => ActivitySummary;
  claimAllEverything: () => { totalClaimed: number; gemsEarned: number; shardsEarned: number };
  claimBounty: (id: BountyId) => boolean;
  claimBountyChest: () => boolean;
  claimBossBounty: () => boolean;
  claimAllDailyBounties: () => number;
  claimEndlessMilestone: (wave: number) => boolean;
  claimAllEndlessMilestones: () => number;
  claimPassTier: (tier: number) => boolean;
  claimAllPassTiers: () => boolean;
  comboCount: number;
  comboExpiresAt: number;
  unitDamageLog: Record<string, number>;
  liveDps: number;
  buyMode: BuyMode;
  offline: ReturnType<typeof offlineReward>;
  tabAway: { hiddenAt: number; goldPerSec: number } | null;
  waveIndex: number; // 0..4 (4 dots + 1 boss skull)
  zombiesRemaining: number;
  eliteGemClaimed: boolean;
  bossHud?: {
    name: string;
    chapter: number;
    hp: number;
    maxHp: number;
    shieldHp: number;
    enraged: boolean;
    phase: 'idle' | 'charging' | 'surging' | 'weakened' | 'roaring' | 'meteor' | 'shielded' | 'shattered';
  };
  bossCutIn?: { chapter: number; startedAt: number };
  encounterBoss: (chapter: number) => void;
  claimBossCodex: (id: BossId) => boolean;
  encounterMob: (id: MobId) => void;
  claimBestiary: (id: MobId) => boolean;
  claimAllCodexRewards: () => number;
  upgradeRelic: (id: RelicId, currency: keyof typeof RELIC_COST) => boolean;
  upgradeCheapestRelic: () => boolean;
  upgradeAllAffordableRelics: () => number;
  upgradeCheapestUnit: () => boolean;
  upgradeAllAffordableUnits: (maxSteps?: number) => number;
  upgradeWallMax: () => number;
  unlockAllAffordableUnits: () => number;
  applyRecommendedSpecs: () => number;
  runFullOptimization: () => { activities: number; unlockedUnits: number; gemsCombined: number; weaponsEnhanced: number };
  notices: Notice[];
  toast: { message: string; portrait: 'whale_excited'; expiresAt: number } | null;
  advisorCooldowns: Partial<Record<Broadcast, number>>;
  broadcast: (event: Broadcast) => void;
  openDrop: (automatic: boolean, point?: DropPoint) => string;
  triggerFieldEvent: (id: FieldEventId) => boolean;
  pauseOverclock: (paused: boolean) => void;
  forgeWeapon: () => boolean;
  forgeWeaponBatch: (count?: number) => number;
  setAutoSalvageBelow: (filter: AutoSalvageFilter) => void;
  reforgeWeapon: (weaponId: string, currency: 'shard' | 'gem', lockedAffixIndex?: number | null) => boolean;
  smartReforgeWeapon: (weaponId: string, currency: 'shard' | 'gem', lockedAffixIndex?: number | null, maxTries?: number) => { tries: number; improved: boolean };
  enhanceWeapon: (weaponId: string) => boolean;
  enhanceWeaponMax: (weaponId: string) => number;
  enhanceAllEquippedWeapons: () => number;
  ascendWeapon: (weaponId: string) => boolean;
  ascendAllEquippedWeapons: () => number;
  equipWeapon: (id: string) => boolean;
  toggleWeaponLock: (weaponId: string) => boolean;
  salvageWeapon: (id: string) => boolean;
  autoEquipBestWeapons: () => boolean;
  saveBuildLoadout: (slotIndex: LoadoutSlot) => boolean;
  applyBuildLoadout: (slotIndex: LoadoutSlot) => boolean;
  applySmartArchetype: (archetypeId: ArchetypeId) => boolean;
  salvageUnusedWeapons: () => boolean;
  lockHighRarityWeapons: () => number;
  lockGodRollWeapons: (minPercent?: number) => number;
  unlockAllWeapons: () => number;
  cleanBagSafely: () => { locked: number; salvaged: boolean };
  grantGem: (type: GemType, tier?: GemTier, count?: number) => void;
  socketGem: (heroId: HeroId, type: GemType, tier: GemTier) => boolean;
  unsocketGem: (heroId: HeroId) => boolean;
  unsocketAllGems: () => number;
  combineGems: (type: GemType, tier: GemTier) => boolean;
  combineAllGems: () => number;
  craftRandomGem: () => boolean;
  craftGemBatch: (count?: number) => number;
  applyIdleFarmingPreset: () => void;
  applyHighFxCombatPreset: () => void;
  autoSocketBestGems: (mode?: 'dps' | 'gold') => number;
  optimizeAllGems: (mode?: 'dps' | 'gold') => { combined: number; equipped: number };
  upgradeCheapestSkill: () => boolean;
  upgradeAllAffordableSkills: () => number;
  upgradeAllAffordableTalents: () => number;
  enterEndless: () => void;
  trialActive: boolean;
  trialTimeLeft: number;
  trialDamage: number;
  trialDamageLog: Record<string, number>;
  trialPeakDps: number;
  trialSecondDamage: number;
  trialResult: TrialResult | null;
  trialCampaign: Pick<TowerGameState, 'ultimateEnergy' | 'skillCooldowns' | 'heroCooldowns' | 'activeBuffs' | 'dailyMutator'> | null;
  startDpsTrial: () => boolean;
  exitDpsTrial: () => void;
  tickDpsTrial: (dt: number) => void;
  addTrialDamage: (amount: number, source: string, critical?: boolean) => void;
  getCombatTime: () => number;
  battlePaused: boolean;
  battlePausedAt: number;
  toggleBattlePause: () => void;
  breachHp: number; // 20 / 20
  breachMaxHp: number;
  wallAegisUntil: number;
  skillCooldowns: Record<ActiveSkillDef['id'], number>; // expiresAt ms
  heroCooldowns: Record<HeroActiveBuffDef['id'], number>; // expiresAt ms
  activeBuffs: ActiveBuffBanner[];
  gameOver: boolean;
  engine: {
    onWeaponDrop?: (weapon: Weapon, point?: DropPoint) => void;
    onSkill?: (skillId: ActiveSkillDef['id']) => void;
    onHeroBuff?: (buffId: BuffId) => void;
    onWallAegis?: () => void;
    onUltimate?: () => void;
    onWallUpgraded?: () => void;
    onUnitsChanged?: () => void;
    onRestart?: () => void;
    onTrialChange?: (active: boolean) => void;
    onResetDamage?: () => void;
  };

  registerEngine: (engine: TowerGameState['engine']) => void;
  setThemeId: (id: Progress['themeId']) => boolean;
  setWallSkinId: (id: Progress['wallSkinId']) => boolean;
  cycleTheme: () => boolean;
  cycleWallSkin: () => boolean;
  equipTitle: (id: Progress['equippedTitleId']) => boolean;
  setSettings: (settings: Partial<Pick<Progress, 'graphicsQuality' | 'lowPowerMode' | 'damageNumberMode' | 'muted' | 'volume' | 'bgmEnabled' | 'bgmVolume' | 'bgmTrackMode' | 'hapticsEnabled' | 'advisorEnabled' | 'skipTitleSplash' | 'autoUpgradeEnabled'>>) => void;
  restoreProgress: (progress: Progress) => boolean;
  addUnitDamage: (damage: Record<string, number>) => void;
  resetDamageLog: () => void;
  setGameSpeed: (speed: Progress['gameSpeed']) => void;
  setAutoPickChips: (enabled: boolean) => void;
  pickChip: (id: ChipId) => boolean;
  skipTutorial: () => void;
  toggleAutoCast: () => void;
  setTargetPriority: (priority: TargetPriority) => void;
  cycleTargetPriority: () => void;
  setFormation: (id: FormationId) => void;
  cycleFormation: () => void;
  applyRecommendedTactics: () => { formationChanged: boolean; targetChanged: boolean };
  addChronicle: (entry: Omit<ChronicleEntry, 'date'> & { date?: string }) => void;
  activateGoldBoost: () => void;
  claimQuest: () => void;
  claimSupply: () => boolean;
  checkInDailyStreak: () => number;
  claimAchievement: (id: string) => boolean;
  claimAllAchievements: () => number;
  claimMedal: (id: MedalId) => boolean;
  claimAllChallengeMedals: () => number;
  claimMasteryTier: (percent: number) => boolean;
  claimAllMasteryTiers: () => number;
  claimWeaponCodexTier: (count: number) => boolean;
  addGoldAndKill: (gold: number | 'golden-raider', countKill?: boolean, isBoss?: boolean, point?: DropPoint, isElite?: boolean,
    attack?: Pick<ReturnType<typeof unitAttack>, 'killEnergy' | 'critKillGold'>, critical?: boolean) => number;
  restoreBreach: (amount?: number) => void;
  save: () => void;
  resume: (since: number) => void;
  setTabHidden: (hidden: boolean, dialogOpen?: boolean) => void;
  claimOffline: () => void;
  claimOfflineAndOptimize: () => void;
  setBuyMode: (mode: BuyMode) => void;
  upgradeSkill: (id: SkillId | BuffId) => void;
  upgradeTalent: (id: TalentId) => void;
  upgradeCheapestTalent: () => boolean;
  buyItem: (item: ShopItem) => void;
  teleport: (stage: number) => void;
  setWaveProgress: (waveIndex: number, zombiesRemaining: number) => void;
  setBossHud: (bossHud: TowerGameState['bossHud']) => void;
  advanceStage: (point?: DropPoint) => void;
  damageBreach: (amount?: number) => void;
  runAutoUpgrade: () => boolean;
  upgradeWall: (automatic?: boolean) => boolean;
  upgradeFacility: (id: FacilityId) => boolean;
  upgradeCheapestFacility: () => boolean;
  upgradeAllAffordableFacilities: () => number;
  resetVisualAudioSettings: () => void;
  recordLiveDps: (dps: number) => void;
  upgradeUnit: (unitId: string, automatic?: boolean) => boolean;
  selectHeroSpec: (unitId: UnitId, specId: string) => boolean;
  castUltimate: () => boolean;
  castSkill: (skillId: ActiveSkillDef['id']) => boolean;
  castHeroBuff: (heroBuffId: HeroActiveBuffDef['id']) => boolean;
  castAllReadySkills: () => number;
  getTotalDps: () => number;
  optimizeAndRetry: () => void;
  restartGame: () => void;
  executePrestige: () => boolean;
}

function combatBlocked(state: TowerGameState, allowPaused = false) {
  return (!allowPaused && state.battlePaused) || state.titleSplashOpen || state.activeStoryId || state.gameOver ||
    state.offline || state.chipOptions.length || state.trialResult;
}

const withoutOverclock = (buffs: ActiveBuffBanner[]) => buffs.filter(buff => buff.id !== AMMO_OVERCLOCK.id);

function totalDps(state: Progress, buffs: ActiveBuffBanner[] = [], mutator: DailyMutator | null = null, now = Date.now()) {
  const stats = combatStats(state.talentLevels, buffs, state.claimedAchievements, now, state.relicLevels,
    state.activeChips, state.units, state.equippedWeapons, mutator, state.claimedMasteryTiers, state.prestigeMedals,
    state.heroSpecs, state.claimedMedals, state.claimedWeaponCodexTiers, state.equippedGems, state.formationId);
  let total = 0;
  for (const def of UNIT_DEFS) {
    const unit = state.units[def.id];
    if (!unit.unlocked) continue;
    const attack = unitAttack(def, unit, stats);
    const expected = attack.damage + attack.critChance * (Math.round(attack.damage * attack.critDamage) - attack.damage);
    const sustainedDamage = expected * attack.corrosion * (1 + attack.burnDamage)
      / ((0.6 + 0.4 / attack.execute) * (1 - attack.executeThreshold));
    const coverage = def.splashRadius ? attack.splash / def.splashRadius : 1;
    total += sustainedDamage * coverage * (1 + attack.pierce) * attack.pellets * def.fireRate * unit.count * attack.rate;
  }
  return Math.round(total);
}

const rewardGold = (state: Progress, amount: number) =>
  Math.round(amount * goldMultiplier(state.talentLevels, undefined, state.equippedWeapons, state.prestigeMedals, undefined, state.equippedGems, state.streakDays));

export const canClaimBossCodex = (state: Progress, id: BossId) =>
  state.bossDefeatCounts[id] > 0 && !state.claimedBossCodex.includes(id);

export const canClaimBestiary = (state: Progress, id: MobId) =>
  state.encounteredMobs.includes(id) && !state.claimedBestiaryIds.includes(id);

export function computeTabAwayGold(elapsedSec: number, goldPerSec: number) {
  if (!Number.isFinite(elapsedSec) || elapsedSec < 120 || !Number.isFinite(goldPerSec) || goldPerSec <= 0) return 0;
  return Math.min(Number.MAX_SAFE_INTEGER, Math.floor(Math.min(elapsedSec, MAX_OFFLINE_SECONDS) * goldPerSec));
}

function offlineReward(state: Progress, savedAt: number) {
  const reward = calculateOfflineEarnings(savedAt, totalDps(state), state.stageIndex);
  if (!reward.seconds) return null;
  const { goldScale } = battleWave(state.stageIndex, 0, state.endlessWave);
  const estimatedKills = Math.floor(reward.gold / (10 * goldScale));
  return { ...reward, estimatedKills, gold: rewardGold(state, reward.gold) };
}

export function chestGold(state: TowerGameState) {
  return rewardGold(state, defenseGold(300, state.getTotalDps(), state.stageIndex));
}

export function flareGold(state: TowerGameState) {
  return Math.max(1, Math.round(chestGold(state) * 0.6));
}

export { comboBonus };
const COMBO_WINDOW = 4500;
const emptyCombo = { comboCount: 0, comboExpiresAt: 0 };
const emptyBoss = { bossHud: undefined, bossCutIn: undefined };
let comboTimer: ReturnType<typeof setTimeout> | undefined;

function resumeTimers(state: TowerGameState) {
  const resumed = { battlePaused: false, battlePausedAt: 0 };
  if (!state.battlePaused || state.trialActive) return resumed;
  const elapsed = Math.max(0, Date.now() - state.battlePausedAt);
  const shift = (expiry: number) => expiry > state.battlePausedAt ? expiry + elapsed : expiry;
  function shiftCooldowns<T extends Record<string, number>>(cooldowns: T) {
    return Object.fromEntries(Object.entries(cooldowns).map(([id, expiry]) => [id, shift(expiry)])) as T;
  }
  return {
    ...resumed,
    skillCooldowns: shiftCooldowns(state.skillCooldowns), heroCooldowns: shiftCooldowns(state.heroCooldowns),
    activeBuffs: state.activeBuffs.map(buff => ({ ...buff, expiresAt: shift(buff.expiresAt) })),
    wallAegisUntil: shift(state.wallAegisUntil), comboExpiresAt: shift(state.comboExpiresAt),
  };
}

function eligibleSpecs(units: Progress['units'], choices: Progress['heroSpecs']) {
  const specs: Progress['heroSpecs'] = {};
  for (const { id, heroId } of UNIT_DEFS) {
    const choice = activeSpec(units, choices, id);
    if (validSpec(heroId, choice)) specs[id] = choice;
  }
  return specs;
}

function supplyToast(message: string) {
  return { message, portrait: 'whale_excited' as const, expiresAt: Date.now() + 3000 };
}

function salvageRewards(state: Progress, weapons: Weapon[], message: string) {
  const { gold, shards } = salvageUnusedWeapons(weapons);
  return {
    gold: state.gold + gold, relicShards: state.relicShards + shards,
    toast: supplyToast(`${message} · +${gold} 金币 · +${shards} 遗物碎片`),
  };
}

export function cheapestTalentUpgrade(state: TowerGameState) {
  if (state.offline || state.trialCampaign) return null;
  let best: { def: TalentDef; cost: number } | null = null;
  for (const def of TALENT_DEFS) {
    const level = state.talentLevels[def.id];
    if (level >= MAX_TALENT_LEVEL) continue;
    const cost = talentUpgradeCost(def, level);
    if (cost <= state[def.currency] && (!best || cost < best.cost)) best = { def, cost };
  }
  return best;
}

export function cheapestFacilityUpgrade(state: TowerGameState) {
  if (state.offline || state.trialCampaign) return null;
  let best: { def: typeof FACILITY_DEFS[number]; cost: number } | null = null;
  for (const def of FACILITY_DEFS) {
    const level = state.facilityLevels[def.id];
    if (level >= def.maxLevel) continue;
    const cost = facilityUpgradeCost(def, level);
    if (cost <= state.gold && (!best || cost < best.cost)) best = { def, cost };
  }
  return best;
}

export function cheapestSkillUpgrade(state: TowerGameState) {
  if (state.offline || state.trialCampaign) return null;
  let best: { id: SkillId | BuffId; name: string; cost: number } | null = null;
  for (const skill of ACTIVE_SKILLS) {
    const level = state.skillLevels[skill.id];
    if (level >= MAX_SKILL_LEVEL) continue;
    const cost = skillUpgradeCost(level);
    if (cost <= state.gems && (!best || cost < best.cost)) best = { id: skill.id, name: skill.name, cost };
  }
  for (const buff of HERO_BUFF_SKILLS) {
    const level = state.heroBuffLevels[buff.id];
    if (level >= MAX_SKILL_LEVEL) continue;
    const cost = skillUpgradeCost(level);
    if (cost <= state.gems && (!best || cost < best.cost)) best = { id: buff.id, name: buff.buffTitle, cost };
  }
  return best;
}

export function cheapestRelicUpgrade(state: TowerGameState) {
  if (state.offline || state.trialCampaign || state.relicShards < RELIC_COST.shards) return null;
  let best: { def: typeof RELIC_DEFS[number]; level: number; cost: number } | null = null;
  for (const def of RELIC_DEFS) {
    const level = state.relicLevels[def.id];
    if (level >= MAX_RELIC_LEVEL) continue;
    if (!best || level < best.level) best = { def, level, cost: RELIC_COST.shards };
  }
  return best;
}

export function cheapestUnitUpgrade(state: TowerGameState) {
  if (state.offline || state.trialCampaign) return null;
  let best: { def: typeof UNIT_DEFS[number]; cost: number } | null = null;
  for (const def of UNIT_DEFS) {
    const unit = state.units[def.id];
    if (!unit?.unlocked) continue;
    const cost = computeBulkUnitUpgrade(def, unit.level, state.gold, 1).cost;
    if (cost <= state.gold && (!best || cost < best.cost)) best = { def, cost };
  }
  return best;
}

function findWeapon(state: Progress, id: string) {
  return Object.values(state.equippedWeapons).find(item => item?.id === id) ?? state.weaponInventory.find(item => item.id === id);
}

function replaceWeapon(state: Progress, weapon: Weapon) {
  return state.equippedWeapons[weapon.heroId]?.id === weapon.id
    ? { equippedWeapons: { ...state.equippedWeapons, [weapon.heroId]: weapon } }
    : { weaponInventory: state.weaponInventory.map(item => item.id === weapon.id ? weapon : item) };
}

function weaponReward(state: Progress, weapon: Weapon, forged = false) {
  const { weaponInventory, salvaged } = addWeapon(state, weapon);
  const forgedName = `锻造获得 ${WEAPON_RARITIES[weapon.rarity].label}·${weapon.name}`;
  const rewards = salvaged ? salvageRewards(state, [salvaged],
    `${forged ? `${forgedName} · ` : ''}背包已满，自动分解${salvaged.name}`) : {};
  return { weaponInventory, discoveredWeaponKeys: discoverWeapon(state.discoveredWeaponKeys, weapon),
    ...(forged && { gems: state.gems - FORGE_COST, toast: supplyToast(forgedName) }), ...rewards };
}

function grantWeaponDrop(state: TowerGameState, set: (patch: Partial<TowerGameState>) => void, weapon: Weapon, point?: DropPoint) {
  if (shouldAutoSalvageWeapon(weapon, state.autoSalvageBelow, !!state.equippedWeapons[weapon.heroId])) {
    const { gold, shards } = salvageValue(weapon);
    set({ gold: state.gold + gold, relicShards: state.relicShards + shards,
      discoveredWeaponKeys: discoverWeapon(state.discoveredWeaponKeys, weapon),
      toast: supplyToast(`♻️ 自动分解 ${weapon.name}：+${gold}金`) });
    state.save();
    return;
  }
  set(weaponReward(state, weapon));
  if (weapon.rarity === 'legendary') triggerHaptic('heavy');
  state.engine.onWeaponDrop?.(weapon, point);
}

function earnPassXp(state: Progress, source: keyof typeof PASS_XP) {
  return Math.min(MAX_PASS_XP, state.passXp + PASS_XP[source]);
}

function collectiblePassTiers(state: Progress, passXp: number, tier?: number) {
  let slots = WEAPON_CAPACITY - state.weaponInventory.length;
  return getClaimablePassTiers(passXp, state.claimedPassTiers).filter(reward => {
    if (tier !== undefined && tier !== reward.tier) return false;
    if (!reward.weapon) return true;
    if (slots <= 0) return false;
    slots--;
    return true;
  });
}

function passRewards(state: Progress, tiers: ReturnType<typeof collectiblePassTiers>) {
  let { gold, gems, relicShards, weaponInventory, discoveredWeaponKeys } = state;
  const claimedPassTiers = [...state.claimedPassTiers];
  const weapons: string[] = [];
  for (const reward of tiers) {
    if (reward.weapon) {
      const weapon = rollWeapon({ stageIndex: state.stageIndex, endlessWave: state.endlessWave, minRarity: reward.weapon });
      weaponInventory = addWeapon({ equippedWeapons: state.equippedWeapons, weaponInventory }, weapon).weaponInventory;
      discoveredWeaponKeys = discoverWeapon(discoveredWeaponKeys, weapon);
      weapons.push(`${WEAPON_RARITIES[weapon.rarity].label}·${weapon.name}`);
    }
    gold += reward.gold ?? 0;
    gems += reward.gems ?? 0;
    relicShards += reward.shards ?? 0;
    claimedPassTiers.push(reward.tier);
  }
  return { patch: { gold, gems, relicShards, weaponInventory, discoveredWeaponKeys, claimedPassTiers }, weapons };
}

function claimPassRewards(state: TowerGameState, set: (patch: Partial<TowerGameState>) => void, tier?: number) {
  if (state.offline) return false;
  const tiers = collectiblePassTiers(state, state.passXp, tier);
  if (!tiers.length) return false;
  const { patch, weapons } = passRewards(state, tiers);
  set({ ...patch, toast: supplyToast([`战令领取 ${tiers.length} 档`, ...weapons].join(' · ')) });
  playSfx(weapons.length ? 'level' : 'coin');
  return true;
}

function weaponCodexRewards(state: Progress, count?: number) {
  const tiers = getWeaponCodex(state).tiers.filter(tier => tier.claimable && (count === undefined || tier.count === count));
  return { claimedCount: tiers.length, patch: {
    claimedWeaponCodexTiers: [...state.claimedWeaponCodexTiers, ...tiers.map(tier => tier.count)],
    gems: tiers.reduce((sum, tier) => sum + tier.gems, state.gems),
    relicShards: tiers.reduce((sum, tier) => sum + tier.shards, state.relicShards),
  } };
}

export function getActivityPlan(state: Progress, today: string) {
  const supply = canClaimSupply(state, today) ? DAILY_SUPPLY_DAYS[state.claimedSupplyDays] : null;
  const bounties = BOUNTIES.filter(({ id }) => canClaimBounty(state, id));
  const claimedBounties = [...state.claimedBounties, ...bounties.map(item => item.id)];
  const chest = canClaimBountyChest({ ...state, claimedBounties });
  const bossBounty = canClaimBossBounty(state, today);
  const endlessMilestones = getClaimableEndlessMilestones(state.bestEndlessWave, state.claimedEndlessMilestones);
  const passXp = Math.min(MAX_PASS_XP, state.passXp + bounties.length * PASS_XP.bounty);
  const tiers = collectiblePassTiers(state, passXp);
  const achievements = ACHIEVEMENT_DEFS.filter(def => !state.claimedAchievements.includes(def.id) && achievementProgress(state, def) >= def.target);
  const claimedAchievements = [...state.claimedAchievements, ...achievements.map(item => item.id)];
  const mastery = getCollectionMastery({ ...state, claimedAchievements }).tiers.filter(tier => tier.claimable);
  const codex = weaponCodexRewards(state);
  const bosses = BOSS_DEFS.filter(({ id }) => canClaimBossCodex(state, id));
  const mobs = BESTIARY.filter(({ id }) => canClaimBestiary(state, id));
  const claimedCount = Number(!!supply) + bounties.length + Number(chest) + Number(bossBounty) + endlessMilestones.length + tiers.length + achievements.length
    + mastery.length + bosses.length + mobs.length + codex.claimedCount;
  return { claimedCount, tiers, supply, bossBounty, endlessMilestones, patch: {
    claimedBounties, claimedBountyChest: state.claimedBountyChest || chest, passXp, claimedAchievements,
    bossBountyClaimed: state.bossBountyClaimed || bossBounty,
    claimedEndlessMilestones: [...state.claimedEndlessMilestones, ...endlessMilestones.map(m => m.wave)],
    claimedSupplyDays: state.claimedSupplyDays + Number(!!supply), lastSupplyDate: supply ? today : state.lastSupplyDate,
    claimedMasteryTiers: [...state.claimedMasteryTiers, ...mastery.map(item => item.percent)],
    claimedWeaponCodexTiers: codex.patch.claimedWeaponCodexTiers,
    claimedBossCodex: [...state.claimedBossCodex, ...bosses.map(item => item.id)],
    claimedBestiaryIds: [...state.claimedBestiaryIds, ...mobs.map(item => item.id)],
    gold: bounties.reduce((sum, item) => sum + item.gold, state.gold + (supply?.gold ?? 0)),
    gems: [...bounties, ...achievements, ...mastery, ...endlessMilestones].reduce((sum, item) => sum + item.gems, codex.patch.gems)
      + (supply?.gems ?? 0) + (chest ? BOUNTY_CHEST.gems : 0) + (bossBounty ? BOSS_BOUNTY_REWARD.gems : 0)
      + bosses.length * CODEX_REWARD + mobs.length * BESTIARY_REWARD,
    relicShards: [...mastery, ...endlessMilestones].reduce((sum, item) => sum + item.shards, codex.patch.relicShards)
      + (chest ? BOUNTY_CHEST.relicShards : 0) + (bossBounty ? BOSS_BOUNTY_REWARD.shards : 0),
  } };
}

function tutorialUpdate(state: Progress, event: 'cast' | 'skip') {
  const { tutorialDone, rewardGems } = advanceTutorial(state, event);
  if (!rewardGems) return { tutorialDone };
  return {
    tutorialDone, gems: state.gems + rewardGems,
    toast: supplyToast(`指引完成！新手军备津贴 +${rewardGems} 💎`),
  };
}

function applyChip(state: TowerGameState, id: ChipId, automatic: boolean) {
  const chip = chipById(id);
  const breachMaxHp = state.breachMaxHp + (chip.effects.wallHp ?? 0);
  return {
    activeChips: [...state.activeChips, id], chipOptions: [],
    breachMaxHp, breachHp: Math.min(breachMaxHp, state.breachHp + (chip.repair ?? 0)),
    gems: state.gems + (chip.gems ?? 0),
    toast: supplyToast(`${automatic ? '自动装配' : '已装配'} ${chip.icon} ${chip.name} · ${chip.description}`),
  };
}

function battleMaxHp(state: Progress) {
  return maxBreach(state.talentLevels, state.relicLevels) + chipBonuses(state.activeChips).wallHp;
}

function emptyTrial() {
  return {
    liveDps: 0,
    trialActive: false, trialTimeLeft: 0, trialDamage: 0, trialDamageLog: {},
    trialPeakDps: 0, trialSecondDamage: 0, trialResult: null, trialCampaign: null,
  };
}

function freshSkills() {
  return {
    skillCooldowns: { missile: 0, lightning: 0, barrage: 0 },
    heroCooldowns: { yanxiong: 0, laosi: 0, laopeng: 0 },
    activeBuffs: [],
  };
}

function finishEndlessRun(state: TowerGameState) {
  if (state.endlessWave < 1 || state.gameOver) return state.endlessHall;
  const date = localDateKey();
  return recordEndlessHallEntry(state.endlessHall, {
    wave: state.endlessWave, date, kills: state.runKills,
    mvpHeroId: calculateMvp(state.runDamageLog)?.heroId ?? UNIT_DEFS[0].heroId,
    mutatorName: (state.dailyMutator ?? getDailyMutator(date)).name,
  });
}

function initialBattle(progress: Progress) {
  const maxHp = battleMaxHp(progress);
  return {
    ...progress,
    battlePaused: false, battlePausedAt: 0,
    dailyMutator: progress.endlessWave ? getDailyMutator(localDateKey()) : null,
    activeStoryId: null,
    storyReplay: false,
    ...emptyCombo,
    toast: null,
    notices: [],
    advisorCooldowns: {},
    unitDamageLog: {},
    offline: null,
    tabAway: null,
    buyMode: 1 as const,
    waveIndex: 0,
    zombiesRemaining: 45,
    eliteGemClaimed: false,
    ...emptyBoss,
    breachHp: maxHp,
    breachMaxHp: maxHp,
    wallAegisUntil: 0,
    ...freshSkills(),
    ...emptyTrial(),
    gameOver: false,
  };
}

const { savedAt, ...progress } = loadGame();
export const useTowerStore = create<TowerGameState>((set, get) => ({
  ...initialBattle(progress),
  titleSplashOpen: !progress.skipTitleSplash,
  offline: offlineReward(progress, savedAt),
  engine: {},

  startDefense: () => {
    if (!get().titleSplashOpen) return;
    get().claimOffline();
    set({ titleSplashOpen: false });
  },
  openStory: id => {
    const state = get();
    if (state.titleSplashOpen || state.offline || state.activeStoryId || state.trialCampaign) return false;
    const comic = id ? STORY_COMICS.find(entry => entry.id === id) : nextStory(state);
    if (!comic || !storyUnlocked(state, comic)) return false;
    set({
      activeStoryId: comic.id, storyReplay: !!id,
      seenStoryIds: state.seenStoryIds.includes(comic.id) ? state.seenStoryIds : [...state.seenStoryIds, comic.id],
    });
    return true;
  },
  closeStory: () => set({ activeStoryId: null, storyReplay: false }),
  claimStoryReward: id => {
    const state = get();
    const comic = STORY_COMICS.find(entry => entry.id === id);
    if (state.offline || !comic || !storyUnlocked(state, comic) || state.claimedStoryRewards.includes(id)) return false;
    set({ gems: state.gems + comic.reward, claimedStoryRewards: [...state.claimedStoryRewards, id] });
    return true;
  },
  claimAllStoryRewards: () => {
    let claimed = 0;
    for (const comic of STORY_COMICS) {
      if (get().claimStoryReward(comic.id)) claimed += 1;
    }
    return claimed;
  },
  registerEngine: (engine) => set({ engine }),
  setThemeId: themeId => {
    if (!isThemeUnlocked(themeId, get())) return false;
    set({ themeId });
    return true;
  },
  setWallSkinId: wallSkinId => {
    if (!isWallSkinUnlocked(wallSkinId, get())) return false;
    set({ wallSkinId });
    return true;
  },
  cycleTheme: () => {
    const state = get();
    const unlocked = THEMES.filter(t => isThemeUnlocked(t.id, state));
    if (unlocked.length <= 1) return false;
    const idx = unlocked.findIndex(t => t.id === state.themeId);
    const next = unlocked[(idx + 1) % unlocked.length];
    set({ themeId: next.id, toast: supplyToast(`🎨 战地主题已切换：${next.name}`) });
    return true;
  },
  cycleWallSkin: () => {
    const state = get();
    const unlocked = WALL_SKINS.filter(s => isWallSkinUnlocked(s.id, state));
    if (unlocked.length <= 1) return false;
    const idx = unlocked.findIndex(s => s.id === state.wallSkinId);
    const next = unlocked[(idx + 1) % unlocked.length];
    set({ wallSkinId: next.id, toast: supplyToast(`🏗️ 高楼涂装已切换：${next.name}`) });
    return true;
  },
  equipTitle: equippedTitleId => {
    if (!getUnlockedTitles(get()).some(title => title.id === equippedTitleId)) return false;
    set({ equippedTitleId });
    return true;
  },
  setSettings: (settings) => set(settings.advisorEnabled === false ? { ...settings, notices: [] } : settings),
  broadcast: (event) => {
    const { advisorEnabled, advisorCooldowns, notices } = get();
    const now = Date.now();
    if (!advisorEnabled || now < (advisorCooldowns[event] ?? 0)) return;
    const cooldown = event === 'aegis' ? 0 : event === 'critical' ? 30_000 : event.startsWith('combo') ? 15_000 : 5000;
    set({ notices: scheduleNotice(notices, event, now), advisorCooldowns: { ...advisorCooldowns, [event]: now + cooldown } });
  },
  restoreProgress: (next) => {
    if (get().trialCampaign || !saveGame(next)) return false;
    clearTimeout(comboTimer);
    set(initialBattle(next));
    get().engine.onRestart?.();
    return true;
  },
  addUnitDamage: (damage) => {
    const unitDamageLog = { ...get().unitDamageLog };
    const runDamageLog = { ...get().runDamageLog };
    for (const [id, amount] of Object.entries(damage)) {
      unitDamageLog[id] = (unitDamageLog[id] ?? 0) + amount;
      runDamageLog[id] = (runDamageLog[id] ?? 0) + amount;
    }
    set({ unitDamageLog, runDamageLog });
  },
  resetDamageLog: () => {
    get().engine.onResetDamage?.();
    set({ unitDamageLog: {} });
  },
  save: () => {
    if (!get().offline) saveGame(get());
  },
  resume: (since) => {
    get().refreshBounties();
    if (!get().offline) set({ offline: offlineReward(get(), since) });
  },
  setTabHidden: (hidden, dialogOpen = false) => {
    const state = get();
    const { tabAway } = state;
    if (hidden === !!tabAway) return;
    const active = !dialogOpen && !combatBlocked(state) && !state.trialActive && !state.trialCampaign && !nextStory(state);
    if (!tabAway) {
      const goldPerSec = active ? defenseGoldRate(totalDps(state), state.stageIndex) : 0;
      set({ tabAway: { hiddenAt: Date.now(), goldPerSec } });
      state.pauseOverclock(true);
    } else {
      const base = active ? computeTabAwayGold((Date.now() - tabAway.hiddenAt) / 1000, tabAway.goldPerSec) : 0;
      const gold = Math.min(Number.MAX_SAFE_INTEGER - state.gold, rewardGold(state, base));
      set({ tabAway: null, ...(gold > 0 && {
        gold: state.gold + gold,
        toast: supplyToast(`🐋 欢迎回来！后台挂机收获 +${gold} 金币`),
      }) });
      state.refreshBounties();
    }
    get().save();
  },
  claimOffline: () => {
    const { offline, gold, gems } = get();
    if (!offline) return;
    set({ gold: gold + offline.gold, gems: gems + offline.gems, offline: null });
    get().broadcast('offline');
  },
  claimOfflineAndOptimize: () => {
    if (!get().offline) return;
    get().claimOffline();
    get().runDailyAndOptimize();
  },
  setBuyMode: (buyMode) => set({ buyMode }),
  setGameSpeed: (gameSpeed) => set({ gameSpeed }),
  toggleBattlePause: () => {
    const state = get();
    if (!state.battlePaused) {
      if (combatBlocked(state)) return;
      if (!state.trialActive) clearTimeout(comboTimer);
      set({ battlePaused: true, battlePausedAt: Date.now() });
      return;
    }
    const remaining = state.comboExpiresAt - state.battlePausedAt;
    if (!state.trialActive && remaining > 0) comboTimer = setTimeout(() => set(emptyCombo), remaining);
    set(resumeTimers(state));
  },
  setAutoPickChips: (autoPickChips) => {
    const state = get();
    const pick = autoPickChips && state.chipOptions.length
      ? applyChip(state, pickBestChip(state.chipOptions), true) : {};
    set({ autoPickChips, ...pick });
  },
  pickChip: (id) => {
    const state = get();
    if (!state.chipOptions.includes(id)) return false;
    set(applyChip(state, id, false));
    return true;
  },
  skipTutorial: () => set(tutorialUpdate(get(), 'skip')),
  toggleAutoCast: () => set((s) => ({ autoCast: !s.autoCast })),
  setTargetPriority: targetPriority => {
    const mode = TARGET_PRIORITIES.find(item => item.id === targetPriority);
    if (mode) set({ targetPriority, toast: supplyToast(`小队索敌 · ${mode.name}`) });
  },
  cycleTargetPriority: () => {
    const state = get();
    const index = TARGET_PRIORITIES.findIndex(mode => mode.id === state.targetPriority);
    state.setTargetPriority(TARGET_PRIORITIES[(index + 1) % TARGET_PRIORITIES.length].id);
  },
  setFormation: (formationId) => {
    const def = getFormationDef(formationId);
    const banter = pickFormationBanter(def.id);
    set({ formationId: def.id, toast: supplyToast(`${def.icon} ${def.name} · ${banter.line}`) });
  },
  cycleFormation: () => {
    const state = get();
    state.setFormation(nextFormationId(state.formationId));
  },
  applyRecommendedTactics: () => {
    const state = get();
    const wp = getStageWaveProgress(state.waveIndex, state.endlessWave);
    const recForm = recommendFormation({
      breachHp: state.breachHp,
      breachMaxHp: state.breachMaxHp,
      isBossWave: wp.isBossWave,
      trialActive: state.trialActive,
    });
    const recTarget = recommendTargetPriority({
      isBossWave: wp.isBossWave,
      stageIndex: state.stageIndex,
      endlessWave: state.endlessWave,
    });
    const formationChanged = state.formationId !== recForm.id;
    const targetChanged = !state.trialActive && state.targetPriority !== recTarget.id;
    if (formationChanged) state.setFormation(recForm.id);
    if (targetChanged) get().setTargetPriority(recTarget.id);
    if (formationChanged || targetChanged) {
      const fDef = getFormationDef(recForm.id);
      const tDef = TARGET_PRIORITIES.find(item => item.id === recTarget.id)!;
      set({
        toast: supplyToast(`🧠 智能战术就位：${fDef.icon}${fDef.shortName}${!state.trialActive ? ` · ${tDef.pill}` : ''}`),
      });
    }
    return { formationChanged, targetChanged };
  },
  addChronicle: (entry) => {
    const state = get();
    const full: ChronicleEntry = { ...entry, date: entry.date ?? localDateKey() };
    const next = recordChronicleEntry(state.chronicle, full);
    if (next.length !== state.chronicle.length) set({ chronicle: next });
  },
  activateGoldBoost: () => {
    const now = Date.now();
    if (get().goldBoostUntil <= now) set({ goldBoostUntil: now + 180_000 });
  },

  claimQuest: () => {
    const s = get();
    if (s.questKills < s.questTarget) return;
    set({
      gems: s.gems + 6,
      gold: s.gold + rewardGold(s, 150 * (s.stageIndex + 1)),
      questKills: 0,
      questTarget: Math.round(s.questTarget * 1.4),
    });
  },

  refreshBounties: () => {
    const today = localDateKey();
    const dailyMutator = get().endlessWave && !get().trialCampaign ? getDailyMutator(today) : null;
    if (get().dailyMutator !== dailyMutator) set({ dailyMutator });
    if (get().dailyBountyDate !== today) set(freshBounties(today));
    if (get().dailyMarketDate !== today) set({ dailyMarketDate: today, claimedMarketIds: [] });
    if (get().wheelDate !== today) set(freshSupplyWheel(today));
  },
  spinSupplyWheel: (rng) => {
    get().refreshBounties();
    const state = get();
    const paid = state.freeSpinUsed;
    if (state.offline || state.trialCampaign || (paid && (state.paidSpinsToday >= WHEEL_MAX_PAID_SPINS || state.gems < WHEEL_PAID_COST))) return null;
    const prize = rollSupplyWheel(rng);
    const gems = state.gems - (paid ? WHEEL_PAID_COST : 0);
    const spin = { freeSpinUsed: true, paidSpinsToday: state.paidSpinsToday + Number(paid), gems };
    let result: string;
    if (prize.id === 'gold-bag') {
      const gold = 220 + 80 * state.highestStageIndex;
      set({ ...spin, gold: state.gold + gold });
      result = `战备金 +${gold}`;
    } else if ('gems' in prize) {
      set({ ...spin, gems: gems + prize.gems });
      result = `晶钻 +${prize.gems}`;
    } else if ('shards' in prize) {
      set({ ...spin, relicShards: state.relicShards + prize.shards });
      result = `遗物碎片 +${prize.shards}`;
    } else if ('minRarity' in prize) {
      const weapon = rollWeapon({ stageIndex: state.stageIndex, endlessWave: state.endlessWave, minRarity: prize.minRarity });
      set({ ...spin, ...weaponReward(state, weapon) });
      result = `${WEAPON_RARITIES[weapon.rarity].label}·${weapon.name}`;
    } else {
      set({ ...spin, goldBoostUntil: Math.max(Date.now(), state.goldBoostUntil) + 180_000 });
      result = '双倍金币 +3 分钟';
    }
    return { ...prize, result };
  },
  buyMarketOffer: (id) => {
    get().refreshBounties();
    const state = get();
    const offer = getDailyMarketOffers(state.dailyMarketDate, state.highestStageIndex).find(item => item.id === id);
    if (!offer || state.offline || state.trialCampaign || state.claimedMarketIds.includes(id)
      || state[offer.currency] < offer.cost) return false;
    const claimedMarketIds = [...state.claimedMarketIds, id];
    if (offer.id === 'exchange') {
      set({ claimedMarketIds, gold: state.gold - offer.cost, gems: state.gems + offer.gems,
        toast: supplyToast(`黑市兑换 · +${offer.gems} 💎`) });
    } else if (offer.id === 'shard') {
      set({ claimedMarketIds, gems: state.gems - offer.cost, relicShards: state.relicShards + 1,
        toast: supplyToast('黑市特惠 · 遗物碎片 +1') });
    } else {
      if (state.weaponInventory.length >= WEAPON_CAPACITY) return false;
      const weapon = rollWeapon({ stageIndex: state.stageIndex, endlessWave: state.endlessWave, minRarity: 'epic' });
      set({ ...weaponReward(state, weapon), claimedMarketIds, gems: state.gems - offer.cost,
        toast: supplyToast(`黑市开箱 · ${WEAPON_RARITIES[weapon.rarity].label}·${weapon.name}`) });
    }
    playSfx(offer.id === 'crate' ? 'level' : 'coin');
    return true;
  },
  buyAllGoldMarketOffers: () => {
    get().refreshBounties();
    const state = get();
    const offers = getDailyMarketOffers(state.dailyMarketDate, state.highestStageIndex)
      .filter(offer => offer.currency === 'gold' && !state.claimedMarketIds.includes(offer.id));
    let bought = 0;
    for (const offer of offers) {
      if (get().buyMarketOffer(offer.id)) bought++;
    }
    return bought;
  },
  runDailyRoutine: () => {
    const state = get();
    if (state.offline || state.trialCampaign) {
      return { activities: 0, spunFreeWheel: false, marketBought: 0 };
    }
    state.checkInDailyStreak();
    const activities = get().claimAllActivityRewards().claimedCount;
    const cur = get();
    const today = localDateKey();
    let spunFreeWheel = false;
    if (cur.wheelDate !== today || !cur.freeSpinUsed) {
      spunFreeWheel = Boolean(cur.spinSupplyWheel());
    }
    const marketBought = get().buyAllGoldMarketOffers();
    if (activities > 0 || spunFreeWheel || marketBought > 0) {
      set({
        toast: supplyToast(`📋 今日免费日课完成！领奖${activities}${spunFreeWheel ? ' · 免费转盘✓' : ''}${marketBought ? ` · 黑市×${marketBought}` : ''}`),
      });
      playSfx('level');
    }
    return { activities, spunFreeWheel, marketBought };
  },
  runDailyAndOptimize: () => {
    const daily = get().runDailyRoutine();
    const optimize = get().runFullOptimization();
    const totalActions =
      daily.activities +
      (daily.spunFreeWheel ? 1 : 0) +
      daily.marketBought +
      optimize.unlockedUnits +
      optimize.gemsCombined +
      optimize.weaponsEnhanced;
    if (totalActions > 0) {
      set({
        toast: supplyToast(
          `🚀 开机全托管完成！日课${daily.activities + (daily.spunFreeWheel ? 1 : 0) + daily.marketBought}项 · 战力强化${optimize.unlockedUnits + optimize.gemsCombined + optimize.weaponsEnhanced}项`,
        ),
      });
      playSfx('level');
    }
    return { daily, optimize };
  },
  claimBounty: (id) => {
    get().refreshBounties();
    const state = get();
    const reward = BOUNTIES.find(def => def.id === id);
    if (state.offline || !reward || !canClaimBounty(state, id)) return false;
    set({
      gold: state.gold + reward.gold, gems: state.gems + reward.gems,
      passXp: earnPassXp(state, 'bounty'),
      claimedBounties: [...state.claimedBounties, id],
    });
    return true;
  },
  claimBountyChest: () => {
    get().refreshBounties();
    const state = get();
    if (state.offline || !canClaimBountyChest(state)) return false;
    set({
      claimedBountyChest: true, gems: state.gems + BOUNTY_CHEST.gems,
      relicShards: state.relicShards + BOUNTY_CHEST.relicShards,
    });
    return true;
  },
  claimAllDailyBounties: () => {
    let claimed = 0;
    for (const def of BOUNTIES) {
      if (get().claimBounty(def.id)) claimed += 1;
    }
    if (get().claimBountyChest()) claimed += 1;
    if (get().claimBossBounty()) claimed += 1;
    return claimed;
  },

  claimPassTier: tier => Number.isInteger(tier) && claimPassRewards(get(), set, tier),
  claimAllPassTiers: () => claimPassRewards(get(), set),
  claimBossBounty: () => {
    const state = get();
    const today = localDateKey();
    if (state.offline || !canClaimBossBounty(state, today)) return false;
    const gemType = rollRandomGemType();
    const key = getGemKey(gemType, BOSS_BOUNTY_REWARD.gemTier);
    set({
      bossBountyClaimed: true,
      gems: state.gems + BOSS_BOUNTY_REWARD.gems,
      relicShards: state.relicShards + BOSS_BOUNTY_REWARD.shards,
      gemInventory: { ...state.gemInventory, [key]: (state.gemInventory[key] ?? 0) + 1 },
      toast: supplyToast(`🎯 今日首领悬赏领奖！+${BOSS_BOUNTY_REWARD.gems}💎 +${BOSS_BOUNTY_REWARD.shards}碎片 · ${formatGemLabel(gemType, BOSS_BOUNTY_REWARD.gemTier)}`),
    });
    playSfx('level');
    return true;
  },

  claimEndlessMilestone: (wave) => {
    const state = get();
    const def = ENDLESS_MILESTONES.find(m => m.wave === wave);
    if (state.offline || !def || state.bestEndlessWave < def.wave || state.claimedEndlessMilestones.includes(def.wave)) return false;
    const key = getGemKey(def.gemReward.type, def.gemReward.tier);
    set({
      claimedEndlessMilestones: [...state.claimedEndlessMilestones, def.wave],
      gems: state.gems + def.gems,
      relicShards: state.relicShards + def.shards,
      gemInventory: { ...state.gemInventory, [key]: (state.gemInventory[key] ?? 0) + 1 },
      toast: supplyToast(`🏆 领取深渊第 ${def.wave} 波里程碑！+${def.gems}💎 +${def.shards}碎片 · ${formatGemLabel(def.gemReward.type, def.gemReward.tier)}`),
    });
    playSfx('level');
    return true;
  },
  claimAllEndlessMilestones: () => {
    let claimed = 0;
    for (const def of ENDLESS_MILESTONES) {
      if (get().claimEndlessMilestone(def.wave)) claimed += 1;
    }
    return claimed;
  },
  claimAllEverything: () => {
    const before = get();
    if (before.offline || before.trialCampaign) {
      return { totalClaimed: 0, gemsEarned: 0, shardsEarned: 0 };
    }
    const gemsBefore = before.gems;
    const shardsBefore = before.relicShards;
    const activity = get().claimAllActivityRewards().claimedCount;
    const medals = get().claimAllChallengeMedals();
    const stories = get().claimAllStoryRewards();
    const totalClaimed = activity + medals + stories;
    const after = get();
    const gemsEarned = Math.max(0, after.gems - gemsBefore);
    const shardsEarned = Math.max(0, after.relicShards - shardsBefore);
    if (totalClaimed > 0) {
      set({
        toast: supplyToast(`🎁 全游奖励一网打尽！共领 ${totalClaimed} 项 · +${gemsEarned}💎${shardsEarned > 0 ? ` +${shardsEarned}◆` : ''}`),
      });
      playSfx('level');
    }
    return { totalClaimed, gemsEarned, shardsEarned };
  },

  claimAllActivityRewards: () => {
    get().refreshBounties();
    const state = get();
    const empty = { claimedCount: 0, gems: 0, gold: 0, shards: 0, weapons: 0 };
    if (state.offline || state.trialCampaign) return empty;
    const { claimedCount, supply, tiers, bossBounty, endlessMilestones, patch } = getActivityPlan(state, localDateKey());
    if (!claimedCount) return empty;
    const pass = passRewards({ ...state, ...patch }, tiers);
    const unlocked = weaponCodexRewards({ ...state, ...patch, ...pass.patch });
    const total = claimedCount + unlocked.claimedCount;
    set({ ...patch, ...pass.patch, ...unlocked.patch, toast: supplyToast(`⚡ 已一键领取 ${total} 项奖励！`) });
    if (bossBounty) get().grantGem(rollRandomGemType(), BOSS_BOUNTY_REWARD.gemTier, 1);
    for (const m of endlessMilestones) get().grantGem(m.gemReward.type, m.gemReward.tier, 1);
    if (supply) state.broadcast('daily');
    playSfx(pass.weapons.length ? 'level' : 'coin');
    return { claimedCount: total, gems: unlocked.patch.gems - state.gems, gold: pass.patch.gold - state.gold,
      shards: unlocked.patch.relicShards - state.relicShards, weapons: pass.weapons.length };
  },

  claimSupply: () => {
    const state = get();
    const today = localDateKey();
    if (state.offline || !canClaimSupply(state, today)) return false;
    const reward = DAILY_SUPPLY_DAYS[state.claimedSupplyDays];
    const streak = advanceDailyStreak(state.lastStreakDate, state.streakDays, today);
    set({
      gold: state.gold + reward.gold, gems: state.gems + reward.gems,
      claimedSupplyDays: state.claimedSupplyDays + 1, lastSupplyDate: today,
      streakDays: streak.streakDays, lastStreakDate: streak.lastStreakDate,
    });
    state.broadcast('daily');
    return true;
  },

  checkInDailyStreak: () => {
    const state = get();
    if (state.offline) return state.streakDays;
    const streak = advanceDailyStreak(state.lastStreakDate, state.streakDays, localDateKey());
    if (streak.incremented) {
      set({ streakDays: streak.streakDays, lastStreakDate: streak.lastStreakDate });
    }
    return streak.streakDays;
  },

  setAutoSalvageBelow: autoSalvageBelow => set({ autoSalvageBelow }),
  forgeWeapon: () => {
    const state = get();
    if (state.offline || state.gems < FORGE_COST) return false;
    const weapon = rollWeapon({ stageIndex: state.stageIndex, endlessWave: state.endlessWave, minRarity: 'rare' });
    set(weaponReward(state, weapon, true));
    playSfx('level');
    return true;
  },

  forgeWeaponBatch: (count = 5) => {
    const state = get();
    const n = Math.max(1, Math.floor(count));
    if (state.offline || state.gems < FORGE_COST * n) return 0;
    const counts = { legendary: 0, epic: 0, rare: 0 };
    for (let i = 0; i < n; i++) {
      const cur = get();
      const weapon = rollWeapon({ stageIndex: cur.stageIndex, endlessWave: cur.endlessWave, minRarity: 'rare' });
      if (weapon.rarity === 'legendary') counts.legendary++;
      else if (weapon.rarity === 'epic') counts.epic++;
      else counts.rare++;
      set(weaponReward(cur, weapon, true));
    }
    const parts = [
      counts.legendary > 0 ? `传奇×${counts.legendary}` : '',
      counts.epic > 0 ? `史诗×${counts.epic}` : '',
      counts.rare > 0 ? `稀有×${counts.rare}` : '',
    ].filter(Boolean).join(' ');
    set({ toast: supplyToast(`🎲 ${n}连锻造完成！出货：${parts}`) });
    playSfx('level');
    return n;
  },

  enhanceWeapon: weaponId => {
    const state = get();
    const weapon = findWeapon(state, weaponId);
    if (state.offline || state.trialCampaign || !weapon) return false;
    const level = weapon.enhanceLevel ?? 0;
    const cost = weaponEnhanceCost(weapon);
    if (level >= MAX_WEAPON_ENHANCE || state.gold < cost) return false;
    set({
      ...replaceWeapon(state, { ...weapon, enhanceLevel: level + 1 }),
      gold: state.gold - cost, toast: supplyToast(`🔨 武器强化成功！+${level + 1}`),
    });
    playSfx('anvil');
    return true;
  },

  enhanceWeaponMax: weaponId => {
    const state = get();
    const weapon = findWeapon(state, weaponId);
    if (state.offline || state.trialCampaign || !weapon) return 0;
    let level = weapon.enhanceLevel ?? 0;
    let gold = state.gold;
    let gained = 0;
    while (level < MAX_WEAPON_ENHANCE) {
      const cost = weaponEnhanceCost({ ...weapon, enhanceLevel: level });
      if (gold < cost) break;
      gold -= cost;
      level++;
      gained++;
    }
    if (gained <= 0) return 0;
    set({
      ...replaceWeapon(state, { ...weapon, enhanceLevel: level }),
      gold,
      toast: supplyToast(`⚒️ 武器一键连升 +${gained} 级 → 现为 +${level}！`),
    });
    playSfx('anvil');
    return gained;
  },

  enhanceAllEquippedWeapons: () => {
    const state = get();
    if (state.offline || state.trialCampaign) return 0;
    const equipped = { ...state.equippedWeapons };
    let gold = state.gold;
    let totalGained = 0;
    while (true) {
      let cheapestHero: HeroId | null = null;
      let cheapestCost = Infinity;
      for (const [heroId, weapon] of Object.entries(equipped) as [HeroId, Weapon | undefined][]) {
        if (!weapon || (weapon.enhanceLevel ?? 0) >= MAX_WEAPON_ENHANCE) continue;
        const cost = weaponEnhanceCost(weapon);
        if (cost <= gold && cost < cheapestCost) {
          cheapestCost = cost;
          cheapestHero = heroId;
        }
      }
      if (!cheapestHero) break;
      const target = equipped[cheapestHero]!;
      equipped[cheapestHero] = { ...target, enhanceLevel: (target.enhanceLevel ?? 0) + 1 };
      gold -= cheapestCost;
      totalGained++;
    }
    if (totalGained <= 0) return 0;
    set({
      equippedWeapons: equipped,
      gold,
      toast: supplyToast(`⚒️ 已一键均衡强化全部已装备武器共 +${totalGained} 级！`),
    });
    playSfx('anvil');
    return totalGained;
  },

  ascendWeapon: weaponId => {
    const state = get();
    const weapon = findWeapon(state, weaponId);
    if (state.offline || state.trialCampaign || !weapon) return false;
    const cost = WEAPON_ASCEND_COST[weapon.rarity];
    if (!cost || state.relicShards < cost.shards || state.gold < cost.gold) return false;
    const ascended = ascendWeaponRarity(weapon);
    if (!ascended) return false;
    set({
      ...replaceWeapon(state, ascended),
      discoveredWeaponKeys: discoverWeapon(state.discoveredWeaponKeys, ascended),
      relicShards: state.relicShards - cost.shards, gold: state.gold - cost.gold,
      toast: supplyToast(`🌟 武器突破升品！晋升为【${ascended.name}】`),
    });
    playSfx('anvil');
    return true;
  },

  ascendAllEquippedWeapons: () => {
    const state = get();
    if (state.offline || state.trialCampaign) return 0;
    let count = 0;
    let progressed = true;
    while (progressed) {
      progressed = false;
      for (const weapon of Object.values(get().equippedWeapons)) {
        if (!weapon) continue;
        const cost = WEAPON_ASCEND_COST[weapon.rarity];
        if (!cost) continue;
        const cur = get();
        if (cur.relicShards >= cost.shards && cur.gold >= cost.gold && cur.ascendWeapon(weapon.id)) {
          count++;
          progressed = true;
        }
      }
    }
    if (count > 0) {
      set({ toast: supplyToast(`🌟 一键升品突破完成！共晋升 ${count} 次`) });
      playSfx('anvil');
    }
    return count;
  },

  reforgeWeapon: (weaponId, currency, lockedAffixIndex) => {
    const state = get();
    if (state.offline) return false;
    const weapon = findWeapon(state, weaponId);
    if (!weapon || weapon.rarity === 'common') return false;
    const { shards, gems } = reforgeWeaponCost(canLockWeaponAffix(weapon, lockedAffixIndex));
    const balance = currency === 'shard' ? 'relicShards' : 'gems';
    const cost = currency === 'shard' ? shards : gems;
    if (state[balance] < cost) return false;
    const reforged = reforgeWeaponAffixes(weapon, Math.random, lockedAffixIndex);
    const score = weaponPowerScore(reforged);
    const delta = score - weaponPowerScore(weapon);
    set({
      [balance]: state[balance] - cost,
      ...replaceWeapon(state, reforged),
      toast: supplyToast(`重铸 ${weaponLabel(weapon)} · 战力 ${score} (${delta > 0 ? '+' : ''}${delta})`),
    });
    playSfx('anvil');
    return true;
  },

  smartReforgeWeapon: (weaponId, currency, lockedAffixIndex, maxTries = 5) => {
    const state = get();
    if (state.offline) return { tries: 0, improved: false };
    const weapon = findWeapon(state, weaponId);
    if (!weapon || weapon.rarity === 'common') return { tries: 0, improved: false };
    const { shards, gems } = reforgeWeaponCost(canLockWeaponAffix(weapon, lockedAffixIndex));
    const balance = currency === 'shard' ? 'relicShards' : 'gems';
    const cost = currency === 'shard' ? shards : gems;
    const cap = Math.min(Math.max(1, Math.floor(maxTries)), Math.floor(state[balance] / cost));
    if (cap <= 0) return { tries: 0, improved: false };

    const baseScore = weaponPowerScore(weapon);
    let best = weapon;
    let bestScore = baseScore;
    let tries = 0;
    let improved = false;
    for (let i = 0; i < cap; i++) {
      tries++;
      const candidate = reforgeWeaponAffixes(weapon, Math.random, lockedAffixIndex);
      const score = weaponPowerScore(candidate);
      if (score > bestScore) {
        best = candidate;
        bestScore = score;
        improved = true;
        break;
      }
    }
    set({
      [balance]: state[balance] - cost * tries,
      ...replaceWeapon(state, best),
      toast: supplyToast(improved
        ? `🎯 智能重铸成功（${tries}次）· 战力 ${baseScore} → ${bestScore} (+${bestScore - baseScore})`
        : `智能重铸 ${tries} 次未超越原评分，已为你保留原词缀 (${baseScore})`),
    });
    playSfx('anvil');
    return { tries, improved };
  },

  grantGem: (type, tier = 1, count = 1) => {
    if (!Number.isSafeInteger(count) || count <= 0) return;
    const state = get();
    const key = getGemKey(type, tier);
    set({
      gemInventory: { ...state.gemInventory, [key]: (state.gemInventory[key] ?? 0) + count },
    });
  },

  socketGem: (heroId, type, tier) => {
    const state = get();
    if (state.offline) return false;
    const key = getGemKey(type, tier);
    const available = state.gemInventory[key] ?? 0;
    if (available <= 0) return false;
    const nextInv = { ...state.gemInventory };
    if (available === 1) delete nextInv[key];
    else nextInv[key] = available - 1;
    const prev = state.equippedGems[heroId];
    if (prev) {
      const prevKey = getGemKey(prev.type, prev.tier);
      nextInv[prevKey] = (nextInv[prevKey] ?? 0) + 1;
    }
    set({
      gemInventory: nextInv,
      equippedGems: { ...state.equippedGems, [heroId]: { type, tier } },
      toast: supplyToast(`已镶嵌 ${formatGemLabel(type, tier)}`),
    });
    playSfx('level');
    return true;
  },

  unsocketGem: (heroId) => {
    const state = get();
    if (state.offline) return false;
    const prev = state.equippedGems[heroId];
    if (!prev) return false;
    const nextEquipped = { ...state.equippedGems };
    delete nextEquipped[heroId];
    const prevKey = getGemKey(prev.type, prev.tier);
    set({
      equippedGems: nextEquipped,
      gemInventory: { ...state.gemInventory, [prevKey]: (state.gemInventory[prevKey] ?? 0) + 1 },
      toast: supplyToast(`已卸下 ${formatGemLabel(prev.type, prev.tier)}`),
    });
    playSfx('level');
    return true;
  },

  unsocketAllGems: () => {
    const state = get();
    if (state.offline) return 0;
    const entries = Object.values(state.equippedGems).filter((gem): gem is { type: GemType; tier: GemTier } => Boolean(gem));
    if (entries.length === 0) return 0;
    const nextInv = { ...state.gemInventory };
    for (const gem of entries) {
      const key = getGemKey(gem.type, gem.tier);
      nextInv[key] = (nextInv[key] ?? 0) + 1;
    }
    set({
      equippedGems: {},
      gemInventory: nextInv,
      toast: supplyToast(`📤 已安全卸下全部 ${entries.length} 颗元素宝石`),
    });
    playSfx('level');
    return entries.length;
  },

  combineGems: (type, tier) => {
    const state = get();
    if (state.offline || tier >= MAX_GEM_TIER) return false;
    const key = getGemKey(type, tier);
    const available = state.gemInventory[key] ?? 0;
    if (available < GEM_COMBINE_COUNT) return false;
    const nextTier = (tier + 1) as GemTier;
    const nextKey = getGemKey(type, nextTier);
    const nextInv = { ...state.gemInventory };
    const remaining = available - GEM_COMBINE_COUNT;
    if (remaining <= 0) delete nextInv[key];
    else nextInv[key] = remaining;
    nextInv[nextKey] = (nextInv[nextKey] ?? 0) + 1;
    set({
      gemInventory: nextInv,
      toast: supplyToast(`✨ 合成成功！获得 ${formatGemLabel(type, nextTier)}`),
    });
    if (nextTier >= 4) {
      get().addChronicle({
        id: `gem-${type}-${nextTier}`,
        kind: 'gem',
        title: `合成高阶宝石 · ${formatGemLabel(type, nextTier)}`,
        detail: '元素宝石工坊三合一晋升',
      });
    }
    playSfx('anvil');
    return true;
  },

  combineAllGems: () => {
    const state = get();
    if (state.offline) return 0;
    const nextInv = { ...state.gemInventory };
    let totalCombined = 0;
    for (const type of GEM_TYPES) {
      for (let tier = 1 as GemTier; tier < MAX_GEM_TIER; tier = (tier + 1) as GemTier) {
        const key = getGemKey(type, tier);
        const count = nextInv[key] ?? 0;
        const made = Math.floor(count / GEM_COMBINE_COUNT);
        if (made <= 0) continue;
        const remaining = count - made * GEM_COMBINE_COUNT;
        if (remaining <= 0) delete nextInv[key];
        else nextInv[key] = remaining;
        const nextKey = getGemKey(type, (tier + 1) as GemTier);
        nextInv[nextKey] = (nextInv[nextKey] ?? 0) + made;
        totalCombined += made;
      }
    }
    if (totalCombined <= 0) return 0;
    set({
      gemInventory: nextInv,
      toast: supplyToast(`✨ 一键宝石合成完成！共晋升 ${totalCombined} 次`),
    });
    playSfx('anvil');
    return totalCombined;
  },

  craftRandomGem: () => {
    const state = get();
    if (state.offline || state.relicShards < GEM_CRAFT_SHARD_COST) return false;
    const type = rollRandomGemType();
    const key = getGemKey(type, 1);
    set({
      relicShards: state.relicShards - GEM_CRAFT_SHARD_COST,
      gemInventory: { ...state.gemInventory, [key]: (state.gemInventory[key] ?? 0) + 1 },
      toast: supplyToast(`💎 锻造获得 ${formatGemLabel(type, 1)}`),
    });
    playSfx('anvil');
    return true;
  },

  craftGemBatch: (count = 5) => {
    const state = get();
    const n = Math.max(1, Math.floor(count));
    const totalCost = GEM_CRAFT_SHARD_COST * n;
    if (state.offline || state.relicShards < totalCost) return 0;
    const nextInv = { ...state.gemInventory };
    for (let i = 0; i < n; i++) {
      const type = rollRandomGemType();
      const key = getGemKey(type, 1);
      nextInv[key] = (nextInv[key] ?? 0) + 1;
    }
    set({
      relicShards: state.relicShards - totalCost,
      gemInventory: nextInv,
      toast: supplyToast(`💎 ${n}连宝石锻造完成！已存入背包，可一键合成配装`),
    });
    playSfx('anvil');
    return n;
  },

  applyIdleFarmingPreset: () => {
    const state = get();
    if (state.offline) return;
    set({
      autoCast: true,
      autoPickChips: true,
      autoUpgradeEnabled: true,
      lowPowerMode: true,
      toast: supplyToast('🤖 已一键开启全自动省电挂机模式（自动技能/选芯/强化/省电）'),
    });
    playSfx('level');
  },

  applyHighFxCombatPreset: () => {
    const state = get();
    if (state.offline) return;
    set({
      graphicsQuality: 'high',
      lowPowerMode: false,
      damageNumberMode: 'full',
      hapticsEnabled: true,
      toast: supplyToast('⚡ 已切换高画质爽战模式（全特效/全跳字/震动反馈）'),
    });
    playSfx('level');
  },

  autoSocketBestGems: (mode = 'dps') => {
    const state = get();
    if (state.offline) return 0;
    const plan = planAutoSocketGems(state.gemInventory, state.equippedGems, mode);
    if (plan.changed <= 0) return 0;
    set({
      gemInventory: plan.gemInventory,
      equippedGems: plan.equippedGems,
      toast: supplyToast(`⚡ 已按${mode === 'gold' ? '刷金' : '火力'}优先一键镶嵌 ${plan.changed} 个宝石槽`),
    });
    playSfx('level');
    return plan.changed;
  },

  optimizeAllGems: (mode = 'dps') => {
    const state = get();
    if (state.offline) return { combined: 0, equipped: 0 };
    const pooled: Record<string, number> = { ...state.gemInventory };
    for (const gem of Object.values(state.equippedGems)) {
      if (!gem) continue;
      const key = getGemKey(gem.type, gem.tier);
      pooled[key] = (pooled[key] ?? 0) + 1;
    }
    let combined = 0;
    for (const type of GEM_TYPES) {
      for (let tier = 1 as GemTier; tier < MAX_GEM_TIER; tier = (tier + 1) as GemTier) {
        const key = getGemKey(type, tier);
        const count = pooled[key] ?? 0;
        const made = Math.floor(count / GEM_COMBINE_COUNT);
        if (made <= 0) continue;
        const remaining = count - made * GEM_COMBINE_COUNT;
        if (remaining <= 0) delete pooled[key];
        else pooled[key] = remaining;
        const nextKey = getGemKey(type, (tier + 1) as GemTier);
        pooled[nextKey] = (pooled[nextKey] ?? 0) + made;
        combined += made;
      }
    }
    const plan = planAutoSocketGems(pooled, {}, mode);
    const sameEquipped = Object.keys(plan.equippedGems).length === Object.keys(state.equippedGems).length
      && Object.entries(plan.equippedGems).every(([hero, gem]) => {
        const prev = state.equippedGems[hero as HeroId];
        return prev?.type === gem?.type && prev?.tier === gem?.tier;
      });
    if (combined === 0 && sameEquipped) return { combined: 0, equipped: 0 };
    const equipped = Object.keys(plan.equippedGems).length;
    set({
      gemInventory: plan.gemInventory,
      equippedGems: plan.equippedGems,
      toast: supplyToast(`🚀 宝石一键优化完成！合成 ${combined} 次 · 装备 ${equipped} 槽`),
    });
    playSfx('anvil');
    return { combined, equipped };
  },

  upgradeCheapestSkill: () => {
    const state = get();
    const next = cheapestSkillUpgrade(state);
    if (!next) return false;
    state.upgradeSkill(next.id);
    return true;
  },

  upgradeAllAffordableSkills: () => {
    let count = 0;
    while (get().upgradeCheapestSkill()) count++;
    if (count > 0) {
      set({ toast: supplyToast(`⚡ 已一键连升技能共 +${count} 级！`) });
      playSfx('level');
    }
    return count;
  },

  upgradeAllAffordableTalents: () => {
    let count = 0;
    while (get().upgradeCheapestTalent()) count++;
    if (count > 0) {
      set({ toast: supplyToast(`⭐ 已一键连升永久天赋共 +${count} 级！`) });
      playSfx('level');
    }
    return count;
  },

  upgradeCheapestRelic: () => {
    const state = get();
    const next = cheapestRelicUpgrade(state);
    if (!next) return false;
    return state.upgradeRelic(next.def.id, 'shards');
  },

  upgradeAllAffordableRelics: () => {
    let count = 0;
    while (get().upgradeCheapestRelic()) count++;
    if (count > 0) {
      set({ toast: supplyToast(`🏺 已用碎片一键连锻传奇遗物共 +${count} 级！`) });
      playSfx('anvil');
    }
    return count;
  },

  upgradeCheapestUnit: () => {
    const state = get();
    const next = cheapestUnitUpgrade(state);
    if (!next) return false;
    state.upgradeUnit(next.def.id, true);
    return true;
  },

  upgradeAllAffordableUnits: (maxSteps = 50) => {
    const limit = Math.max(1, Math.floor(maxSteps));
    let count = 0;
    while (count < limit && get().upgradeCheapestUnit()) count++;
    if (count > 0) {
      set({ toast: supplyToast(`⚡ 已均衡连升五雄干员共 +${count} 级！`) });
      playSfx('level');
    }
    return count;
  },

  upgradeWallMax: () => {
    const state = get();
    if (state.offline || state.trialCampaign) return 0;
    const before = state.wallLevel;
    const quote = computeBulkWallUpgrade(before, state.gold, 'max');
    if (!quote.canAfford || quote.levels <= 0) return 0;
    state.upgradeWall();
    return Math.max(0, get().wallLevel - before);
  },

  unlockAllAffordableUnits: () => {
    const state = get();
    if (state.offline || state.trialCampaign) return 0;
    let unlockedCount = 0;
    for (const def of UNIT_DEFS) {
      const cur = get();
      if (cur.units[def.id]?.unlocked) continue;
      if (cur.gold < def.baseCost) continue;
      cur.upgradeUnit(def.id, true);
      if (get().units[def.id]?.unlocked) unlockedCount++;
    }
    if (unlockedCount > 0) {
      set({ toast: supplyToast(`🎉 五雄集结！已一键解锁 ${unlockedCount} 位新干员`) });
      playSfx('level');
    }
    return unlockedCount;
  },

  applyRecommendedSpecs: () => {
    const state = get();
    if (state.offline) return 0;
    const nextSpecs = { ...state.heroSpecs };
    let applied = 0;
    for (const def of UNIT_DEFS) {
      const unit = state.units[def.id];
      if (!unit?.unlocked || unit.level < SPEC_UNLOCK_LEVEL || nextSpecs[def.id]) continue;
      const first = SPECIALIZATIONS[def.heroId][0];
      if (first) {
        nextSpecs[def.id] = first.id;
        applied++;
      }
    }
    if (applied > 0) {
      set({ heroSpecs: nextSpecs, toast: supplyToast(`✨ 已为 ${applied} 位觉醒干员自动装配推荐专精`) });
      playSfx('level');
    }
    return applied;
  },

  runFullOptimization: () => {
    const state = get();
    if (state.offline || state.trialCampaign) {
      return { activities: 0, unlockedUnits: 0, gemsCombined: 0, weaponsEnhanced: 0 };
    }
    const activities = get().claimAllActivityRewards().claimedCount;
    const unlockedUnits = get().unlockAllAffordableUnits();
    get().applyRecommendedSpecs();
    const gemsCombined = get().optimizeAllGems('dps').combined;
    get().autoEquipBestWeapons();
    const ascended = get().ascendAllEquippedWeapons();
    const weaponsEnhanced = get().enhanceAllEquippedWeapons();
    const relicsUpgraded = get().upgradeAllAffordableRelics();
    const facilitiesUpgraded = get().upgradeAllAffordableFacilities();
    const totalOps = activities + unlockedUnits + gemsCombined + ascended + weaponsEnhanced + relicsUpgraded + facilitiesUpgraded;
    if (totalOps > 0) {
      set({
        toast: supplyToast(`🚀 一键战力拉满！领奖${activities} · 集结${unlockedUnits} · 合成${gemsCombined} · 升品${ascended} · 强化+${weaponsEnhanced} · 遗物+${relicsUpgraded} · 城防+${facilitiesUpgraded}`),
      });
      playSfx('level');
    }
    return { activities, unlockedUnits, gemsCombined, weaponsEnhanced };
  },

  lockHighRarityWeapons: () => {
    const state = get();
    if (state.offline) return 0;
    let lockedCount = 0;
    const weaponInventory = state.weaponInventory.map(item => {
      if (!item.locked && (item.rarity === 'epic' || item.rarity === 'legendary')) {
        lockedCount++;
        return { ...item, locked: true };
      }
      return item;
    });
    if (lockedCount <= 0) return 0;
    set({
      weaponInventory,
      toast: supplyToast(`🔒 已锁定保护 ${lockedCount} 件史诗/传奇武器`),
    });
    playSfx('level');
    return lockedCount;
  },

  lockGodRollWeapons: (minPercent = 85) => {
    const state = get();
    if (state.offline) return 0;
    let lockedCount = 0;
    const weaponInventory = state.weaponInventory.map(item => {
      if (!item.locked && weaponRollQuality(item).percent >= minPercent) {
        lockedCount++;
        return { ...item, locked: true };
      }
      return item;
    });
    if (lockedCount <= 0) return 0;
    set({
      weaponInventory,
      toast: supplyToast(`🌟 已锁定保护 ${lockedCount} 件完美度 ≥${minPercent}% 的极品武器`),
    });
    playSfx('level');
    return lockedCount;
  },

  unlockAllWeapons: () => {
    const state = get();
    if (state.offline) return 0;
    let unlockedCount = 0;
    const weaponInventory = state.weaponInventory.map(item => {
      if (item.locked) {
        unlockedCount++;
        return { ...item, locked: false };
      }
      return item;
    });
    if (unlockedCount <= 0) return 0;
    set({
      weaponInventory,
      toast: supplyToast(`🔓 已解除背包中全部 ${unlockedCount} 件武器的锁定`),
    });
    playSfx('level');
    return unlockedCount;
  },

  cleanBagSafely: () => {
    const state = get();
    if (state.offline) return { locked: 0, salvaged: false };
    const locked = state.lockHighRarityWeapons() + get().lockGodRollWeapons(85);
    const salvaged = get().salvageUnusedWeapons();
    if (locked > 0 || salvaged) {
      set({ toast: supplyToast(`🧹 智能清包完成！已保护 ${locked} 件好装备${salvaged ? '并分解其余闲置武器' : ''}`) });
    }
    return { locked, salvaged };
  },

  equipWeapon: id => {
    const state = get();
    const item = state.weaponInventory.find(weapon => weapon.id === id);
    if (state.offline || !item) return false;
    const old = state.equippedWeapons[item.heroId];
    const weaponInventory = state.weaponInventory.filter(weapon => weapon !== item);
    if (old) weaponInventory.unshift(old);
    set({ equippedWeapons: { ...state.equippedWeapons, [item.heroId]: item }, weaponInventory,
      toast: supplyToast(`已装备 ${weaponLabel(item)}`) });
    playSfx('level');
    return true;
  },

  saveBuildLoadout: slotIndex => {
    const state = get();
    if (state.offline || !LOADOUT_NAMES[slotIndex]) return false;
    const buildLoadouts = [...state.buildLoadouts];
    const name = buildLoadouts[slotIndex]?.name ?? LOADOUT_NAMES[slotIndex];
    const weaponIds = Object.fromEntries(Object.values(state.equippedWeapons).map(weapon => [weapon.heroId, weapon.id]));
    buildLoadouts[slotIndex] = { name, heroSpecs: { ...state.heroSpecs }, weaponIds, savedAt: Date.now() };
    set({ buildLoadouts, toast: supplyToast(`已保存 · ${name}`) });
    return true;
  },

  applyBuildLoadout: slotIndex => {
    const state = get();
    const loadout = state.buildLoadouts[slotIndex];
    if (state.offline || !loadout) return false;
    const armory = applyLoadoutWeapons(state.equippedWeapons, state.weaponInventory, loadout.weaponIds);
    const heroSpecs = { ...state.heroSpecs, ...eligibleSpecs(state.units, loadout.heroSpecs) };
    const missing = UNIT_DEFS.filter(({ heroId }) => loadout.weaponIds[heroId] && loadout.weaponIds[heroId] !== armory.equippedWeapons[heroId]?.id).length;
    set({ ...armory, heroSpecs, toast: supplyToast(`已应用 · ${loadout.name}${missing ? ` · 跳过 ${missing} 件缺失武器` : ''}`) });
    playSfx('level');
    return true;
  },

  applySmartArchetype: archetypeId => {
    const state = get();
    const preset = SMART_BUILD_PRESETS.find(item => item.id === archetypeId);
    if (state.offline || !preset) return false;
    const specs = eligibleSpecs(state.units, preset.heroSpecs);
    const count = Object.keys(specs).length;
    if (!count) {
      set({ toast: supplyToast(`英雄达到 Lv.${SPEC_UNLOCK_LEVEL} 后解锁专精`) });
      return false;
    }
    set({ heroSpecs: { ...state.heroSpecs, ...specs }, toast: supplyToast(`${preset.name} · 已应用 ${count} 位英雄`) });
    playSfx('level');
    return true;
  },

  autoEquipBestWeapons: () => {
    const state = get();
    if (state.offline || !state.weaponInventory.length) return false;
    const best = autoEquipBestWeapons(state);
    const count = Object.values(best.equippedWeapons).filter(item => state.equippedWeapons[item.heroId] !== item).length;
    if (!count) {
      set({ toast: supplyToast('当前已是最强装备') });
      return false;
    }
    set({ ...best, toast: supplyToast(`已为 ${count} 位英雄换上最强武器`) });
    playSfx('level');
    return true;
  },

  toggleWeaponLock: weaponId => {
    const state = get();
    const weapon = findWeapon(state, weaponId);
    if (state.offline || !weapon) return false;
    set(replaceWeapon(state, { ...weapon, locked: !weapon.locked }));
    return true;
  },

  salvageWeapon: id => {
    const state = get();
    const item = findWeapon(state, id);
    if (state.offline || !item) return false;
    if (item.locked) {
      set({ toast: supplyToast('🔒 该武器已锁定，请先解锁后再分解') });
      return false;
    }
    if (state.equippedWeapons[item.heroId] === item) return false;
    set({ weaponInventory: state.weaponInventory.filter(weapon => weapon !== item),
      ...salvageRewards(state, [item], `已分解 ${item.name}`) });
    playSfx('coin');
    return true;
  },

  salvageUnusedWeapons: () => {
    const state = get();
    const items = state.weaponInventory.filter(item => !item.locked);
    if (state.offline || !items.length) return false;
    set({ weaponInventory: state.weaponInventory.filter(item => item.locked),
      ...salvageRewards(state, items, `已分解 ${items.length} 件闲置武器`) });
    playSfx('coin');
    return true;
  },

  triggerFieldEvent: id => {
    const state = get();
    if (state.trialCampaign || combatBlocked(state)) return false;
    const fieldEventsTriggered = state.fieldEventsTriggered + 1;
    if (id === AMMO_OVERCLOCK.id) {
      const buff = { id, heroId: '', title: '弹药超载', color: AMMO_OVERCLOCK.color,
        expiresAt: Date.now() + AMMO_OVERCLOCK.duration * 1000 };
      set({ fieldEventsTriggered, activeBuffs: [...withoutOverclock(state.activeBuffs), buff] });
    } else set({ fieldEventsTriggered });
    return true;
  },

  pauseOverclock: paused => {
    const { activeBuffs, getCombatTime } = get();
    const buff = activeBuffs.find(item => item.id === AMMO_OVERCLOCK.id);
    if (!buff || paused === (buff.pausedMs !== undefined)) return;
    const now = getCombatTime();
    const remaining = buff.pausedMs ?? buff.expiresAt - now;
    if (remaining <= 0) return;
    const next = paused ? { ...buff, pausedMs: remaining, expiresAt: Infinity }
      : { ...buff, pausedMs: undefined, expiresAt: now + remaining };
    set({ activeBuffs: activeBuffs.map(item => item === buff ? next : item) });
  },

  openDrop: (automatic, point) => {
    const state = get();
    if (state.battlePaused) return '';
    const roll = automatic ? 0 : Math.floor(Math.random() * 3);
    let result: string;
    if (roll === 0) {
      const amount = Math.max(120, rewardGold(state, defenseGold(20, state.getTotalDps(), state.stageIndex)));
      const boosted = Math.round(amount * (state.dailyMutator?.modifiers.goldMultiplier ?? 1));
      const gold = automatic ? Math.floor(boosted / 2) : boosted;
      set({ gold: state.gold + gold });
      result = `${automatic ? '自动回收' : '战备金箱'} +${gold} 金币`;
    } else if (roll === 1) {
      const gems = 3 + Math.floor(Math.random() * 4);
      set({ gems: state.gems + gems });
      result = `晶钻空投 +${gems} 💎`;
    } else {
      const now = Date.now();
      const buffs = state.activeBuffs.filter(buff => buff.id !== 'overdrive' && buff.expiresAt > now);
      set({ activeBuffs: [...buffs, { id: 'overdrive', heroId: '', title: '超频 ×1.6', color: '#67e8f9', expiresAt: now + 15_000 }] });
      result = '15秒超频狂潮！';
    }
    if (!automatic) {
      set(advanceBounties(get(), { drops: 1 }));
      if (Math.random() < 0.25) {
        grantWeaponDrop(get(), set, rollWeapon(state), point);
      }
    }
    state.broadcast('crate');
    playSfx('coin');
    state.save();
    return result;
  },

  claimAchievement: (id) => {
    const state = get();
    const def = ACHIEVEMENT_DEFS.find((item) => item.id === id);
    if (state.offline || !def || state.claimedAchievements.includes(id) || achievementProgress(state, def) < def.target) return false;
    set({ gems: state.gems + def.gems, claimedAchievements: [...state.claimedAchievements, id] });
    return true;
  },
  claimAllAchievements: () => {
    let claimed = 0;
    for (const def of ACHIEVEMENT_DEFS) {
      if (get().claimAchievement(def.id)) claimed += 1;
    }
    return claimed;
  },

  claimMedal: (id) => {
    const state = get();
    const medal = CHALLENGE_MEDALS.find(item => item.id === id);
    if (!medal || state.offline || state.claimedMedals.includes(id) || state[medal.counter] < medal.target) return false;
    set({ gems: state.gems + medal.gems, claimedMedals: [...state.claimedMedals, id] });
    return true;
  },
  claimAllChallengeMedals: () => {
    let claimed = 0;
    for (const medal of CHALLENGE_MEDALS) {
      if (get().claimMedal(medal.id)) claimed += 1;
    }
    return claimed;
  },

  claimWeaponCodexTier: count => {
    const state = get();
    if (state.offline || state.trialCampaign) return false;
    const reward = weaponCodexRewards(state, count);
    if (!reward.claimedCount) return false;
    set(reward.patch);
    return true;
  },

  claimMasteryTier: (percent) => {
    const state = get();
    const tier = getCollectionMastery(state).tiers.find(item => item.percent === percent);
    if (state.offline || !tier?.claimable) return false;
    set({
      gems: state.gems + tier.gems, relicShards: state.relicShards + tier.shards,
      claimedMasteryTiers: [...state.claimedMasteryTiers, percent],
    });
    return true;
  },
  claimAllMasteryTiers: () => {
    let claimed = 0;
    for (const tier of getCollectionMastery(get()).tiers) {
      if (tier.claimable && get().claimMasteryTier(tier.percent)) claimed += 1;
    }
    return claimed;
  },

  encounterBoss: (chapter) => {
    const boss = BOSS_DEFS[chapter];
    if (!boss) return;
    const { encounteredBosses } = get();
    set({
      bossCutIn: { chapter, startedAt: Date.now() },
      encounteredBosses: encounteredBosses.includes(boss.id) ? encounteredBosses : [...encounteredBosses, boss.id],
    });
  },

  claimBossCodex: (id) => {
    const state = get();
    if (state.offline || !canClaimBossCodex(state, id)) return false;
    set({ gems: state.gems + CODEX_REWARD, claimedBossCodex: [...state.claimedBossCodex, id] });
    return true;
  },

  encounterMob: id => {
    const { encounteredMobs, trialCampaign } = get();
    if (trialCampaign || encounteredMobs.includes(id) || !BESTIARY.some(mob => mob.id === id)) return;
    set({ encounteredMobs: [...encounteredMobs, id] });
  },

  claimBestiary: id => {
    const state = get();
    if (state.offline || state.trialCampaign || !canClaimBestiary(state, id)) return false;
    set({ gems: state.gems + BESTIARY_REWARD, claimedBestiaryIds: [...state.claimedBestiaryIds, id] });
    return true;
  },
  claimAllCodexRewards: () => {
    let claimed = 0;
    for (const tier of WEAPON_CODEX_TIERS) {
      if (get().claimWeaponCodexTier(tier.count)) claimed += 1;
    }
    for (const boss of BOSS_DEFS) {
      if (get().claimBossCodex(boss.id)) claimed += 1;
    }
    for (const mob of BESTIARY) {
      if (get().claimBestiary(mob.id)) claimed += 1;
    }
    return claimed;
  },

  upgradeRelic: (id, currency) => {
    const state = get();
    if (state.trialCampaign) return false;
    const level = state.relicLevels[id];
    const balance = currency === 'shards' ? 'relicShards' : 'gems';
    const cost = RELIC_COST[currency];
    if (state.offline || !Number.isInteger(level) || level >= MAX_RELIC_LEVEL || !cost || state[balance] < cost) return false;
    const relicLevels = { ...state.relicLevels, [id]: level + 1 };
    const breachMaxHp = battleMaxHp({ ...state, relicLevels });
    set({
      [balance]: state[balance] - cost, relicLevels, breachMaxHp,
      breachHp: state.gameOver ? 0 : state.breachHp + (breachMaxHp - state.breachMaxHp),
    });
    playSfx('level');
    return true;
  },

  addGoldAndKill: (goldGain, countKill = true, isBoss = false, point, isElite = false, attack, critical = false) => {
    const state = get();
    if (state.trialCampaign || state.battlePaused) return 0;
    const now = Date.now();
    const doubled = hasDoubleGold(state.goldBoostUntil, state.activeBuffs, now);
    const comboCount = countKill ? (state.comboExpiresAt > now ? state.comboCount + 1 : 1) : 0;
    const bonus = chipBonuses(state.activeChips);
    const resonance = resonanceBonuses(state.equippedWeapons, state.relicLevels);
    const comboWindow = COMBO_WINDOW + state.relicLevels.horn * RELIC_STEP.comboMs + bonus.frenzySeconds * 1000
      + (state.dailyMutator?.modifiers.comboBonusMs ?? 0) + resonance.comboMs;
    if (countKill) {
      clearTimeout(comboTimer);
      comboTimer = setTimeout(() => set(emptyCombo), comboWindow);
    }
    const boss = countKill && isBoss ? BOSS_DEFS[battleWave(state.stageIndex, state.waveIndex, state.endlessWave).chapter] : null;
    const elite = countKill && isElite && !isBoss;
    const raider = goldGain === 'golden-raider';
    const weaponDrop = !!boss || (elite && Math.random() < 0.2) || (raider && Math.random() < 0.25);
    const aegis = countKill && activeSpec(state.units, state.heroSpecs, 'sniper') === 'flame-aegis';
    const aegisKills = state.aegisKills + Number(aegis);
    const bounty = countKill && critical ? attack?.critKillGold ?? 0 : 0;
    const earned = raider ? computeGoldenRaiderGold(state.stageIndex, state.endlessWave)
      : Math.round(goldGain * (doubled ? 2 : 1) * (1 + comboBonus(comboCount) / 100)
      * goldMultiplier(state.talentLevels, state.relicLevels, state.equippedWeapons, state.prestigeMedals, resonance, state.equippedGems, state.streakDays) * (1 + bonus.gold)
      * (countKill ? 1 + synergyBonuses(state.units).gold : 1) * (state.dailyMutator?.modifiers.goldMultiplier ?? 1) * (1 + bounty));
    set({
      ...(countKill && advanceBounties(state, { kills: 1, drops: Number(isBoss) })),
      ...(countKill && { passXp: earnPassXp(state, isBoss ? 'boss' : elite ? 'elite' : 'normal') }),
      ...(countKill && { ultimateEnergy: chargeUltimateEnergy(state.ultimateEnergy + (attack?.killEnergy ?? 0), isBoss ? 'boss' : elite ? 'elite' : 'normal') }),
      ...(aegis && { aegisKills: aegisKills % AEGIS_KILLS }),
      ...(aegisKills === AEGIS_KILLS && !state.gameOver && { breachHp: Math.min(state.breachMaxHp, state.breachHp + 1) }),
      ...(elite && { eliteKills: state.eliteKills + 1, eliteGemClaimed: true, gems: state.gems + Number(!state.eliteGemClaimed) }),
      ...(raider && { gems: state.gems + 2 }),
      ...(countKill && { comboCount, comboExpiresAt: now + comboWindow, maxComboRecord: Math.max(state.maxComboRecord, comboCount) }),
      ...(boss && (() => {
        const today = localDateKey();
        const bounty = getDailyBossBounty(today);
        const sameDay = state.bossBountyDate === today;
        const hitTarget = boss.id === bounty.bossId;
        return {
          flawlessBossClears: state.flawlessBossClears + Number(!state.endlessWave && state.breachHp === state.breachMaxHp),
          relicShards: state.relicShards + 1,
          bossDefeatCounts: { ...state.bossDefeatCounts, [boss.id]: state.bossDefeatCounts[boss.id] + 1 },
          ...(hitTarget && {
            bossBountyDate: today,
            bossBountyKills: (sameDay ? state.bossBountyKills : 0) + 1,
            bossBountyClaimed: sameDay ? state.bossBountyClaimed : false,
          }),
        };
      })()),
      gold: state.gold + earned,
      totalKills: state.totalKills + Number(countKill),
      bossKills: state.bossKills + Number(countKill && isBoss),
      runKills: state.runKills + Number(countKill),
      runBossKills: state.runBossKills + Number(countKill && isBoss),
      questKills: Math.min(state.questTarget, state.questKills + Number(countKill)),
    });
    if (weaponDrop) {
      const weapon = rollWeapon({ stageIndex: state.stageIndex, endlessWave: state.endlessWave, minRarity: 'rare' });
      grantWeaponDrop(get(), set, weapon, point);
    }
    if (boss || (elite && Math.random() < 0.35)) {
      const gemType = rollRandomGemType();
      get().grantGem(gemType, 1, 1);
      if (boss) {
        const existing = get().toast?.message;
        const suffix = `掉 ${formatGemLabel(gemType, 1)}`;
        set({ toast: supplyToast(existing ? `${existing} · ${suffix}` : `首领${suffix}`) });
      }
    }
    if (comboCount === 50 || comboCount === 100) state.broadcast(comboCount === 50 ? 'combo50' : 'combo100');
    return earned;
  },

  setWaveProgress: (waveIndex, zombiesRemaining) => set(state => ({
    waveIndex, zombiesRemaining: Math.max(0, zombiesRemaining),
    eliteGemClaimed: state.waveIndex === waveIndex && state.eliteGemClaimed,
  })),
  setBossHud: (bossHud) => set({ bossHud }),

  advanceStage: (point) => {
    if (get().battlePaused && !get().trialCampaign) get().toggleBattlePause();
    const state = get();
    if (state.trialCampaign) return;
    const { endlessWave, bestEndlessWave } = state;
    const milestone = !endlessWave || endlessWave % BOSS_INTERVAL === 0;
    const repair = 5 + state.relicLevels.bowl * RELIC_STEP.wall;
    const stageIndex = Math.min(FINAL_STAGE, state.stageIndex + 1);
    const flawlessClear = !endlessWave && state.breachHp === state.breachMaxHp;
    const perfectClearStreak = endlessWave ? state.perfectClearStreak : nextPerfectStreak(state.perfectClearStreak, flawlessClear);
    const progress = endlessWave ? {
      endlessWave: endlessWave + 1, bestEndlessWave: Math.max(bestEndlessWave, endlessWave),
      gems: state.gems + (milestone && endlessWave > bestEndlessWave ? 10 : 0),
    } : {
      stageIndex, highestStageIndex: Math.max(state.highestStageIndex, stageIndex),
      speed3Clears: state.speed3Clears + Number(state.gameSpeed === 3),
      perfectClearStreak,
      endlessUnlocked: state.endlessUnlocked || state.stageIndex === FINAL_STAGE,
      gold: state.gold + rewardGold(state, 260 * (state.stageIndex + 1)),
      gems: state.gems + 10,
    };
    const breachHp = Math.min(state.breachMaxHp, state.breachHp + (milestone ? repair : 0));
    const offerChips = !endlessWave || endlessWave % 3 === 0;
    const chipOptions = offerChips ? rollChipOptions(Math.random, state.activeChips) : state.chipOptions;
    const chips = state.autoPickChips && chipOptions.length
      ? applyChip({ ...state, ...progress, breachHp }, pickBestChip(chipOptions), true) : { chipOptions };
    const prestigeNeedsClear = state.prestigeNeedsClear && state.stageIndex < PRESTIGE_RUN_CLEAR_INDEX;
    set({ ...progress, prestigeNeedsClear, breachHp, ...chips, waveIndex: 0, liveDps: 0, eliteGemClaimed: false, ...emptyBoss,
      passXp: earnPassXp(state, 'clear'),
      wallAegisUntil: 0, notices: state.notices.filter(notice => notice.event !== 'aegis'),
      activeBuffs: endlessWave ? state.activeBuffs : withoutOverclock(state.activeBuffs) });
    if (!endlessWave && Math.random() < 0.35) {
      grantWeaponDrop(get(), set, rollWeapon(state), point);
    }
    if (!endlessWave && isPerfectStreakMilestone(perfectClearStreak)) {
      const gemType = rollRandomGemType();
      get().grantGem(gemType, 1, 1);
      set({ toast: supplyToast(`✨ 完美无伤 ${perfectClearStreak} 连胜！额外奖励 ${formatGemLabel(gemType, 1)}`) });
    }
    if (milestone) state.broadcast('clear');
  },

  damageBreach: (amount = 1) => {
    const state = get();
    const now = state.getCombatTime();
    if (state.battlePaused || state.gameOver || state.trialCampaign || state.wallAegisUntil > now || amount <= 0) return;
    const next = Math.max(0, state.breachHp - amount);
    if (!state.wallAegisUntil && next <= 5 && (next > 0 || state.breachHp <= 5)) {
      set({ breachHp: next || state.breachHp, wallAegisUntil: now + WALL_AEGIS_MS });
      state.broadcast('aegis');
      state.engine.onWallAegis?.();
      return;
    }
    set({ breachHp: next, gameOver: next <= 0, ...(next <= 0 && { endlessHall: finishEndlessRun(state) }) });
    if (state.breachHp > 6 && next <= 6) state.broadcast('critical');
  },

  restoreBreach: (amount = 1) => {
    const { gameOver, breachHp, breachMaxHp, trialCampaign } = get();
    if (trialCampaign || gameOver || breachHp >= breachMaxHp || (amount !== 1 && amount !== 2)) return;
    set({ breachHp: Math.min(breachMaxHp, breachHp + amount) });
  },

  runAutoUpgrade: () => {
    const state = get();
    if (state.trialActive || combatBlocked(state)) return false;
    const next = pickNextAutoUpgrade(state);
    if (!next) return false;
    if (next.kind === 'wall') return state.upgradeWall(true);
    if (next.kind === 'facility') return state.upgradeFacility(next.id);
    return state.upgradeUnit(next.id, true);
  },

  upgradeWall: (automatic = false) => {
    const state = get();
    if (state.trialCampaign) return false;
    const quote = computeBulkWallUpgrade(state.wallLevel, state.gold, 1);
    if (!quote.canAfford) return false;
    set({
      ...advanceBounties(state, { upgrades: 1 }),
      gold: state.gold - quote.cost,
      wallLevel: state.wallLevel + 1,
      breachHp: state.gameOver ? 0 : Math.min(state.breachMaxHp, state.breachHp + 2),
    });
    get().engine.onWallUpgraded?.();
    if (!automatic) playSfx('wall');
    return true;
  },

  upgradeCheapestFacility: () => {
    const state = get();
    const next = cheapestFacilityUpgrade(state);
    if (!next) return false;
    return state.upgradeFacility(next.def.id);
  },

  upgradeAllAffordableFacilities: () => {
    let count = 0;
    while (get().upgradeCheapestFacility()) count++;
    if (count > 0) {
      set({ toast: supplyToast(`🏗️ 已一键连升城防设施共 +${count} 级！`) });
      playSfx('wall');
    }
    return count;
  },

  resetVisualAudioSettings: () => {
    set({
      graphicsQuality: 'high',
      lowPowerMode: false,
      damageNumberMode: 'full',
      muted: false,
      volume: 1,
      bgmEnabled: true,
      bgmVolume: 0.35,
      bgmTrackMode: 'auto',
      hapticsEnabled: true,
      toast: supplyToast('🔄 已恢复默认视听与震动设置'),
    });
  },

  recordLiveDps: (dps) => {
    const safeDps = Number.isFinite(dps) && dps > 0 ? Math.round(dps) : 0;
    const state = get();
    if (safeDps === state.liveDps && safeDps <= state.peakDpsRecord) return;
    set({
      liveDps: safeDps,
      ...(safeDps > state.peakDpsRecord && { peakDpsRecord: safeDps }),
    });
  },

  upgradeFacility: (id) => {
    const state = get();
    const def = FACILITY_DEFS.find(facility => facility.id === id);
    if (state.offline || !def) return false;
    const level = state.facilityLevels[id];
    const cost = facilityUpgradeCost(def, level);
    if (!Number.isFinite(cost) || state.gold < cost) return false;
    set({ gold: state.gold - cost, facilityLevels: { ...state.facilityLevels, [id]: level + 1 } });
    return true;
  },

  selectHeroSpec: (unitId, specId) => {
    const { units, heroSpecs } = get();
    const def = UNIT_DEFS.find(unit => unit.id === unitId);
    const unit = units[unitId];
    if (!def || !unit?.unlocked || unit.level < SPEC_UNLOCK_LEVEL || heroSpecs[unitId] === specId || !validSpec(def.heroId, specId)) return false;
    set({ heroSpecs: { ...heroSpecs, [unitId]: specId } });
    return true;
  },
  upgradeUnit: (unitId, automatic = false) => {
    const s = get();
    const def = UNIT_DEFS.find((u) => u.id === unitId);
    const cur = s.units[unitId];
    if (!def || !cur) return false;
    const quote = cur.unlocked ? computeBulkUnitUpgrade(def, cur.level, s.gold, automatic ? 1 : s.buyMode)
      : { levels: 1, cost: def.unlockCost, canAfford: s.gold >= def.unlockCost };
    if (!quote.canAfford) return false;
    set({
      ...advanceBounties(s, { upgrades: quote.levels }),
      gold: s.gold - quote.cost,
      units: { ...s.units, [unitId]: unitAtLevel(unitId, cur.level + quote.levels) },
    });
    get().engine.onUnitsChanged?.();
    if (!automatic) playSfx('level');
    return true;
  },

  upgradeSkill: (id) => {
    const state = get();
    const key = id in state.skillLevels ? 'skillLevels' : 'heroBuffLevels';
    const level = { ...state.skillLevels, ...state.heroBuffLevels }[id];
    const cost = skillUpgradeCost(level);
    if (!level || level >= MAX_SKILL_LEVEL || state.gems < cost) return;
    set({ gems: state.gems - cost, [key]: { ...state[key], [id]: level + 1 } });
    playSfx('level');
  },

  upgradeCheapestTalent: () => {
    const state = get();
    const upgrade = cheapestTalentUpgrade(state);
    if (!upgrade) return false;
    state.upgradeTalent(upgrade.def.id);
    return true;
  },

  upgradeTalent: (id) => {
    const state = get();
    if (state.trialCampaign) return;
    const def = TALENT_DEFS.find((talent) => talent.id === id);
    const level = state.talentLevels[id];
    if (!def || level >= MAX_TALENT_LEVEL) return;
    const cost = talentUpgradeCost(def, level);
    if (state[def.currency] < cost) return;
    const talentLevels = { ...state.talentLevels, [id]: level + 1 };
    const breachMaxHp = battleMaxHp({ ...state, talentLevels });
    set({
      [def.currency]: state[def.currency] - cost, talentLevels, breachMaxHp,
      breachHp: state.gameOver ? 0 : state.breachHp + (breachMaxHp - state.breachMaxHp),
    });
    playSfx('level');
  },

  buyItem: (item) => {
    const state = get();
    const gems = state.gems - SHOP_COSTS[item];
    if (gems < 0) return;
    if (item === 'repair' && !state.trialCampaign && state.breachHp < state.breachMaxHp) {
      set({ gems, breachHp: state.breachMaxHp, gameOver: false });
    } else if (item === 'chest') {
      set({ gems, gold: state.gold + chestGold(state) });
    } else if (item === 'boost') {
      set({ gems, goldBoostUntil: Math.max(Date.now(), state.goldBoostUntil) + 300_000 });
    } else if (item === 'flare' && !state.trialCampaign && !state.offline) {
      const gemType = rollRandomGemType();
      const key = getGemKey(gemType, 1);
      const bonusGold = flareGold(state);
      set({
        gems,
        gold: state.gold + bonusGold,
        breachHp: Math.min(state.breachMaxHp, state.breachHp + 3),
        ultimateEnergy: Math.min(ULTIMATE_MAX_ENERGY, state.ultimateEnergy + 25),
        gemInventory: { ...state.gemInventory, [key]: (state.gemInventory[key] ?? 0) + 1 },
        toast: supplyToast(`🎇 紧急空投抵达！+${bonusGold}金 · +3防线 · +25能量 · ${formatGemLabel(gemType, 1)}`),
      });
      playSfx('level');
    }
  },

  castUltimate: () => {
    const state = get();
    if (combatBlocked(state) || state.ultimateEnergy < ULTIMATE_MAX_ENERGY) return false;
    set(state.trialActive ? { ultimateEnergy: 0 } : {
      ultimateEnergy: 0, ultimateCasts: state.ultimateCasts + 1,
      breachHp: Math.min(state.breachMaxHp, state.breachHp + 2),
    });
    state.engine.onUltimate?.();
    triggerHaptic('heavy');
    return true;
  },

  castSkill: (skillId) => {
    const s = get();
    const now = s.getCombatTime();
    const def = ACTIVE_SKILLS.find((k) => k.id === skillId);
    if (!def || combatBlocked(s) || s.skillCooldowns[skillId] > now) return false;
    const energy = skillId === 'lightning' ? runeEffects(skillId, s.skillLevels[skillId]).energy : 0;
    set({
      ultimateEnergy: chargeUltimateEnergy(s.ultimateEnergy + energy, 'cast'),
      ...(!s.trialActive && advanceBounties(s, { casts: 1 })),
      ...(!s.trialActive && tutorialUpdate(s, 'cast')),
      skillCooldowns: {
        ...s.skillCooldowns,
        [skillId]: now + Math.round(skillCooldown(def, s.skillLevels[skillId], s.relicLevels, s.activeChips, s.units, s.dailyMutator, s.heroSpecs) * 1000),
      },
    });
    get().engine.onSkill?.(skillId);
    triggerHaptic('skill');
    return true;
  },

  castHeroBuff: (heroBuffId) => {
    const s = get();
    const now = s.getCombatTime();
    const def = HERO_BUFF_SKILLS.find((k) => k.id === heroBuffId);
    if (!def || combatBlocked(s) || s.heroCooldowns[heroBuffId] > now) return false;
    const nextBuff: ActiveBuffBanner = {
      id: def.id,
      heroId: def.heroId,
      title: def.buffTitle,
      color: def.color,
      runes: runeEffects(heroBuffId, s.heroBuffLevels[heroBuffId]),
      expiresAt: now + buffDuration(def, s.heroBuffLevels[heroBuffId]) * 1000,
    };
    set({
      ultimateEnergy: chargeUltimateEnergy(s.ultimateEnergy, 'cast'),
      ...(!s.trialActive && advanceBounties(s, { casts: 1 })),
      ...(!s.trialActive && tutorialUpdate(s, 'cast')),
      heroCooldowns: { ...s.heroCooldowns, [heroBuffId]: now + Math.round(heroBuffCooldown(def, s.units, s.dailyMutator, s.heroSpecs) * 1000) },
      activeBuffs: [...s.activeBuffs.filter((b) => b.id !== def.id && b.expiresAt > now), nextBuff],
      breachHp: !s.trialActive && def.id === 'yanxiong' ? Math.min(s.breachMaxHp, s.breachHp + 2) : s.breachHp,
    });
    get().engine.onHeroBuff?.(def.id);
    triggerHaptic('skill');
    playSfx(def.id === 'laosi' ? 'barrage' : def.id === 'laopeng' ? 'frost' : 'ult');
    return true;
  },

  castAllReadySkills: () => {
    let castCount = 0;
    for (const buff of HERO_BUFF_SKILLS) {
      if (get().castHeroBuff(buff.id)) castCount += 1;
    }
    for (const skill of ACTIVE_SKILLS) {
      if (get().castSkill(skill.id)) castCount += 1;
    }
    if (get().castUltimate()) castCount += 1;
    return castCount;
  },

  getCombatTime: () => {
    const state = get();
    if (state.trialActive) return Math.round((DPS_TRIAL_DURATION_SEC - state.trialTimeLeft) * 1000);
    return state.battlePaused ? state.battlePausedAt : Date.now();
  },

  getTotalDps: () => totalDps(get(), get().activeBuffs, get().dailyMutator, get().getCombatTime()),

  startDpsTrial: () => {
    const state = get();
    if (state.trialActive || (!state.trialResult && combatBlocked(state, true))) return false;
    if (state.battlePaused) state.toggleBattlePause();
    const { ultimateEnergy, skillCooldowns, heroCooldowns, activeBuffs, dailyMutator } = get();
    set({
      ...emptyTrial(), ...freshSkills(),
      trialCampaign: state.trialCampaign ?? { ultimateEnergy, skillCooldowns, heroCooldowns, activeBuffs: withoutOverclock(activeBuffs), dailyMutator },
      trialActive: true, trialTimeLeft: DPS_TRIAL_DURATION_SEC, ultimateEnergy: 0, dailyMutator: null, toast: null,
    });
    state.engine.onTrialChange?.(true);
    return true;
  },

  addTrialDamage: (amount, source, critical = false) => {
    const state = get();
    if (state.battlePaused || !state.trialActive || !Number.isFinite(amount) || amount <= 0) return;
    const secondDamage = state.trialSecondDamage + amount;
    set({
      trialDamage: state.trialDamage + amount,
      trialDamageLog: { ...state.trialDamageLog, [source]: (state.trialDamageLog[source] ?? 0) + amount },
      trialSecondDamage: secondDamage, trialPeakDps: Math.max(state.trialPeakDps, secondDamage),
      ultimateEnergy: chargeUltimateEnergy(state.ultimateEnergy, critical ? 'elite' : 'normal'),
    });
  },

  tickDpsTrial: dt => {
    const state = get();
    if (state.battlePaused || !state.trialActive || !Number.isFinite(dt) || dt <= 0) return;
    const remaining = state.trialTimeLeft - dt;
    if (remaining > 1e-9) {
      const crossedSecond = Math.ceil(remaining - 1e-9) < Math.ceil(state.trialTimeLeft - 1e-9);
      set({ trialTimeLeft: remaining, trialSecondDamage: crossedSecond ? 0 : state.trialSecondDamage });
      return;
    }
    const damage = Math.floor(state.trialDamage);
    const tiers = getNewlyReachedTrialMilestones(damage, state.claimedTrialMilestones);
    const newlyUnlockedIds = tiers.map(tier => tier.id);
    const gemsEarned = tiers.reduce((sum, tier) => sum + tier.gems, 0);
    const shardsEarned = tiers.reduce((sum, tier) => sum + tier.shards, 0);
    const rating = getTrialRating(damage);
    const isNewRecord = damage > state.bestTrialDamage;
    set({
      ...state.trialCampaign,
      trialActive: false, trialTimeLeft: 0,
      passXp: earnPassXp(state, 'trial'),
      trialResult: { damage, peakDps: state.trialPeakDps, rating, isNewRecord, newlyUnlockedIds, gemsEarned, shardsEarned },
      bestTrialDamage: Math.max(state.bestTrialDamage, damage),
      claimedTrialMilestones: tiers.length ? [...state.claimedTrialMilestones, ...newlyUnlockedIds] : state.claimedTrialMilestones,
      gems: state.gems + gemsEarned, relicShards: state.relicShards + shardsEarned,
      toast: supplyToast(`火力试炼 · ${rating} 级${isNewRecord ? ' · 刷新纪录！' : ' · 挑战完成！'}`),
    });
  },

  exitDpsTrial: () => {
    const state = get();
    if (!state.trialCampaign) return;
    set({ ...state.trialCampaign, ...emptyTrial(), battlePaused: false, battlePausedAt: 0, toast: null });
    state.engine.onTrialChange?.(false);
  },

  enterEndless: () => {
    if (get().trialCampaign || !get().endlessUnlocked || get().endlessWave) return;
    set({ endlessWave: 1, stageIndex: FINAL_STAGE, dailyMutator: getDailyMutator(localDateKey()) });
    get().restartGame();
  },

  teleport: (stageIndex) => {
    const state = get();
    if (state.trialCampaign) return;
    if (!Number.isInteger(stageIndex) || stageIndex < 0 || stageIndex > state.highestStageIndex ||
        (!state.endlessWave && stageIndex === state.stageIndex)) return;
    set({ stageIndex, endlessWave: 0, dailyMutator: null, endlessHall: finishEndlessRun(state) });
    get().restartGame();
  },

  executePrestige: () => {
    const state = get();
    const pendingMedals = computePendingPrestigeMedals(state);
    if (!pendingMedals || state.offline || state.activeStoryId || state.trialCampaign) return false;
    clearTimeout(comboTimer);
    const { units, facilityLevels } = newGame();
    set({
      ...initialBattle({
        ...state, gold: 120, wallLevel: 1, units, facilityLevels, stageIndex: 0, endlessWave: 0,
        activeChips: [], chipOptions: [], ultimateEnergy: 0, runKills: 0, aegisKills: 0, runBossKills: 0, runDamageLog: {},
        prestigeMedals: state.prestigeMedals + pendingMedals, prestigeCount: state.prestigeCount + 1, prestigeNeedsClear: true,
      }),
      buyMode: state.buyMode,
      toast: supplyToast(`战术重部署完成 · +${pendingMedals} 🎖️ 军功勋章`),
    });
    get().engine.onRestart?.();
    return true;
  },

  optimizeAndRetry: () => {
    const state = get();
    if (state.trialCampaign) return;
    state.runFullOptimization();
    get().restartGame();
  },

  restartGame: () => {
    const state = get();
    if (state.trialCampaign) return;
    clearTimeout(comboTimer);
    const breachMaxHp = maxBreach(state.talentLevels, state.relicLevels);
    set({
      ...resumeTimers(state),
      ...emptyCombo,
      activeChips: [], chipOptions: [], toast: null,
      runKills: 0, aegisKills: 0, runBossKills: 0, runDamageLog: {},
      notices: [],
      advisorCooldowns: {},
      unitDamageLog: {},
      liveDps: 0,
      waveIndex: 0,
      eliteGemClaimed: false,
      ...emptyBoss,
      breachHp: breachMaxHp, breachMaxHp,
      wallAegisUntil: 0,
      activeBuffs: [],
      gameOver: false,
    });
    get().engine.onRestart?.();
  },
}));

setHapticsEnabled(progress.hapticsEnabled);
useTowerStore.subscribe((state, prev) => {
  if (state.hapticsEnabled !== prev.hapticsEnabled) setHapticsEnabled(state.hapticsEnabled);
  if (state.skipTitleSplash !== prev.skipTitleSplash && state.offline) {
    saveGame(state, loadGame().savedAt);
    return;
  }
  if (state.themeId !== prev.themeId || state.wallSkinId !== prev.wallSkinId || state.equippedTitleId !== prev.equippedTitleId ||
      state.damageNumberMode !== prev.damageNumberMode || state.claimedMedals !== prev.claimedMedals ||
      state.bossBreaks !== prev.bossBreaks || state.meteorsIntercepted !== prev.meteorsIntercepted ||
      state.flawlessBossClears !== prev.flawlessBossClears || state.speed3Clears !== prev.speed3Clears ||
      state.graphicsQuality !== prev.graphicsQuality || state.muted !== prev.muted || state.volume !== prev.volume ||
      state.hapticsEnabled !== prev.hapticsEnabled || state.lowPowerMode !== prev.lowPowerMode ||
      state.bossBountyDate !== prev.bossBountyDate || state.bossBountyKills !== prev.bossBountyKills || state.bossBountyClaimed !== prev.bossBountyClaimed ||
      state.skipTitleSplash !== prev.skipTitleSplash || state.seenStoryIds !== prev.seenStoryIds || state.dailyBountyDate !== prev.dailyBountyDate ||
      state.dailyBountyProgress.casts !== prev.dailyBountyProgress.casts ||
      state.advisorEnabled !== prev.advisorEnabled || state.endlessWave !== prev.endlessWave || state.endlessUnlocked !== prev.endlessUnlocked ||
      state.bgmEnabled !== prev.bgmEnabled || state.bgmVolume !== prev.bgmVolume || state.bgmTrackMode !== prev.bgmTrackMode ||
      state.dailyMarketDate !== prev.dailyMarketDate || state.claimedMarketIds !== prev.claimedMarketIds ||
      state.wheelDate !== prev.wheelDate || state.freeSpinUsed !== prev.freeSpinUsed || state.paidSpinsToday !== prev.paidSpinsToday ||
      state.fieldEventsTriggered !== prev.fieldEventsTriggered || state.eliteKills !== prev.eliteKills ||
      state.gems !== prev.gems || state.bossKills !== prev.bossKills ||
      state.maxComboRecord !== prev.maxComboRecord || state.units !== prev.units || state.heroSpecs !== prev.heroSpecs || state.wallLevel !== prev.wallLevel ||
      state.facilityLevels !== prev.facilityLevels || state.relicLevels !== prev.relicLevels || state.encounteredBosses !== prev.encounteredBosses ||
      state.encounteredMobs !== prev.encounteredMobs || state.claimedBestiaryIds !== prev.claimedBestiaryIds ||
      state.equippedWeapons !== prev.equippedWeapons || state.weaponInventory !== prev.weaponInventory || state.buildLoadouts !== prev.buildLoadouts ||
      state.gemInventory !== prev.gemInventory || state.equippedGems !== prev.equippedGems ||
      state.discoveredWeaponKeys !== prev.discoveredWeaponKeys || state.claimedWeaponCodexTiers !== prev.claimedWeaponCodexTiers ||
      state.endlessHall !== prev.endlessHall || state.claimedEndlessMilestones !== prev.claimedEndlessMilestones ||
      state.talentLevels !== prev.talentLevels || state.stageIndex !== prev.stageIndex || state.gameOver !== prev.gameOver ||
      state.activeChips !== prev.activeChips || state.chipOptions !== prev.chipOptions ||
      state.autoPickChips !== prev.autoPickChips || state.tutorialDone !== prev.tutorialDone ||
      state.bestTrialDamage !== prev.bestTrialDamage || state.peakDpsRecord !== prev.peakDpsRecord || state.claimedTrialMilestones !== prev.claimedTrialMilestones ||
      state.passXp !== prev.passXp || state.claimedPassTiers !== prev.claimedPassTiers ||
      (!state.trialCampaign && !prev.trialCampaign && state.ultimateEnergy !== prev.ultimateEnergy) || state.ultimateCasts !== prev.ultimateCasts ||
      state.prestigeMedals !== prev.prestigeMedals || state.prestigeCount !== prev.prestigeCount ||
      state.autoUpgradeEnabled !== prev.autoUpgradeEnabled || state.autoSalvageBelow !== prev.autoSalvageBelow ||
      state.targetPriority !== prev.targetPriority || state.formationId !== prev.formationId || state.chronicle !== prev.chronicle ||
      state.streakDays !== prev.streakDays || state.lastStreakDate !== prev.lastStreakDate || state.perfectClearStreak !== prev.perfectClearStreak ||
      state.autoCast !== prev.autoCast || state.gameSpeed !== prev.gameSpeed || state.goldBoostUntil !== prev.goldBoostUntil) {
    state.save();
  }
});
