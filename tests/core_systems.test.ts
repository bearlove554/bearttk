import { afterEach, assert, beforeEach, describe, test, vi } from 'vitest';
import { describeNextAutoUpgradeGoal, pickNextAutoUpgrade } from '../src/data/autoUpgrade';
import { recommendTargetPriority, selectTargetZombie } from '../src/data/targeting';
import { buildPosterRows, POSTER_BRAND_HEADER } from '../src/engine/battlePoster';
import { BATTLE_PASS_TIERS, getBattlePassSummary, getClaimablePassTiers, getPassMaxLevelGap, getPassProgress, MAX_PASS_XP } from '../src/data/battlePass';
import { computeBuildBreakdown, computeHeroDpsShare, formatBuildSnapshot, getAttackFactorDiagnosis } from '../src/data/buildBreakdown';
import { computeAccountScore, evaluateAccountGrade, getNextAccountGradeGoal } from '../src/data/accountScore';
import { getCodexNextActionHint, getCodexOverview } from '../src/data/codexOverview';
import { getCosmeticCollectionProgress, getNextCosmeticUnlockHint } from '../src/data/cosmetics';
import { getLowestCompletionItem, getOverallCompletion } from '../src/data/completion';
import { evaluateBuildTips, getBuildReadinessSummary } from '../src/data/buildAdvisor';
import { evaluatePowerTier, getPowerTierGap, POWER_TIERS } from '../src/data/powerTier';
import { getBreachHealthStatus, getLastStandThresholdInfo, isLastStandActive, LAST_STAND_BONUS } from '../src/data/lastStand';
import { bossMomentumBonusPct, bossMomentumMultiplier, formatBossMomentumTooltip, getBossMomentumProgress } from '../src/data/bossMomentum';
import { getHotkeysByCategory, KEYBOARD_SHORTCUTS } from '../src/data/hotkeys';
import { getNextStageWeather, getStageWeather, getWeatherTacticalTip, WEATHER_DEFS } from '../src/data/weather';
import { filterWeaponsByRarity, getWeaponFilterCounts, sortWeapons, WEAPON_RARITY_FILTERS, WEAPON_SORT_MODES } from '../src/data/weaponSort';
import { CHRONICLE_MAX_ENTRIES, deriveCareerChronicle, getChronicleKindCounts, getLatestChronicleHighlight, recordChronicleEntry } from '../src/data/chronicle';
import { FORMATION_DEFS, getFormationDef, nextFormationId, recommendFormation } from '../src/data/formations';
import {
  countCombinableGems, GEM_CRAFT_SHARD_COST, GEM_DEFS, GEM_TYPES, getEmptyGemSlotsCount, getGemBonusValue, getGemCollectionStats, getGemCraftAffordability, getGemKey,
  getGemResonance, getGemTierDistribution, getGlobalGemGoldBonus, getHeroGemBonuses, getNextGemResonanceGoal, planAutoSocketGems, previewGemCombineResult,
} from '../src/data/gems';
import { getDailyMarketOffers, getDailyMarketSummary, getMarketOfferTag } from '../src/data/blackMarket';
import { BESTIARY, BESTIARY_REWARD, getBestiarySummary } from '../src/data/bestiary';
import { resolveBgmTrack, setBgmTempo, stopBgm, syncBgm } from '../src/engine/bgm';
import { triggerHaptic } from '../src/engine/haptics';
import { BOSS_ABILITIES, computeBossHealAmount, computeBossShieldHp, getBossAbility, getBossEnrageProgress, getBossPhaseCounterCue, resolveBossShieldHit } from '../src/data/bossAbilities';
import { chargeUltimateEnergy, clampUltimateEnergy, computeUltimateDamage, estimateUltimateChargeSteps, getUltimateReadiness, ULTIMATE_MAX_ENERGY } from '../src/data/ultimate';
import { BOUNTIES, canClaimBounty, canClaimBountyChest, freshBounties, getBountyChestCountdown, getDailyBountySummary } from '../src/data/bounties';
import { BOSS_BOUNTY_REWARD, canClaimBossBounty, formatBossBountySummary, getDailyBossBounty, getDailyBossBountyStatus } from '../src/data/bossBounty';
import { countPendingDailyTasks, getDailyChecklist, getDailyChecklistProgress } from '../src/data/dailyChecklist';
import { COMMANDER_TITLES, formatBattleReport, getCareerHighlightBadge, getCommanderRank, getNextTitleProgress, getTitleCollectionProgress, getUnlockedTitles } from '../src/data/careerProfile';
import { isThemeUnlocked, THEMES } from '../src/data/themes';
import { isWallSkinUnlocked, WALL_SKINS } from '../src/data/wallSkins';
import { getCollectionMastery, getMasteryRewardPoolSummary, getNextMasteryGoal } from '../src/data/collectionMastery';
import { calculateMvp, getDefeatAdvice, getDefeatHighlight, rankDamageSources } from '../src/data/defeatAdvice';
import { DPS_TRIAL_DURATION_SEC, estimateTrialTierProgress, getNewlyReachedTrialMilestones, getTrialMilestonesSummary, getTrialRating, TRIAL_MILESTONES } from '../src/data/dpsTrial';
import { isNewEndlessHallRecord, recordEndlessHallEntry, type EndlessHallEntry } from '../src/data/endlessHall';
import { ENDLESS_MILESTONES, getClaimableEndlessMilestones, getEndlessHallStats, getEndlessMilestonesSummary, getNextEndlessMilestone } from '../src/data/endlessMilestones';
import { ACHIEVEMENT_DEFS, DAILY_SUPPLY_DAYS, achievementProgress, formatRewardBadge, getClosestAchievementGoal, getSevenDaySupplySummary, localDateKey, remainingAchievementGems, sortAchievementsByPriority } from '../src/data/eventsAndAchievements';
import { advanceDailyStreak, getNextStreakTier, getStreakGoldBonus, getStreakStatusLabel, previousDateKey } from '../src/data/dailyStreak';
import { formatPerfectStreakBadge, getPerfectStreakProgress, isPerfectStreakMilestone, nextPerfectStreak, perfectStreakGoldBonusPct } from '../src/data/perfectStreak';
import { FACILITY_DEFS, MAX_FACILITY_LEVEL, facilityUpgradeCost, getFacilityStats, getFacilitySummary, getFacilityUpgradeDelta, previewUpgradeAllFacilities } from '../src/data/facilities';
import { computeGoldenRaiderGold, FIELD_EVENTS, getFieldEventDescription, pickFieldEvent } from '../src/data/fieldEvents';
import { HERO_BANTER, pickFormationBanter, pickHeroBanter } from '../src/data/heroBanter';
import { applyLoadoutWeapons, formatLoadoutSlotDetail, getArchetypeMatchCount, getLoadoutSlotsSummary, LOADOUT_SLOTS } from '../src/data/loadouts';
import { CHALLENGE_MEDALS, getChallengeMedalsSummary, sortMedalsByPriority } from '../src/data/medals';
import { BOSS_DEFS, CODEX_REWARD, getBossCodexSummary, getRelicShardsToMax, getRelicSummary, MAX_RELIC_LEVEL, previewUpgradeAllRelics, RELIC_COST, RELIC_DEFS, targetDamage } from '../src/data/relics';
import { aggregateResonanceBonuses, formatResonanceStripHint, getActiveResonances, getNextResonanceGoal, RESONANCE_DEFS } from '../src/data/resonances';
import { getSpecCompletionSummary, getSpecRoleTag, SPECIALIZATIONS, SPEC_UNLOCK_LEVEL } from '@/data/specializations';
import { battleWave, endlessWaveConfig, FINAL_STAGE as lastStage, getCampaignProgressSummary, getChapterClearProgress, getEndlessThreatTier, getStageWaveProgress, isEliteWave } from '../src/data/stages';
import { DAILY_MUTATORS, getDailyMutator, getMutatorCounterTip, getMutatorFocusTag } from '../src/data/mutators';
import { getNextStoryUnlockCountdown, getStoryGallerySummary, STORY_COMICS, nextStory, storyUnlocked } from '../src/data/storyComics';
import { freshSupplyWheel, getPrizeProbabilityPct, getSupplyWheelStatus, getWheelRareOddsPct, rollSupplyWheel, SUPPLY_WHEEL_PRIZES, WHEEL_MAX_PAID_SPINS, WHEEL_PAID_COST } from '../src/data/supplyWheel';
import { SYNERGIES, activeSynergies, applyStatusDamage, formatSynergyTooltip, getNextSynergyGoal, synergyBonuses } from '../src/data/synergies';
import { getNextSkillRune, getSkillRunesOverview, SKILL_RUNES, getSkillRuneModifiers, getUnlockedSkillRunes } from '../src/data/skillRunes';
import { TACTICAL_CHIPS, chipBonuses, getChipLoadoutSummary, getTopStackedChip, pickBestChip, rollChipOptions } from '../src/data/tacticalChips';
import { advanceTutorial, getTutorialProgress, getTutorialStep, resolveTutorialDone, TUTORIAL_REWARD_GEMS } from '../src/data/tutorial';
import { getNextWeaponCodexGoal, getWeaponCodex, getWeaponCodexRewardPool, WEAPON_CODEX_TIERS, weaponKey } from '../src/data/weaponCodex';
import {
  FORGE_COST, WEAPON_CAPACITY, aggregateWeaponBonuses, formatAffix, rollWeapon, salvageValue, shouldAutoSalvageWeapon,
  MAX_WEAPON_ENHANCE, getEnhancedAffixValue, weaponEnhanceCost, weaponPowerDelta,
  WEAPON_ASCEND_COST, ascendWeaponRarity, isWeapon,
  REFORGE_GEM_COST, REFORGE_SHARD_COST, getAutoSalvageDescription, getBagCapacityStatus, getEquippedGearSummary, getForgeAffordability, getWeaponPowerGrade, getWeaponReforgeAdvice, previewAscendAllEquipped, previewBagSummary, previewBestEquipChanges, previewCleanBagSafely, previewEnhanceAllEquipped, previewEnhanceWeaponMax, previewUnusedSalvage, reforgeWeaponAffixes, reforgeWeaponCost, weaponPowerScore, weaponRollQuality, type Weapon, type WeaponRarity,
} from '../src/data/weapons';
import {
  ACTIVE_SKILLS, HERO_BUFF_SKILLS, MAX_SKILL_LEVEL, MAX_TALENT_LEVEL, MAX_WALL_LEVEL, TALENT_DEFS, UNIT_DEFS,
  combatStats, computeBulkUnitUpgrade, countReadySkills, GAME_SPEED_LABELS, getActiveBuffsSummary, getBestValueUnitUpgrade, getGoldBoostRemaining, getNextComboTier, getNextUnitTrait, getQuestProgress, getSkillSummary, getSquadMaturitySummary, getTalentSummary, getWallRepairNeed, getWallUpgradeSummary, goldMultiplier, heroBuffCooldown, maxBreach, nextGameSpeed, previewUnlockAllUnits, previewUpgradeAllSkills, previewUpgradeAllTalents, previewUpgradeAllUnits, skillCooldown,
  unitAtLevel, unitAttack, unitDamage, unitUpgradeCost, wallUpgradeCost, type UnitId,
} from '../src/data/towerData';
import { buildSaveFilename, calculateOfflineEarnings, exportGame, formatOfflineCapLabel, getOfflineCapProgress, getSaveHealthSummary, importGame, loadGame, MAX_OFFLINE_SECONDS, newGame, previewNextStageOfflineBoost, previewOfflineYields, SAVE_KEY, type Progress } from '../src/engine/save';
import * as sfx from '../src/engine/sfx';
import { getBgmModeLabel } from '../src/engine/bgm';
import { formatCompactDamage, getComboVisualTier, getProjectileVisualTier, getWallVisualTier, SKILL_CALLOUTS } from '../src/game/combatVisuals';
import { createHoldRepeat } from '../src/hooks/useHoldRepeat';
import { ZombieTowerScene } from '../src/game/ZombieTowerScene';
import { computePendingPrestigeMedals, getNextPrestigeMedalHint, getPrestigeBonuses, getPrestigeUnlockStatus, previewPrestigeGain } from '../src/data/prestige';
import { comboBonus, computeTabAwayGold, flareGold, getActivityPlan, useTowerStore } from '../src/store/towerStore';

const { getState, setState, getInitialState } = useTowerStore;

vi.mock('phaser', () => ({ default: { Scene: class {}, GameObjects: { Container: class {} } } }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 0, 1, 12));
  const storage = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  });
  setState({ ...newGame(), offline: null, titleSplashOpen: false });
});

afterEach(() => {
  getState().restartGame();
  setState(getInitialState(), true);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Z39 single-affix reforging', () => {
  test.each(['epic', 'legendary'] as const)('preserves each %s slot in place and excludes its type from all new rolls', minRarity => {
    const weapon = rollWeapon({ minRarity, stageIndex: 24, rng: () => 0 });
    const before = structuredClone(weapon);
    for (const [index, locked] of weapon.affixes.entries()) {
      for (const roll of [0, 0.999]) {
        const rng = vi.fn(() => roll);
        const result = reforgeWeaponAffixes(weapon, rng, index);
        assert.strictEqual(result.affixes[index], locked);
        assert.deepEqual(result.affixes[index], before.affixes[index]);
        assert.lengthOf(rng.mock.calls, 2 * (weapon.affixes.length - 1));
        assert.equal(new Set(result.affixes.map(affix => affix.type)).size, weapon.affixes.length);
        assert.isTrue(isWeapon(result));
      }
    }
    assert.deepEqual(weapon, before);
  });

  test('rare gear and invalid indices use an ordinary roll', () => {
    const rng = () => 0.9;
    const rare = rollWeapon({ minRarity: 'rare', rng: () => 0 });
    const epic = rollWeapon({ minRarity: 'epic', rng: () => 0 });
    assert.deepEqual(reforgeWeaponAffixes(rare, rng, 0), reforgeWeaponAffixes(rare, rng));
    for (const index of [null, -1, 0.5, NaN, epic.affixes.length]) {
      assert.deepEqual(reforgeWeaponAffixes(epic, rng, index), reforgeWeaponAffixes(epic, rng));
    }
  });

  test.each(['shard', 'gem'] as const)('charges the locked %s price only on success and saves the retained affix', currency => {
    assert.deepEqual(reforgeWeaponCost(false), { shards: 1, gems: 8 });
    assert.deepEqual(reforgeWeaponCost(true), { shards: 2, gems: 12 });
    const weapon = rollWeapon({ heroId: 'laosi', minRarity: 'legendary', rng: () => 0 });
    setState({ equippedWeapons: { laosi: weapon }, relicShards: 1, gems: 11 });
    const before = getState();
    assert.isFalse(before.reforgeWeapon(weapon.id, currency, 0));
    assert.strictEqual(getState(), before);
    setState({ relicShards: 2, gems: 12 });
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    assert.isTrue(getState().reforgeWeapon(weapon.id, currency, 0));
    const saved = loadGame();
    assert.deepEqual([saved.relicShards, saved.gems], currency === 'shard' ? [0, 12] : [2, 0]);
    assert.deepEqual(saved.equippedWeapons.laosi, reforgeWeaponAffixes(weapon, () => 0.99, 0));
  });
});

describe('Z39 boss music tempo', () => {
  test('clamps unsafe rates even without a browser or active track', () => {
    try {
      assert.equal(setBgmTempo(0), 0.95);
      assert.equal(setBgmTempo(2), 1.12);
      assert.equal(setBgmTempo(1.07), 1.07);
      assert.equal(setBgmTempo(NaN), 1);
    } finally {
      stopBgm();
    }
  });

  test('accelerates both crossfading tracks smoothly, then cancels the surge and returns to normal', () => {
    const players: { playbackRate: number }[] = [];
    const frames = new Map<number, FrameRequestCallback>();
    let nextId = 0;
    let now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('document', new EventTarget());
    vi.stubGlobal('window', new EventTarget());
    vi.stubGlobal('requestAnimationFrame', (tick: FrameRequestCallback) => {
      frames.set(++nextId, tick);
      return nextId;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
    vi.stubGlobal('Audio', class {
      playbackRate = 1;
      paused = false;
      constructor() { players.push(this); }
      play() { return Promise.resolve(); }
      pause() { this.paused = true; }
    });
    const advance = (ms: number) => {
      now += ms;
      for (const [id, tick] of [...frames]) {
        frames.delete(id);
        tick(now);
      }
    };
    try {
      syncBgm(1, true, 0.35);
      syncBgm(2, true, 0.35);
      setBgmTempo(1.07);
      advance(100);
      assert.lengthOf(players, 2);
      assert.isAbove(players[0].playbackRate, 1);
      assert.isBelow(players[0].playbackRate, 1.07);
      assert.equal(players[1].playbackRate, players[0].playbackRate);
      setBgmTempo(1);
      advance(1000);
      assert.deepEqual(players.map(player => player.playbackRate), [1, 1]);
      for (const [requested, expected] of [[2, 1.12], [0, 0.95]]) {
        setBgmTempo(requested);
        advance(1000);
        assert.deepEqual(players.map(player => player.playbackRate), [expected, expected]);
      }
    } finally {
      stopBgm();
    }
  });
});

describe('Z39 mobile haptics', () => {
  test('old saves enable feedback by default; opting out survives storage, transfer and Prestige', () => {
    const legacy = JSON.parse(exportGame({ ...newGame(), gold: 777 }));
    delete legacy.hapticsEnabled;
    localStorage.setItem(SAVE_KEY, JSON.stringify(legacy));
    assert.isTrue(loadGame().hapticsEnabled);
    assert.isTrue(importGame(JSON.stringify(legacy))?.hapticsEnabled);
    assert.equal(loadGame().gold, 777);
    getState().setSettings({ hapticsEnabled: false });
    assert.isFalse(loadGame().hapticsEnabled);
    assert.isFalse(importGame(exportGame(getState()))?.hapticsEnabled);
    setState({ highestStageIndex: 7, stageIndex: 5 });
    assert.isTrue(getState().executePrestige());
    assert.isFalse(getState().hapticsEnabled);
    assert.isFalse(loadGame().hapticsEnabled);
  });

  test('disabled, missing and blocked vibration never interrupt gameplay', () => {
    const vibrate = vi.fn();
    vi.stubGlobal('navigator', { vibrate });
    getState().setSettings({ hapticsEnabled: false });
    triggerHaptic('heavy');
    assert.isEmpty(vibrate.mock.calls);
    getState().setSettings({ hapticsEnabled: true });
    triggerHaptic('tap');
    assert.deepEqual(vibrate.mock.calls, [[10]]);
    vibrate.mockImplementation(() => { throw new Error('blocked'); });
    assert.doesNotThrow(() => triggerHaptic('skill'));
    for (const navigator of [undefined, {}]) {
      vi.stubGlobal('navigator', navigator);
      assert.doesNotThrow(() => triggerHaptic('heavy'));
    }
  });

  test('only successful casts and legendary combat drops vibrate', () => {
    const vibrate = vi.fn();
    vi.stubGlobal('navigator', { vibrate });
    const { castSkill, castHeroBuff, castUltimate, addGoldAndKill } = getState();
    assert.isTrue(castSkill('lightning'));
    assert.isFalse(castSkill('lightning'));
    assert.isTrue(castHeroBuff('laosi'));
    assert.isFalse(castHeroBuff('laosi'));
    assert.isFalse(castUltimate());
    setState({ ultimateEnergy: ULTIMATE_MAX_ENERGY });
    assert.isTrue(castUltimate());
    const rng = vi.spyOn(Math, 'random').mockReturnValue(0);
    addGoldAndKill(100, true, true);
    rng.mockReturnValueOnce(0.99);
    addGoldAndKill(100, true, true);
    assert.deepEqual(vibrate.mock.calls, [[18], [18], [[20, 30, 28]], [[20, 30, 28]]]);
  });
});

describe('Z38 squad commands', () => {
  const walker = { x: 90, type: 'walker' };
  const runner = { x: 130, type: 'runner' };

  test('front selects the smallest x, preserves ties and leaves spawn order intact', () => {
    const tied = { ...walker, type: 'brute' };
    const candidates = [runner, walker, tied];
    assert.strictEqual(selectTargetZombie(candidates, 'front'), walker);
    assert.deepEqual(candidates, [runner, walker, tied]);
    for (const priority of ['front', 'boss-elite', 'ranged-flyer'] as const) {
      assert.isUndefined(selectTargetZombie([], priority));
      assert.strictEqual(selectTargetZombie([runner, walker], priority), walker);
    }
  });

  test('boss command focuses the nearest boss, treasure raider or mutant over normal mobs', () => {
    for (const special of [{ ...runner, isBoss: true }, { ...runner, isGolden: true },
      { ...runner, isElite: true }, { ...runner, type: 'golden' }]) {
      const boss = { type: 'boss', x: 260 };
      assert.strictEqual(selectTargetZombie([boss, walker, special], 'boss-elite'), special);
    }
  });

  test('air defense prioritizes both spitters and flyers, then returns to the front', () => {
    const flyer = { type: 'flyer', x: 255 };
    const spitter = { type: 'spitter', x: 186 };
    assert.strictEqual(selectTargetZombie([walker, flyer, spitter], 'ranged-flyer'), spitter);
    assert.strictEqual(selectTargetZombie([walker, flyer], 'ranged-flyer'), flyer);
    assert.strictEqual(selectTargetZombie([walker, flyer, spitter], 'boss-elite'), walker);
  });

  test('roof heroes and sentry aim at the same living priority target after grid kills', () => {
    const scene = new ZombieTowerScene();
    const flyer = { type: 'flyer', x: 255, y: 125, alive: true };
    const fireTurret = vi.fn();
    const flashMuzzle = vi.fn();
    const sprite = { y: 200, displayHeight: 50, displayWidth: 50, setX: vi.fn().mockReturnThis(), setAngle: vi.fn() };
    const tracer = { setOrigin: vi.fn().mockReturnThis(), setRotation: vi.fn().mockReturnThis(), setDepth: vi.fn() };
    Object.assign(scene, {
      zombies: [{ ...walker, y: 200, alive: true }, { ...flyer, x: 110, alive: false }, flyer], zombiesDirty: true,
      roofHeroes: [{ unitId: 'rifleman', fireTimer: 0, aura: { x: 42 }, sprite }],
      fireTurret, flashMuzzle, tracerTexture: vi.fn(), add: { image: () => tracer },
    });
    setState({ facilityLevels: { ...getState().facilityLevels, sentryTurret: 1 }, targetPriority: 'ranged-flyer' });
    scene['updateRoofFiring'](0.016);
    assert.strictEqual(fireTurret.mock.calls[0][0], flyer);
    const [originX, originY, angle] = flashMuzzle.mock.calls[0];
    assert.equal(angle, Math.atan2(flyer.y - originY, flyer.x - originX));
  });

  test('cycling, direct commands and Prestige preserve the saved preference', () => {
    assert.equal(getState().targetPriority, 'front');
    for (const priority of ['boss-elite', 'ranged-flyer', 'front']) {
      getState().cycleTargetPriority();
      assert.equal(getState().targetPriority, priority);
      assert.equal(loadGame().targetPriority, priority);
      assert.include(getState().toast!.message, '索敌');
    }
    getState().setTargetPriority('ranged-flyer');
    assert.equal(importGame(exportGame(getState()))?.targetPriority, 'ranged-flyer');
    setState({ highestStageIndex: 7, stageIndex: 5 });
    assert.isTrue(getState().executePrestige());
    assert.equal(getState().targetPriority, 'ranged-flyer');
    assert.equal(loadGame().targetPriority, 'ranged-flyer');
  });

  test('legacy imports and local saves default to front without resetting progress', () => {
    const legacy = JSON.parse(exportGame({ ...newGame(), gems: 123 }));
    delete legacy.targetPriority;
    const json = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY, json);
    for (const restored of [loadGame(), importGame(json)]) {
      assert.equal(restored?.targetPriority, 'front');
      assert.equal(restored?.gems, 123);
    }
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...legacy, targetPriority: 'invalid' }));
    assert.equal(loadGame().targetPriority, 'front');
  });
});

describe('Z38 battle poster', () => {
  test('formats career records, collection and both medal systems in paired rows', () => {
    const stats: Progress = { ...newGame(), highestStageIndex: 6, bestEndlessWave: 28, bestTrialDamage: 1234567,
      totalKills: 98765, bossKills: 60, maxComboRecord: 250, prestigeMedals: 12, claimedMedals: ['meteor-ace'] };
    const rows = buildPosterRows(stats);
    assert.equal(rows.length % 2, 0);
    assert.deepInclude(Object.fromEntries(rows.map(row => [row.label, row.value])), {
      最高防区: '2-3', 无尽纪录: '28 波', '60秒靶场最高伤': '1,234,567', 累计击杀: '98,765',
      首领击杀: '60', 最高连杀: '250', 图鉴收藏度: `${getCollectionMastery(stats).percent}%`,
      军功勋章: '12 枚', 荣誉挑战勋章: `1/${CHALLENGE_MEDALS.length}`,
    });
  });

  test('fresh and invalid records render clean values without NaN or undefined', () => {
    const fresh = newGame();
    const invalid = { ...fresh, bestTrialDamage: NaN, bossKills: Infinity, prestigeMedals: -10 };
    assert.deepEqual(buildPosterRows(invalid), buildPosterRows(fresh));
    for (const row of buildPosterRows(fresh)) {
      assert.isNotEmpty(row.value);
      assert.notMatch(row.value, /NaN|undefined|Infinity/);
    }
  });
});

describe('Z37 shipping container paint', () => {
  test('four palettes expose industrial body, rib, trim, hazard and preview colors', () => {
    assert.deepEqual(WALL_SKINS.map(skin => [skin.id, skin.icon, skin.name]), [
      ['classic', '🏗️', '工业彩漆'], ['obsidian', '🖤', '暗黑重甲'],
      ['crimson-forge', '🔥', '炽焰熔炉'], ['cyber-neon', '💎', '极光赛博'],
    ]);
    for (const skin of WALL_SKINS) {
      assert.isAbove(new Set<number>(skin.bodyColors).size, 1);
      for (const color of [...skin.bodyColors, skin.ribColor, skin.trimColor, skin.hazardColor]) {
        assert.isTrue(Number.isInteger(color) && color >= 0 && color <= 0xffffff);
      }
      assert.isAtLeast(skin.swatches.length, 3);
      for (const color of skin.swatches) assert.match(color, /^#[0-9a-f]{6}$/i);
    }
    assert.deepEqual(WALL_SKINS.filter(skin => isWallSkinUnlocked(skin, newGame())).map(skin => skin.id), ['classic']);
  });

  test.each([
    ['obsidian', 'wallLevel', 5], ['obsidian', 'highestStageIndex', 4],
    ['crimson-forge', 'bossKills', 3], ['crimson-forge', 'highestStageIndex', 8],
    ['cyber-neon', 'prestigeCount', 1], ['cyber-neon', 'bestEndlessWave', 5], ['cyber-neon', 'bestTrialDamage', 50_000],
  ] as const)('%s unlocks independently at %s = %i', (skin, stat, threshold) => {
    const initial = newGame();
    assert.isFalse(isWallSkinUnlocked(skin, { ...initial, [stat]: threshold - 1 }));
    assert.isTrue(isWallSkinUnlocked(skin, { ...initial, [stat]: threshold }));
  });

  test('only unlocked paint changes immediately, without restarting combat or upgrading the wall', () => {
    const onRestart = vi.fn();
    const onWallUpgraded = vi.fn();
    setState({ engine: { onRestart, onWallUpgraded }, waveIndex: 3 });
    const { setWallSkinId } = getState();
    for (const skin of WALL_SKINS.slice(1)) assert.isFalse(setWallSkinId(skin.id));
    assert.equal(getState().wallSkinId, 'classic');
    setState({ wallLevel: 5 });
    assert.isTrue(setWallSkinId('obsidian'));
    assert.isFalse(setWallSkinId('cyber-neon'));
    assert.equal(getState().wallSkinId, 'obsidian');
    assert.equal(loadGame().wallSkinId, 'obsidian');
    setState({ totalKills: 3, bossKills: 3, bestTrialDamage: 50_000 });
    for (const id of ['crimson-forge', 'cyber-neon', 'classic'] as const) {
      assert.isTrue(setWallSkinId(id));
      assert.equal(loadGame().wallSkinId, id);
      assert.equal(importGame(exportGame(getState()))?.wallSkinId, id);
    }
    assert.equal(getState().waveIndex, 3);
    assert.lengthOf(onRestart.mock.calls, 0);
    assert.lengthOf(onWallUpgraded.mock.calls, 0);
  });

  test('Prestige resets wall level but keeps the paint equipped and saved', () => {
    setState({ stageIndex: 7, highestStageIndex: 7, wallLevel: 5 });
    assert.isTrue(getState().setWallSkinId('obsidian'));
    assert.isTrue(getState().executePrestige());
    assert.equal(getState().wallLevel, 1);
    assert.equal(getState().wallSkinId, 'obsidian');
    assert.equal(loadGame().wallSkinId, 'obsidian');
    assert.equal(importGame(exportGame(getState()))?.wallSkinId, 'obsidian');
    assert.isTrue(getState().setWallSkinId('cyber-neon'));
  });

  test('legacy saves default to classic; locked and unknown paint cannot be imported', () => {
    const legacy = JSON.parse(exportGame(newGame()));
    delete legacy.wallSkinId;
    localStorage.setItem(SAVE_KEY, JSON.stringify(legacy));
    assert.equal(loadGame().wallSkinId, 'classic');
    assert.deepEqual(importGame(JSON.stringify(legacy)), newGame());
    for (const wallSkinId of ['obsidian', 'unknown']) {
      const invalid = JSON.stringify({ ...legacy, wallSkinId });
      localStorage.setItem(SAVE_KEY, invalid);
      assert.equal(loadGame().wallSkinId, 'classic');
      assert.isNull(importGame(invalid));
    }
  });
});

describe('Z36 weapon codex', () => {
  const rarities = ['common', 'rare', 'epic', 'legendary'] as const;
  const keys = UNIT_DEFS.flatMap(({ heroId }) => rarities.map(rarity => weaponKey(heroId, rarity)));

  test('each of the 20 hero/rarity pairs counts once and only claimed tiers boost critical chance', () => {
    assert.equal(weaponKey('laosi', 'rare'), 'laosi:rare');
    assert.equal(new Set(keys).size, 20);
    assert.include(getWeaponCodex(getState()), { collected: 0, total: 20, critPercent: 0 });
    assert.deepEqual(WEAPON_CODEX_TIERS.map(({ count, gems, shards }) => [count, gems, shards]), [
      [5, 10, 0], [10, 15, 0], [15, 20, 0], [20, 30, 2],
    ]);
    setState({ stageIndex: 7, highestStageIndex: 7, flawlessBossClears: 1, claimedMedals: ['flawless-boss'] });
    const { claimWeaponCodexTier, gems, relicShards } = getState();
    const baseline = computeBuildBreakdown(getState()).critChance;
    assert.isFalse(claimWeaponCodexTier(0));
    for (const [index, tier] of WEAPON_CODEX_TIERS.entries()) {
      const { count } = tier;
      setState({ discoveredWeaponKeys: keys.slice(0, count - 1) });
      assert.isFalse(getWeaponCodex(getState()).tiers[index].claimable);
      assert.isFalse(claimWeaponCodexTier(count));
      setState({ discoveredWeaponKeys: keys.slice(0, count) });
      const before = getState();
      const ready = getWeaponCodex(before);
      assert.include(ready, { collected: count, critPercent: index * 2 });
      assert.include(ready.tiers[index], { count, claimable: true, claimed: false });
      assert.isTrue(claimWeaponCodexTier(count));
      assert.isFalse(claimWeaponCodexTier(count));
      const state = getState();
      assert.include(state, { gems: before.gems + tier.gems, relicShards: before.relicShards + tier.shards });
      const claimed = getWeaponCodex(state);
      assert.include(claimed.tiers[index], { claimable: false, claimed: true });
      assert.equal(claimed.critPercent, (index + 1) * 2);
      const stats = combatStats(state.talentLevels, [], [], Date.now(), state.relicLevels, [], state.units,
        state.equippedWeapons, null, [], 0, state.heroSpecs, state.claimedMedals, state.claimedWeaponCodexTiers);
      assert.closeTo(stats.critChance, baseline + claimed.critPercent / 100, 1e-10);
      assert.closeTo(stats.critDamage, 2.04, 1e-10);
      assert.equal(computeBuildBreakdown(state).critChance, stats.critChance);
    }
    assert.isTrue(getState().executePrestige());
    for (const state of [getState(), loadGame(), importGame(exportGame(getState()))!]) {
      assert.include(state, { gems: gems + 75, relicShards: relicShards + 2 });
      assert.sameMembers(state.discoveredWeaponKeys, keys);
      assert.deepEqual(state.claimedWeaponCodexTiers, [5, 10, 15, 20]);
      assert.closeTo(computeBuildBreakdown(state).critChance, baseline + 0.08, 1e-10);
    }
    assert.isFalse(claimWeaponCodexTier(20));
  });

  test('forging duplicates, ascending and salvaging retain each hero and rarity exactly once', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    setState({ gems: 2 * FORGE_COST, gold: 600, relicShards: 2 });
    const { forgeWeapon, ascendWeapon, salvageUnusedWeapons } = getState();
    assert.isTrue(forgeWeapon());
    assert.isTrue(forgeWeapon());
    assert.lengthOf(getState().weaponInventory, 2);
    assert.deepEqual(getState().discoveredWeaponKeys, [weaponKey('laosi', 'rare')]);
    assert.isTrue(ascendWeapon(getState().weaponInventory[0].id));
    const discovered = [weaponKey('laosi', 'rare'), weaponKey('laosi', 'epic')];
    assert.sameMembers(getState().discoveredWeaponKeys, discovered);
    salvageUnusedWeapons();
    assert.isEmpty(getState().weaponInventory);
    for (const state of [getState(), loadGame(), importGame(exportGame(getState()))!]) {
      assert.sameMembers(state.discoveredWeaponKeys, discovered);
      assert.equal(getWeaponCodex(state).collected, 2);
    }
  });

  test('a boss drop counts even when the equipped hero auto-salvages it immediately', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    getState().openDrop(false);
    assert.deepEqual(getState().discoveredWeaponKeys, [weaponKey('laosi', 'common')]);
    assert.isTrue(getState().equipWeapon(getState().weaponInventory[0].id));
    getState().setAutoSalvageBelow('rare');
    getState().addGoldAndKill(100, true, true);
    assert.isEmpty(getState().weaponInventory);
    assert.sameMembers(getState().discoveredWeaponKeys, [weaponKey('laosi', 'common'), weaponKey('laosi', 'rare')]);
    assert.deepEqual(loadGame().discoveredWeaponKeys, getState().discoveredWeaponKeys);
  });

  test('claiming the full pass records all three weapon boxes in one action', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    setState({ passXp: MAX_PASS_XP });
    assert.isTrue(getState().claimAllPassTiers());
    assert.sameMembers(getState().discoveredWeaponKeys, rarities.slice(1).map(rarity => weaponKey('laosi', rarity)));
  });

  test('claim-all pays an existing tier and the tier unlocked by its pass box exactly once', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const rare = weaponKey('laosi', 'rare');
    const discoveredWeaponKeys = keys.filter(key => key !== rare).slice(0, 9);
    setState({ discoveredWeaponKeys, claimedSupplyDays: 1, lastSupplyDate: localDateKey(),
      passXp: 500, claimedPassTiers: [1, 2, 3, 4] });
    const { gems, claimAllActivityRewards } = getState();
    assert.equal(getActivityPlan(getState(), localDateKey()).claimedCount, 2);
    assert.include(claimAllActivityRewards(), { claimedCount: 3, weapons: 1, gems: 25 });
    assert.equal(claimAllActivityRewards().claimedCount, 0);
    assert.equal(getState().gems, gems + 25);
    assert.sameMembers(getState().discoveredWeaponKeys, [...discoveredWeaponKeys, rare]);
    assert.deepEqual(loadGame().claimedWeaponCodexTiers, [5, 10]);
  });

  test('market and wheel boxes register discoveries even when a full locked bag salvages the prize', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    setState({ gems: 18 });
    assert.isTrue(getState().buyMarketOffer('crate'));
    const epic = getState().weaponInventory[0];
    assert.deepEqual(getState().discoveredWeaponKeys, [weaponKey('laosi', 'epic')]);
    const weaponInventory = Array.from({ length: WEAPON_CAPACITY }, (_, index) => ({ ...epic, id: `locked-${index}`, locked: true }));
    setState({ weaponInventory });
    assert.equal(getState().spinSupplyWheel(() => 0.8)?.id, 'weapon-rare');
    assert.deepEqual(getState().weaponInventory, weaponInventory);
    assert.sameMembers(getState().discoveredWeaponKeys, [weaponKey('laosi', 'epic'), weaponKey('laosi', 'rare')]);
  });

  test('legacy saves recover unique discoveries from both equipped and stored weapons', () => {
    const equipped = rollWeapon({ heroId: 'laosi', rng: () => 0 });
    const stored = rollWeapon({ heroId: 'yanxiong', rng: () => 0 });
    const legacy = JSON.parse(exportGame(newGame()));
    delete legacy.discoveredWeaponKeys;
    delete legacy.claimedWeaponCodexTiers;
    legacy.equippedWeapons = { laosi: equipped };
    legacy.weaponInventory = [{ ...equipped, id: 'duplicate' }, { ...stored, id: 'stored' }];
    const json = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY, json);
    for (const state of [loadGame(), importGame(json)!]) {
      assert.sameMembers(state.discoveredWeaponKeys, [weaponKey('laosi', 'common'), weaponKey('yanxiong', 'common')]);
      assert.isEmpty(state.claimedWeaponCodexTiers);
    }
  });

  test('imports reject invalid or repeated keys and unknown, duplicate or unearned claims', () => {
    const saved = JSON.parse(exportGame(newGame()));
    const { count } = WEAPON_CODEX_TIERS[0];
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...saved,
      discoveredWeaponKeys: [...keys.slice(0, count), keys[0], 'unknown'], claimedWeaponCodexTiers: [count, count, 10, 99],
    }));
    const repaired = loadGame();
    assert.sameMembers(repaired.discoveredWeaponKeys, keys.slice(0, count));
    assert.deepEqual(repaired.claimedWeaponCodexTiers, [count]);
    for (const invalid of [
      { discoveredWeaponKeys: ['unknown'] }, { discoveredWeaponKeys: [keys[0], keys[0]] },
      { discoveredWeaponKeys: keys, claimedWeaponCodexTiers: [0] },
      { discoveredWeaponKeys: keys, claimedWeaponCodexTiers: [count, count] },
      { discoveredWeaponKeys: keys.slice(0, count - 1), claimedWeaponCodexTiers: [count] },
    ]) assert.isNull(importGame(JSON.stringify({ ...saved, ...invalid })));
  });
});

describe('Z36 Endless hall', () => {
  const entry: EndlessHallEntry = {
    wave: 2, kills: 2, date: '2026-01-01', mvpHeroId: 'yanxiong', mutatorName: getDailyMutator('2026-01-01').name,
  };

  test('keeps the top five by wave then kills without changing the previous hall', () => {
    const runs = [[3, 99], [8, 4], [6, 23], [8, 9], [5, 60], [4, 100], [10, 1]]
      .map(([wave, kills]) => ({ ...entry, wave, kills }));
    const previous = runs.slice(0, -1).reduce<EndlessHallEntry[]>(recordEndlessHallEntry, []);
    const hall = recordEndlessHallEntry(previous, runs[6]);
    assert.deepEqual(previous.map(run => run.wave), [8, 8, 6, 5, 4]);
    assert.deepEqual(hall.map(run => [run.wave, run.kills]), [[10, 1], [8, 9], [8, 4], [6, 23], [5, 60]]);
    assert.deepEqual(recordEndlessHallEntry(hall, runs[0]), hall);
  });

  test.each(['defeat', 'manual exit'])('%s records the active wave, run kills and MVP exactly once', reason => {
    setState({ stageIndex: lastStage, highestStageIndex: lastStage, endlessUnlocked: true, totalKills: 100 });
    const actions = getState();
    actions.enterEndless();
    actions.addGoldAndKill(10);
    actions.addUnitDamage({ shotgunner: 150 });
    actions.advanceStage();
    actions.resetDamageLog();
    actions.addUnitDamage({ rifleman: 40 });
    actions.addGoldAndKill(10);
    assert.include(getState(), { endlessWave: 2, bestEndlessWave: 1, runKills: 2 });
    assert.isEmpty(getState().endlessHall);
    if (reason === 'defeat') {
      actions.damageBreach(100);
      assert.isTrue(getState().gameOver);
      assert.deepEqual(getState().endlessHall, [entry]);
      assert.deepEqual(loadGame().endlessHall, [entry]);
      actions.damageBreach(100);
    }
    actions.teleport(lastStage);
    assert.include(getState(), { endlessWave: 0, runKills: 0, gameOver: false });
    assert.deepEqual(getState().endlessHall, [entry]);
    actions.teleport(0);
    actions.damageBreach(100);
    assert.isTrue(getState().gameOver);
    for (const state of [getState(), loadGame(), importGame(exportGame(getState()))!]) {
      assert.deepEqual(state.endlessHall, [entry]);
    }
  });

  test('leaving wave one without any damage uses the default hero and survives prestige', () => {
    setState({ stageIndex: lastStage, highestStageIndex: lastStage, endlessUnlocked: true });
    getState().enterEndless();
    getState().teleport(lastStage);
    assert.isTrue(getState().executePrestige());
    assert.deepEqual(loadGame().endlessHall, [{ ...entry, wave: 1, kills: 0, mvpHeroId: 'laosi' }]);
  });

  test('legacy saves start empty, local loads discard malformed runs and imports reject them', () => {
    const legacy = JSON.parse(exportGame(newGame()));
    delete legacy.endlessHall;
    localStorage.setItem(SAVE_KEY, JSON.stringify(legacy));
    assert.isEmpty(loadGame().endlessHall);
    assert.isEmpty(importGame(JSON.stringify(legacy))!.endlessHall);
    const invalid = [{ wave: 0 }, { wave: 1.5 }, { kills: -1 }, { kills: 1.5 }, { date: '2026-02-30' },
      { mvpHeroId: 'unknown' }, { mutatorName: '   ' }].map(fields => ({ ...entry, ...fields }));
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...legacy, endlessHall: [...invalid, entry] }));
    assert.deepEqual(loadGame().endlessHall, [entry]);
    for (const run of invalid) assert.isNull(importGame(JSON.stringify({ ...legacy, endlessHall: [run] })));
  });
});

describe('Z35 supply wheel', () => {
  test('each weighted prize covers its lower bound through just below the next boundary', () => {
    assert.deepEqual(SUPPLY_WHEEL_PRIZES.map(({ id, weight }) => [id, weight]), [
      ['gold-bag', 22], ['gems-8', 20], ['gems-15', 10], ['shard-1', 16],
      ['shard-2', 7], ['weapon-rare', 11], ['weapon-epic', 4], ['frenzy-boost', 10],
    ]);
    let start = 0;
    for (const prize of SUPPLY_WHEEL_PRIZES) {
      assert.deepEqual(rollSupplyWheel(() => start / 100), prize);
      start += prize.weight;
      assert.deepEqual(rollSupplyWheel(() => (start - 0.001) / 100), prize);
    }
    assert.equal(start, 100);
  });

  test('one free spin needs no gems; paid spins require ten up front and credit the net prize', () => {
    setState({ gems: 0 });
    const { spinSupplyWheel } = getState();
    assert.equal(spinSupplyWheel(() => 0.3)?.id, 'gems-8');
    assert.include(getState(), { gems: 8, freeSpinUsed: true, paidSpinsToday: 0 });
    const before = exportGame(getState());
    assert.isNull(spinSupplyWheel(() => 0.45));
    assert.equal(exportGame(getState()), before);
    assert.equal(WHEEL_PAID_COST, 10);
    setState({ gems: WHEEL_PAID_COST });
    assert.equal(spinSupplyWheel(() => 0.45)?.id, 'gems-15');
    assert.include(loadGame(), { gems: 15, freeSpinUsed: true, paidSpinsToday: 1 });
  });

  test('gold scales with the highest stage and each boost adds three minutes', () => {
    setState({ stageIndex: 1, highestStageIndex: 8, gems: 20 });
    const { spinSupplyWheel, gold } = getState();
    assert.equal(spinSupplyWheel(() => 0)?.id, 'gold-bag');
    assert.include(loadGame(), { gold: gold + 860, gems: 20, freeSpinUsed: true });
    const start = Date.now();
    assert.equal(spinSupplyWheel(() => 0.95)?.id, 'frenzy-boost');
    assert.equal(getState().goldBoostUntil, start + 180_000);
    vi.advanceTimersByTime(30_000);
    assert.equal(spinSupplyWheel(() => 0.95)?.id, 'frenzy-boost');
    assert.include(loadGame(), { goldBoostUntil: start + 360_000, gems: 0, paidSpinsToday: 2 });
  });

  test('both weapon boxes guarantee their minimum rarity and respect locked inventory on overflow', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const { spinSupplyWheel, gold } = getState();
    assert.equal(spinSupplyWheel(() => 0.8)?.id, 'weapon-rare');
    assert.equal(getState().weaponInventory[0].rarity, 'rare');
    assert.equal(spinSupplyWheel(() => 0.88)?.id, 'weapon-epic');
    assert.equal(getState().weaponInventory[0].rarity, 'epic');
    const salvage = salvageValue(getState().weaponInventory[0]);
    const weaponInventory = Array.from({ length: WEAPON_CAPACITY }, (_, index) => ({ ...rollWeapon(), id: `locked-${index}`, locked: true }));
    setState({ weaponInventory, gems: 10 });
    assert.equal(spinSupplyWheel(() => 0.88)?.id, 'weapon-epic');
    assert.deepEqual(getState().weaponInventory, weaponInventory);
    assert.include(loadGame(), { gold: gold + salvage.gold, relicShards: salvage.shards, gems: 0, paidSpinsToday: 2 });
  });

  test('five paid spins stay spent across saves and prestige, then reset at local midnight', () => {
    vi.setSystemTime(new Date(2026, 0, 1, 23, 59, 59));
    setState({ stageIndex: 7, highestStageIndex: 7, gems: 60 });
    const { spinSupplyWheel } = getState();
    assert.equal(spinSupplyWheel(() => 0.6)?.id, 'shard-1');
    assert.equal(WHEEL_MAX_PAID_SPINS, 5);
    for (let paid = 1; paid <= WHEEL_MAX_PAID_SPINS; paid++) {
      assert.equal(spinSupplyWheel(() => 0.7)?.id, 'shard-2');
      assert.include(getState(), { gems: 60 - paid * 10, relicShards: 1 + paid * 2, paidSpinsToday: paid });
    }
    assert.isTrue(getState().executePrestige());
    const spent = exportGame(getState());
    for (const state of [getState(), loadGame(), importGame(spent)!]) {
      assert.include(state, { wheelDate: '2026-01-01', freeSpinUsed: true, paidSpinsToday: 5, gems: 10, relicShards: 11 });
    }
    assert.isNull(spinSupplyWheel(() => 0.6));
    assert.equal(exportGame(getState()), spent);

    vi.advanceTimersByTime(1000);
    for (const state of [loadGame(), importGame(spent)!]) {
      assert.include(state, { wheelDate: '2026-01-02', freeSpinUsed: false, paidSpinsToday: 0, gems: 10, relicShards: 11 });
    }
    assert.equal(spinSupplyWheel(() => 0.6)?.id, 'shard-1');
    assert.include(loadGame(), { wheelDate: '2026-01-02', freeSpinUsed: true, paidSpinsToday: 0, gems: 10, relicShards: 12 });
    assert.equal(spinSupplyWheel(() => 0.7)?.id, 'shard-2');
    assert.include(getState(), { paidSpinsToday: 1, gems: 0, relicShards: 14 });
  });

  test('legacy saves start with a free spin and malformed wheel imports are rejected', () => {
    const legacy = JSON.parse(exportGame({ ...newGame(), gems: 91 }));
    delete legacy.wheelDate;
    delete legacy.freeSpinUsed;
    delete legacy.paidSpinsToday;
    const json = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY, json);
    for (const state of [loadGame(), importGame(json)!]) {
      assert.include(state, { wheelDate: localDateKey(), freeSpinUsed: false, paidSpinsToday: 0, gems: 91 });
    }
    for (const invalid of [{ wheelDate: '2026-02-30' }, { freeSpinUsed: 1 }, { paidSpinsToday: -1 },
      { paidSpinsToday: 1.5 }, { paidSpinsToday: 6 }]) {
      assert.isNull(importGame(JSON.stringify({ ...legacy, ...invalid })));
    }
  });
});

describe('Z35 activity rewards', () => {
  test.each(['offline', 'trial'])('blocks spins and bulk claims during %s without consuming rewards', mode => {
    setState({ totalKills: 100, passXp: 100 });
    if (mode === 'trial') assert.isTrue(getState().startDpsTrial());
    else setState({ offline: { seconds: 120, gold: 10, gems: 0, estimatedKills: 1 } });
    const before = exportGame(getState());
    assert.isNull(getState().spinSupplyWheel(() => 0));
    assert.deepEqual(getState().claimAllActivityRewards(), { claimedCount: 0, gold: 0, gems: 0, shards: 0, weapons: 0 });
    assert.equal(exportGame(getState()), before);
  });

  test('one claim includes the chest, pass tiers and mastery unlocked by other tabs', () => {
    const progress = newGame();
    progress.dailyBountyProgress = { kills: 120, casts: 4, upgrades: 6, drops: 1 };
    progress.passXp = 120;
    progress.totalKills = 120;
    progress.bossKills = 1;
    progress.encounteredBosses = ['ch1', 'ch2'];
    progress.bossDefeatCounts.ch1 = 1;
    progress.encounteredMobs = ['walker', 'runner'];
    progress.claimedBestiaryIds = ['walker'];
    progress.facilityLevels = { teslaGrid: 1, sentryTurret: 1, repairDrone: 1 };
    progress.relicLevels.star = 1;
    setState(progress);
    const before = getState();
    assert.isFalse(canClaimBountyChest(before));
    assert.isFalse(getCollectionMastery(before).tiers[0].claimable);
    assert.deepEqual(getClaimablePassTiers(before.passXp, before.claimedPassTiers).map(item => item.tier), [1]);

    const preview = getActivityPlan(before, localDateKey());
    const totals = before.claimAllActivityRewards();
    assert.deepEqual(totals, { claimedCount: 14, gold: 900, gems: 77, shards: 2, weapons: 0 });
    assert.equal(preview.claimedCount, totals.claimedCount);
    assert.equal(getState().toast?.message, '⚡ 已一键领取 14 项奖励！');
    assert.equal(getActivityPlan(getState(), localDateKey()).claimedCount, 0);
    for (const state of [getState(), loadGame(), importGame(exportGame(getState()))!]) {
      assert.equal(state.gold, before.gold + 900);
      assert.equal(state.gems, before.gems + 77);
      assert.equal(state.relicShards, before.relicShards + 2);
      assert.equal(state.claimedSupplyDays, 1);
      assert.equal(state.lastSupplyDate, localDateKey());
      assert.isFalse(state.freeSpinUsed);
      assert.equal(state.paidSpinsToday, 0);
      assert.sameMembers(state.claimedBounties, BOUNTIES.map(item => item.id));
      assert.isTrue(state.claimedBountyChest);
      assert.equal(state.passXp, 300);
      assert.sameMembers(state.claimedPassTiers, [1, 2, 3]);
      assert.sameMembers(state.claimedAchievements, ['kills-100', 'boss-1']);
      assert.deepEqual(state.claimedBossCodex, ['ch1']);
      assert.sameMembers(state.claimedBestiaryIds, ['walker', 'runner']);
      assert.deepEqual(state.claimedMasteryTiers, [20]);
    }
    const paid = exportGame(getState());
    assert.deepEqual(getState().claimAllActivityRewards(), { claimedCount: 0, gold: 0, gems: 0, shards: 0, weapons: 0 });
    assert.equal(exportGame(getState()), paid);
  });

  test('a full inventory defers the entire weapon tier but not other activity rewards', () => {
    const weaponInventory = Array.from({ length: WEAPON_CAPACITY }, () => rollWeapon());
    setState({ passXp: MAX_PASS_XP, claimedPassTiers: BATTLE_PASS_TIERS.slice(0, 19).map(item => item.tier), weaponInventory });
    const { claimAllActivityRewards, gems, gold } = getState();
    assert.deepEqual(claimAllActivityRewards(), { claimedCount: 1, gold: 200, gems: 3, shards: 0, weapons: 0 });
    assert.deepEqual(getState().weaponInventory, weaponInventory);
    assert.notInclude(getState().claimedPassTiers, 20);
    assert.equal(getState().gold, gold + 200);
    assert.equal(getState().gems, gems + 3);

    setState({ weaponInventory: weaponInventory.slice(1) });
    assert.deepEqual(claimAllActivityRewards(), { claimedCount: 1, gold: 0, gems: 30, shards: 0, weapons: 1 });
    assert.lengthOf(getState().weaponInventory, WEAPON_CAPACITY);
    assert.equal(getState().weaponInventory[0].rarity, 'legendary');
    assert.equal(getState().gems, gems + 33);
    assert.include(loadGame().claimedPassTiers, 20);
  });
});

describe('Z34 compact damage and challenge medals', () => {
  test('damage uses integer, 万 and 亿 precision with half-up rounding at the unit boundaries', () => {
    assert.deepEqual([0, 850, 9420, 9999, 10000, 10499, 10500, 12000, 100000, 254000].map(formatCompactDamage),
      ['0', '850', '9420', '9999', '1万', '1万', '1.1万', '1.2万', '10万', '25.4万']);
    assert.deepEqual([99_999_999, 100_000_000, 100_500_000, 125_000_000, 125_500_000].map(formatCompactDamage),
      ['10000万', '1.00亿', '1.01亿', '1.25亿', '1.26亿']);
  });

  test('settings immediately filter only damage, before lane allocation, and persist each switch', () => {
    const scene = new ZombieTowerScene();
    const spawnPopup = vi.fn();
    const damageLane = vi.fn(() => 100);
    Object.assign(scene, { spawnPopup, damageLane, zombies: [{ x: 100, y: 250, slowUntil: 0, chillUntil: 0 }] });
    const target = scene['zombies'][0];
    for (const damageNumberMode of ['full', 'crit-only', 'off', 'full'] as const) {
      getState().setSettings({ damageNumberMode });
      getState().save();
      assert.equal(loadGame().damageNumberMode, damageNumberMode);
      spawnPopup.mockClear();
      damageLane.mockClear();
      for (const effect of ['normal', 'zap', 'execute', 'slayer'] as const) scene['showDamage'](target, 12000, effect, false);
      scene['showDamage'](target, 125_000_000, 'normal', true);
      const special = ['ϟ 1.2万', '处决 1.2万', '1.2万', '⚡暴击 1.25亿'];
      const expected = damageNumberMode === 'full' ? ['1.2万', ...special] : damageNumberMode === 'crit-only' ? special : [];
      assert.deepEqual(spawnPopup.mock.calls.map(call => call[2]), expected);
      assert.lengthOf(damageLane.mock.calls, expected.length);
    }
  });

  test('legacy local and imported saves default to full numbers and no challenge progress', () => {
    const legacy = JSON.parse(exportGame({ ...newGame(), gems: 91 }));
    delete legacy.damageNumberMode;
    delete legacy.claimedMedals;
    for (const medal of CHALLENGE_MEDALS) delete legacy[medal.counter];
    const json = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY, json);
    for (const progress of [loadGame(), importGame(json)!]) {
      assert.equal(progress.gems, 91);
      assert.equal(progress.damageNumberMode, 'full');
      assert.isEmpty(progress.claimedMedals);
      assert.deepEqual(CHALLENGE_MEDALS.map(medal => progress[medal.counter]), [0, 0, 0, 0]);
    }
    assert.isNull(importGame(JSON.stringify({ ...legacy, damageNumberMode: 'unknown' })));
    assert.isNull(importGame(JSON.stringify({ ...legacy, bossBreaks: -1 })));
    assert.isNull(importGame(JSON.stringify({ ...legacy, claimedMedals: ['meteor-ace'] })));
  });

  test('checks wall HP at the boss kill, not after stage repair, and speed only at regular clears', () => {
    const { addGoldAndKill, advanceStage, breachMaxHp, setGameSpeed } = getState();
    addGoldAndKill(1);
    addGoldAndKill(1, false, true);
    setState({ breachHp: breachMaxHp - 1 });
    addGoldAndKill(1, true, true);
    advanceStage();
    assert.equal(getState().flawlessBossClears, 0);
    assert.equal(getState().speed3Clears, 0);
    setState({ chipOptions: [] });
    addGoldAndKill(1, true, true);
    assert.equal(getState().flawlessBossClears, 1);
    setGameSpeed(3);
    advanceStage();
    setState({ endlessWave: 5, chipOptions: [] });
    advanceStage();
    assert.equal(getState().speed3Clears, 1);
  });

  test('only actual midair shatters, charge interruptions and shield breaks count, even with damage off', () => {
    const vibrate = vi.fn();
    vi.stubGlobal('navigator', { vibrate });
    vi.stubGlobal('document', { hidden: false, querySelector: () => null });
    setState({ seenStoryIds: ['ch1'], damageNumberMode: 'off' });
    const scene = new ZombieTowerScene();
    const spawnPopup = vi.fn();
    const boss = {
      kind: 'boss', isBoss: true, alive: true, hp: 10000, maxHp: 10000, x: 200, y: 300,
      telegraph: { setText: vi.fn().mockReturnThis(), setColor: vi.fn().mockReturnThis(), setVisible: vi.fn() },
      ability: BOSS_ABILITIES[2], phase: 'meteor', shieldHp: 0,
    };
    Object.assign(scene, { boss, zombies: [boss], spawnPopup, syncBossHud: vi.fn(), playSkillFx: vi.fn(), impact: vi.fn() });
    for (const shattered of [false, true, true, true]) {
      Object.assign(boss, { meteor: { x: 100, y: 200, destroy: vi.fn() } });
      scene['resolveMeteor'](shattered);
      scene['resolveMeteor'](true);
    }
    assert.equal(getState().meteorsIntercepted, 3);
    assert.equal(spawnPopup.mock.calls[0][2], '🔥 陨石命中');
    assert.include(spawnPopup.mock.calls[1][2], '🪙 +25');
    for (let charge = 0; charge < 2; charge++) {
      Object.assign(boss, { ability: BOSS_ABILITIES[0], phase: 'charging' });
      scene['interruptCharge']();
      scene['interruptCharge']();
    }
    assert.equal(getState().bossBreaks, 2);
    Object.assign(boss, { ability: BOSS_ABILITIES[3], phase: 'shielded', shieldHp: 100 });
    scene['hitZombie'](scene['zombies'][0], 'rifleman', 50, 0);
    assert.equal(getState().bossBreaks, 2);
    scene['hitZombie'](scene['zombies'][0], 'rifleman', 50, 0);
    scene['hitZombie'](scene['zombies'][0], 'rifleman', 50, 0);
    assert.equal(getState().bossBreaks, 3);
    assert.equal(loadGame().bossBreaks, 3);
    assert.deepEqual(vibrate.mock.calls, Array(3).fill([[20, 30, 28]]));
    assert.equal(loadGame().meteorsIntercepted, 3);
  });

  test('each medal pays once and adds four crit damage points across saves and redeployment', () => {
    const { gems, claimMedal, setSettings } = getState();
    setSettings({ damageNumberMode: 'crit-only' });
    setState({ stageIndex: 7, highestStageIndex: 7, flawlessBossClears: 0, meteorsIntercepted: 2, bossBreaks: 2 });
    for (const { id } of CHALLENGE_MEDALS) assert.isFalse(claimMedal(id));
    setState({ flawlessBossClears: 1, meteorsIntercepted: 4, bossBreaks: 3, speed3Clears: 1 });
    assert.equal(computeBuildBreakdown(getState()).critDamage, 2);
    for (const [index, { id }] of CHALLENGE_MEDALS.entries()) {
      const before = getState().gems;
      assert.isTrue(claimMedal(id));
      assert.isFalse(claimMedal(id));
      assert.equal(getState().gems - before, id === 'speed-demon' ? 10 : 15);
      const state = getState();
      const stats = combatStats(state.talentLevels, [], [], Date.now(), state.relicLevels, [], state.units,
        state.equippedWeapons, null, [], 0, state.heroSpecs, state.claimedMedals);
      assert.closeTo(stats.critDamage, 2 + (index + 1) * 0.04, 1e-10);
      assert.equal(computeBuildBreakdown(state).critDamage, stats.critDamage);
    }
    assert.isTrue(getState().executePrestige());
    for (const state of [getState(), loadGame(), importGame(exportGame(getState()))!]) {
      assert.equal(state.gems, gems + 55);
      assert.equal(state.damageNumberMode, 'crit-only');
      assert.deepEqual(state.claimedMedals, CHALLENGE_MEDALS.map(medal => medal.id));
      assert.deepEqual(CHALLENGE_MEDALS.map(medal => state[medal.counter]), [1, 4, 3, 1]);
      assert.equal(computeBuildBreakdown(state).critDamage, 2.16);
    }
    assert.isFalse(claimMedal('flawless-boss'));
  });
});

describe('Z33 upgrade controls and combo fever', () => {
  test('the aura changes at the same kill counts as the gold bonus', () => {
    const kills = [0, 19, 20, 49, 50, 99, 100, 250];
    assert.deepEqual(kills.map(getComboVisualTier), [0, 0, 1, 1, 2, 2, 3, 3]);
    assert.deepEqual(kills.map(comboBonus), [0, 0, 10, 10, 25, 25, 50, 50]);
  });

  const pointer = {
    pointerId: 1, isPrimary: true, button: 0, currentTarget: { hasPointerCapture: () => false },
  } as unknown as React.PointerEvent<HTMLButtonElement>;

  function press() {
    vi.stubGlobal('window', new EventTarget());
    vi.stubGlobal('document', new EventTarget());
    const action = vi.fn();
    const repeat = createHoldRepeat(action, false);
    repeat.handlers.onPointerDown(pointer);
    return { action, repeat };
  }

  test('a tap fires immediately, ignores its follow-up click and preserves keyboard activation', () => {
    const { action, repeat } = press();
    assert.equal(action.mock.calls.length, 1);
    repeat.handlers.onPointerUp(pointer);
    repeat.handlers.onClick({ detail: 1 } as React.MouseEvent<HTMLButtonElement>);
    vi.advanceTimersByTime(500);
    assert.equal(action.mock.calls.length, 1);
    repeat.handlers.onClick({ detail: 0 } as React.MouseEvent<HTMLButtonElement>);
    assert.equal(action.mock.calls.length, 2);
  });

  test('holding uses the latest action at 360 ms and every 110 ms, then stays stopped after disabling', () => {
    const { action, repeat } = press();
    vi.advanceTimersByTime(359);
    assert.equal(action.mock.calls.length, 1);
    const latest = vi.fn();
    repeat.update(latest, false);
    vi.advanceTimersByTime(1);
    assert.equal(latest.mock.calls.length, 1);
    vi.advanceTimersByTime(109);
    assert.equal(latest.mock.calls.length, 1);
    vi.advanceTimersByTime(111);
    assert.equal(latest.mock.calls.length, 3);
    repeat.update(latest, true);
    repeat.handlers.onPointerDown(pointer);
    repeat.update(latest, false);
    vi.advanceTimersByTime(1000);
    assert.equal(latest.mock.calls.length, 3);
    assert.equal(vi.getTimerCount(), 0);
  });

  test.each(['onPointerUp', 'onPointerCancel', 'onPointerLeave'] as const)('%s cancels an active repeat', event => {
    const { action, repeat } = press();
    vi.advanceTimersByTime(360);
    repeat.handlers[event](pointer);
    vi.advanceTimersByTime(500);
    assert.equal(action.mock.calls.length, 2);
    assert.equal(vi.getTimerCount(), 0);
  });
});

describe('Z33 background resync', () => {
  test('tab gold has a two-minute threshold, fractional rates and an eight-hour ceiling', () => {
    assert.equal(computeTabAwayGold(119.999, 2.5), 0);
    assert.equal(computeTabAwayGold(120, 2.5), 300);
    assert.equal(computeTabAwayGold(301, 2.5), 752);
    assert.equal(computeTabAwayGold(28800, 2.5), 72000);
    assert.equal(computeTabAwayGold(86400, 2.5), 72000);
    assert.equal(computeTabAwayGold(NaN, 2), 0);
    assert.equal(computeTabAwayGold(120, Infinity), 0);
    assert.equal(computeTabAwayGold(120, -1), 0);
  });

  test('returns offline-rate gold once, saves immediately and leaves gems and the claim dialog alone', () => {
    setState({ seenStoryIds: ['ch1'], stageIndex: 1, highestStageIndex: 1 });
    const { gold, gems, getTotalDps, setTabHidden } = getState();
    const expected = calculateOfflineEarnings(0, getTotalDps(), 1, 120000).gold;
    setTabHidden(true);
    vi.advanceTimersByTime(60000);
    setTabHidden(true);
    vi.advanceTimersByTime(60000);
    setTabHidden(false);
    setTabHidden(false);
    assert.equal(getState().gold, gold + expected);
    assert.equal(loadGame().gold, gold + expected);
    assert.equal(loadGame().savedAt, Date.now());
    assert.equal(getState().gems, gems);
    assert.isNull(getState().offline);
    assert.equal(getState().toast?.portrait, 'whale_excited');
    assert.equal(getState().toast?.message, `🐋 欢迎回来！后台挂机收获 +${expected} 金币`);
  });

  test.each(['battlePaused', 'gameOver', 'trialActive', 'titleSplashOpen'] as const)('no payout when %s at departure or return', flag => {
    const { gold, setTabHidden } = getState();
    setState({ seenStoryIds: ['ch1'], [flag]: true });
    setTabHidden(true);
    vi.advanceTimersByTime(120000);
    setState({ [flag]: false });
    setTabHidden(false);
    setTabHidden(true);
    vi.advanceTimersByTime(120000);
    setState({ [flag]: true });
    setTabHidden(false);
    assert.equal(getState().gold, gold);
    assert.isNull(getState().offline);
    assert.isNull(getState().toast);
  });

  test('hiding pauses the track, returning resumes it unless disabled in the meantime', () => {
    const page = Object.assign(new EventTarget(), { hidden: false });
    vi.stubGlobal('document', page);
    vi.stubGlobal('window', new EventTarget());
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    const play = vi.fn();
    const pause = vi.fn();
    vi.stubGlobal('Audio', class {
      paused = true;
      play() { this.paused = false; play(); return Promise.resolve(); }
      pause() { this.paused = true; pause(); }
    });
    const hide = (hidden: boolean) => {
      page.hidden = hidden;
      page.dispatchEvent(new Event('visibilitychange'));
    };
    try {
      syncBgm(1, true, 0.4);
      hide(true);
      assert.equal(pause.mock.calls.length, 1);
      hide(false);
      assert.equal(play.mock.calls.length, 2);
      hide(true);
      syncBgm(1, false, 0.4);
      hide(false);
      assert.equal(play.mock.calls.length, 2);
    } finally {
      stopBgm();
    }
  });
});

describe('Z31 five-hero build loadouts', () => {
  const boss = { rifleman: 'pierce', shotgunner: 'dragonbreath', frostmage: 'aurora-shatter', rocket: 'executioner', sniper: 'inferno' };
  const farm = { rifleman: 'barrage', shotgunner: 'quake', frostmage: 'absolute-zero', rocket: 'bounty-hunter', sniper: 'flame-aegis' };
  const readyUnits = () => Object.fromEntries(UNIT_DEFS.map(({ id }) => [id, unitAtLevel(id, 15)]));

  test('swaps by owner, skips salvaged IDs and conserves every weapon without mutating either input', () => {
    const old = rollWeapon({ heroId: 'laosi', rng: () => 0.1 });
    const kept = rollWeapon({ heroId: 'xiaoshuo', rng: () => 0.2 });
    const rifle = { ...rollWeapon({ heroId: 'laosi', rng: () => 0.3 }), locked: true, enhanceLevel: 4 };
    const shotgun = rollWeapon({ heroId: 'yanxiong', rng: () => 0.4 });
    const spare = rollWeapon({ heroId: 'wangmengxin', rng: () => 0.5 });
    const equipped = Object.freeze({ laosi: old, xiaoshuo: kept });
    const inventory = Object.freeze([rifle, shotgun, spare]);
    const targets = { laosi: rifle.id, yanxiong: shotgun.id, xiaoshuo: 'salvaged', laopeng: spare.id };
    const result = applyLoadoutWeapons(equipped, inventory, targets);
    assert.deepEqual(result.equippedWeapons, { laosi: rifle, yanxiong: shotgun, xiaoshuo: kept });
    assert.sameMembers(result.weaponInventory, [old, spare]);
    assert.sameMembers([...Object.values(result.equippedWeapons), ...result.weaponInventory], [old, kept, ...inventory]);
    assert.deepEqual(applyLoadoutWeapons(result.equippedWeapons, result.weaponInventory, targets), result);
  });

  test('all three slots snapshot independently, auto-save and restore their own specs and current weapon instances', () => {
    const names = ['方案一 · 推图', '方案二 · 首领', '方案三 · 刷金'];
    const specs = [{ ...boss, rocket: 'bounty-hunter' }, boss, farm];
    const rifles = [0.2, 0.5, 0.9].map(roll => rollWeapon({ heroId: 'laosi', rng: () => roll }));
    const actions = getState();
    assert.equal(LOADOUT_SLOTS, 3);
    assert.isFalse(actions.applyBuildLoadout(0));
    setState({ units: readyUnits(), weaponInventory: rifles });
    for (const index of [0, 1, 2] as const) {
      setState({ heroSpecs: specs[index] });
      assert.isTrue(actions.equipWeapon(rifles[index].id));
      assert.isTrue(actions.saveBuildLoadout(index));
      assert.deepEqual(loadGame().buildLoadouts[index], {
        name: names[index], heroSpecs: specs[index], weaponIds: { laosi: rifles[index].id }, savedAt: Date.now(),
      });
    }
    assert.isTrue(actions.toggleWeaponLock(rifles[0].id));
    for (const index of [0, 1, 2] as const) {
      assert.isTrue(actions.applyBuildLoadout(index));
      assert.deepEqual(getState().heroSpecs, specs[index]);
      assert.equal(getState().equippedWeapons.laosi?.id, rifles[index].id);
      assert.lengthOf(getState().weaponInventory, 2);
      if (index === 0) assert.isTrue(getState().equippedWeapons.laosi?.locked);
    }
    assert.isTrue(actions.salvageWeapon(rifles[1].id));
    assert.isTrue(actions.applyBuildLoadout(1));
    assert.deepEqual(getState().heroSpecs, boss);
    assert.equal(getState().equippedWeapons.laosi?.id, rifles[2].id);
    assert.deepEqual(getState().weaponInventory.map(item => item.id), [rifles[0].id]);
  });

  test('smart builds change only unlocked Lv.15+ specs, leaving weapons and dormant choices intact', () => {
    const { applySmartArchetype } = getState();
    assert.isFalse(applySmartArchetype('boss-slayer'));
    assert.deepEqual(getState().heroSpecs, {});
    const equippedWeapons = { laosi: rollWeapon({ heroId: 'laosi', rng: () => 0.3 }) };
    setState({ equippedWeapons, units: { ...readyUnits(), shotgunner: unitAtLevel('shotgunner', 14), sniper: unitAtLevel('sniper', 0) },
      heroSpecs: { shotgunner: 'quake' } });
    assert.isTrue(applySmartArchetype('boss-slayer'));
    assert.deepEqual(getState().heroSpecs, { rifleman: 'pierce', shotgunner: 'quake', frostmage: 'aurora-shatter', rocket: 'executioner' });
    assert.isTrue(applySmartArchetype('gold-farm'));
    assert.deepEqual(getState().heroSpecs, { rifleman: 'barrage', shotgunner: 'quake', frostmage: 'absolute-zero', rocket: 'bounty-hunter' });
    setState({ units: readyUnits() });
    assert.isTrue(applySmartArchetype('boss-slayer'));
    assert.deepEqual(getState().heroSpecs, boss);
    assert.isTrue(applySmartArchetype('gold-farm'));
    assert.deepEqual(getState().heroSpecs, farm);
    assert.strictEqual(getState().equippedWeapons, equippedWeapons);
  });

  test('legacy saves migrate to three empty slots; Prestige and transfers retain slot positions and inactive specs', () => {
    const legacy = JSON.parse(exportGame(getState()));
    delete legacy.buildLoadouts;
    const json = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY, json);
    for (const progress of [newGame(), loadGame(), importGame(json)]) {
      assert.deepEqual(progress?.buildLoadouts, [null, null, null]);
    }
    setState({ units: readyUnits(), heroSpecs: boss, stageIndex: 7, highestStageIndex: lastStage });
    assert.isTrue(getState().saveBuildLoadout(2));
    const slots = getState().buildLoadouts;
    getState().applySmartArchetype('gold-farm');
    assert.isTrue(getState().executePrestige());
    assert.deepEqual(getState().buildLoadouts, slots);
    assert.deepEqual(loadGame().buildLoadouts, slots);
    assert.deepEqual(importGame(exportGame(getState()))?.buildLoadouts, slots);
    getState().applyBuildLoadout(2);
    assert.deepEqual(getState().heroSpecs, farm);
    setState({ units: readyUnits() });
    getState().applyBuildLoadout(2);
    assert.deepEqual(getState().heroSpecs, boss);
  });

  test('malformed slots cannot inject mismatched specs or shift neighboring slots', () => {
    getState().saveBuildLoadout(1);
    const saved = JSON.parse(exportGame(getState()));
    saved.buildLoadouts[0] = { ...saved.buildLoadouts[1], heroSpecs: { rifleman: 'quake' } };
    const json = JSON.stringify(saved);
    localStorage.setItem(SAVE_KEY, json);
    assert.deepEqual(loadGame().buildLoadouts, [null, saved.buildLoadouts[1], null]);
    assert.isNull(importGame(json));
  });
});

describe('Z28 battle pass', () => {
  test('each 100 XP unlocks one of 20 tiers and only the remainder counts toward the next', () => {
    assert.deepEqual(BATTLE_PASS_TIERS.map(reward => reward.tier), Array.from({ length: 20 }, (_, index) => index + 1));
    for (const [xp, level, currentXp] of [
      [-1, 0, 0], [NaN, 0, 0], [0, 0, 0], [99, 0, 99], [100, 1, 0], [345.9, 3, 45],
      [1999, 19, 99], [2000, 20, 0], [2050, 20, 0],
    ]) {
      assert.deepEqual(getPassProgress(xp), { level, currentXp, nextXp: 100, maxLevel: 20 });
      assert.deepEqual(getClaimablePassTiers(xp, []), BATTLE_PASS_TIERS.slice(0, level));
    }
    assert.deepEqual(getClaimablePassTiers(399, [2]), [BATTLE_PASS_TIERS[0], BATTLE_PASS_TIERS[2]]);
  });

  test('only real kills earn XP: 1 normal, 12 elite or 50 boss, never stacked', () => {
    const { addGoldAndKill } = getState();
    addGoldAndKill(100, false, true);
    assert.equal(getState().passXp, 0);
    addGoldAndKill(1);
    assert.equal(getState().passXp, 1);
    addGoldAndKill(1, true, false, undefined, true);
    assert.equal(getState().passXp, 13);
    addGoldAndKill(1, true, true);
    assert.equal(getState().passXp, 63);
    addGoldAndKill(1, true, true, undefined, true);
    assert.equal(getState().passXp, 113);
    assert.deepEqual(getState().claimedPassTiers, []);
  });

  test('campaign and endless clears each earn 35 XP; travel alone earns none', () => {
    setState({ stageIndex: lastStage, highestStageIndex: lastStage, autoPickChips: true });
    getState().advanceStage();
    assert.equal(getState().passXp, 35);
    getState().enterEndless();
    assert.equal(getState().passXp, 35);
    getState().advanceStage();
    assert.equal(getState().endlessWave, 2);
    assert.equal(getState().passXp, 70);
    getState().teleport(0);
    assert.equal(getState().passXp, 70);
  });

  test('each successful bounty claim earns 45 XP, not failed attempts or the bonus chest', () => {
    const { claimBounty, claimBountyChest } = getState();
    assert.isFalse(claimBounty('kills'));
    assert.equal(getState().passXp, 0);
    setState({ dailyBountyProgress: { kills: 120, casts: 4, upgrades: 6, drops: 1 } });
    for (const [index, { id }] of BOUNTIES.entries()) {
      assert.isTrue(claimBounty(id));
      assert.equal(getState().passXp, (index + 1) * 45);
      assert.isFalse(claimBounty(id));
      assert.equal(getState().passXp, (index + 1) * 45);
    }
    assert.isTrue(claimBountyChest());
    assert.equal(getState().passXp, 180);
  });

  test('trials grant 30 XP once per finish, never for campaign actions or early exits', () => {
    const { startDpsTrial, addTrialDamage, tickDpsTrial, exitDpsTrial } = getState();
    assert.isTrue(startDpsTrial());
    getState().addGoldAndKill(1, true, true);
    getState().advanceStage();
    addTrialDamage(10_000, 'rifleman');
    tickDpsTrial(59);
    exitDpsTrial();
    assert.equal(getState().passXp, 0);
    for (const expected of [30, 60]) {
      assert.isTrue(startDpsTrial());
      addTrialDamage(10_000, 'rifleman');
      tickDpsTrial(DPS_TRIAL_DURATION_SEC);
      tickDpsTrial(1);
      assert.equal(getState().passXp, expected);
      assert.equal(loadGame().passXp, expected);
    }
    exitDpsTrial();
    assert.equal(getState().passXp, 60);
  });

  test('XP stops at 2000 even when a reward overshoots or another source pays later', () => {
    setState({ passXp: 1999 });
    getState().addGoldAndKill(1, true, true);
    assert.equal(getState().passXp, 2000);
    getState().advanceStage();
    assert.equal(getState().passXp, 2000);
    assert.equal(loadGame().passXp, 2000);
    assert.deepEqual(getState().claimedPassTiers, []);
  });

  test('pending offline earnings block individual and bulk claims until collected', () => {
    setState({ passXp: 200 });
    getState().resume(Date.now() - 120_000);
    assert.ok(getState().offline);
    const before = exportGame(getState());
    getState().claimPassTier(1);
    getState().claimAllPassTiers();
    assert.equal(exportGame(getState()), before);
    getState().claimOffline();
    getState().claimAllPassTiers();
    assert.deepEqual(getState().claimedPassTiers, [1, 2]);
  });

  test('locked, invalid and duplicate claims pay nothing; claim-all skips paid and locked tiers', () => {
    setState({ passXp: 399 });
    const { claimPassTier, claimAllPassTiers, gold, gems, relicShards } = getState();
    const before = exportGame(getState());
    for (const tier of [0, 1.5, 4, 21]) claimPassTier(tier);
    assert.equal(exportGame(getState()), before);
    claimPassTier(2);
    assert.deepEqual(getState().claimedPassTiers, [2]);
    assert.equal(getState().gems, gems + 6);
    const once = exportGame(getState());
    claimPassTier(2);
    assert.equal(exportGame(getState()), once);
    claimAllPassTiers();
    assert.sameMembers(getState().claimedPassTiers, [1, 2, 3]);
    assert.equal(getState().passXp, 399);
    assert.equal(getState().gold, gold + 500);
    assert.equal(getState().gems, gems + 6);
    assert.equal(getState().relicShards, relicShards + 1);
    const all = exportGame(getState());
    claimAllPassTiers();
    assert.equal(exportGame(getState()), all);
  });

  test('milestones 5, 10, 15 and 20 grant their specified weapons, shards and gems', () => {
    assert.deepEqual(BATTLE_PASS_TIERS.filter(reward => reward.tier % 5 === 0), [
      { tier: 5, weapon: 'rare' }, { tier: 10, weapon: 'epic' },
      { tier: 15, shards: 2, gems: 18 }, { tier: 20, weapon: 'legendary', gems: 30 },
    ]);
    vi.spyOn(Math, 'random').mockReturnValue(0);
    setState({ passXp: 2000 });
    const { claimPassTier, gems, relicShards } = getState();
    claimPassTier(5);
    assert.deepEqual(getState().weaponInventory.map(item => item.rarity), ['rare']);
    claimPassTier(10);
    assert.sameMembers(getState().weaponInventory.map(item => item.rarity), ['rare', 'epic']);
    claimPassTier(15);
    assert.equal(getState().gems, gems + 18);
    assert.equal(getState().relicShards, relicShards + 2);
    claimPassTier(20);
    assert.equal(getState().gems, gems + 48);
    assert.sameMembers(getState().weaponInventory.map(item => item.rarity), ['rare', 'epic', 'legendary']);
    assert.sameMembers(getState().claimedPassTiers, [5, 10, 15, 20]);
  });

  test('claim-all pays every currency and guaranteed weapon exactly once at the cap', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    setState({ passXp: 2000 });
    const { gold, gems, relicShards, claimAllPassTiers } = getState();
    claimAllPassTiers();
    assert.equal(getState().gold, gold + 25_700);
    assert.equal(getState().gems, gems + 148);
    assert.equal(getState().relicShards, relicShards + 8);
    assert.sameMembers(getState().weaponInventory.map(item => item.rarity), ['rare', 'epic', 'legendary']);
    assert.deepEqual(getClaimablePassTiers(2000, getState().claimedPassTiers), []);
    assert.sameMembers(loadGame().claimedPassTiers, getState().claimedPassTiers);
    const paid = exportGame(getState());
    claimAllPassTiers();
    assert.equal(exportGame(getState()), paid);
  });

  test('a full backpack defers weapon tiers including tier 20 gems without blocking other rewards', () => {
    const weaponInventory = Array.from({ length: WEAPON_CAPACITY }, () => rollWeapon());
    setState({ passXp: 2000, weaponInventory });
    const { claimPassTier, claimAllPassTiers, gems, gold, relicShards } = getState();
    const before = exportGame(getState());
    for (const tier of [5, 10, 20]) claimPassTier(tier);
    assert.equal(exportGame(getState()), before);
    claimAllPassTiers();
    assert.deepEqual(getState().weaponInventory, weaponInventory);
    assert.equal(getState().gold, gold + 25_700);
    assert.equal(getState().gems, gems + 118);
    assert.equal(getState().relicShards, relicShards + 8);
    assert.deepEqual(getClaimablePassTiers(2000, getState().claimedPassTiers).map(item => item.tier), [5, 10, 20]);
    setState({ weaponInventory: weaponInventory.slice(1) });
    claimPassTier(20);
    assert.lengthOf(getState().weaponInventory, WEAPON_CAPACITY);
    assert.include(getState().claimedPassTiers, 20);
    assert.equal(getState().gems, gems + 148);
    assert.equal(getState().weaponInventory[0].rarity, 'legendary');
    const once = exportGame(getState());
    claimPassTier(20);
    assert.equal(exportGame(getState()), once);
  });

  test('claim-all fills the last slot in tier order and saves the remaining weapons for later', () => {
    const weaponInventory = Array.from({ length: WEAPON_CAPACITY - 1 }, () => rollWeapon());
    setState({ passXp: 2000, weaponInventory });
    const { gems, claimAllPassTiers } = getState();
    claimAllPassTiers();
    assert.lengthOf(getState().weaponInventory, WEAPON_CAPACITY);
    assert.deepEqual(getState().weaponInventory.slice(1), weaponInventory);
    assert.equal(getState().gems, gems + 118);
    const saved = loadGame();
    assert.deepEqual(getClaimablePassTiers(saved.passXp, saved.claimedPassTiers).map(item => item.tier), [10, 20]);
    setState({ weaponInventory: getState().weaponInventory.slice(0, -2) });
    claimAllPassTiers();
    assert.lengthOf(getState().weaponInventory, WEAPON_CAPACITY);
    assert.lengthOf(getState().claimedPassTiers, 20);
    assert.equal(getState().gems, gems + 148);
  });

  test('legacy saves start at zero and invalid or unearned claims cannot survive migration', () => {
    const legacy = JSON.parse(exportGame({ ...newGame(), gold: 987 }));
    delete legacy.passXp;
    delete legacy.claimedPassTiers;
    const json = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY, json);
    for (const progress of [loadGame(), importGame(json)]) {
      assert.ok(progress);
      assert.equal(progress.gold, 987);
      assert.equal(progress.passXp, 0);
      assert.deepEqual(progress.claimedPassTiers, []);
    }
    const invalid = JSON.stringify({ ...legacy, passXp: 250, claimedPassTiers: [0, 1, 1, 1.5, 3, 21] });
    localStorage.setItem(SAVE_KEY, invalid);
    assert.deepEqual(loadGame().claimedPassTiers, [1]);
    assert.isNull(importGame(invalid));
    for (const [passXp, expected] of [[-1, 0], [1.5, 0], [2001, 2000]]) {
      const corrupt = JSON.stringify({ ...legacy, passXp, claimedPassTiers: [] });
      localStorage.setItem(SAVE_KEY, corrupt);
      assert.equal(loadGame().passXp, expected);
      assert.isNull(importGame(corrupt));
    }
  });

  test('XP saves independently and prestige preserves both earned progress and spent claims', () => {
    setState({ passXp: 245 });
    assert.equal(loadGame().passXp, 245);
    getState().claimPassTier(1);
    assert.deepEqual(loadGame().claimedPassTiers, [1]);
    setState({ stageIndex: 8, highestStageIndex: 8 });
    assert.isTrue(getState().executePrestige());
    for (const progress of [getState(), loadGame(), importGame(exportGame(getState()))]) {
      assert.ok(progress);
      assert.equal(progress.passXp, 245);
      assert.deepEqual(progress.claimedPassTiers, [1]);
      assert.deepEqual(getClaimablePassTiers(progress.passXp, progress.claimedPassTiers), [BATTLE_PASS_TIERS[1]]);
    }
    const redeployed = exportGame(getState());
    getState().claimPassTier(1);
    assert.equal(exportGame(getState()), redeployed);
  });
});

describe('Z28 battle pause', () => {
  test('manual pause cannot latch over a blocking screen', () => {
    const { toggleBattlePause } = getState();
    setState({ titleSplashOpen: true });
    toggleBattlePause();
    assert.isFalse(getState().battlePaused);
    setState({ titleSplashOpen: false, activeStoryId: 'ch1' });
    toggleBattlePause();
    assert.isFalse(getState().battlePaused);
    setState({ activeStoryId: null, chipOptions: ['weld', 'loot', 'diamond'] });
    toggleBattlePause();
    assert.isFalse(getState().battlePaused);
    setState({ chipOptions: [], gameOver: true });
    toggleBattlePause();
    assert.isFalse(getState().battlePaused);
    assert.equal(getState().battlePausedAt, 0);
  });

  test('pause freezes the combat clock, cooldowns, buffs, aegis and remaining combo time', () => {
    const { castSkill, castHeroBuff, addGoldAndKill, toggleBattlePause, getCombatTime } = getState();
    assert.isTrue(castSkill('missile'));
    assert.isTrue(castHeroBuff('laosi'));
    addGoldAndKill(1);
    setState({ wallAegisUntil: Date.now() + 3000 });
    vi.advanceTimersByTime(1000);
    const before = getState();
    const pausedAt = Date.now();
    toggleBattlePause();
    assert.isTrue(getState().battlePaused);
    assert.equal(getState().battlePausedAt, pausedAt);
    vi.advanceTimersByTime(60_000);
    assert.equal(getCombatTime(), pausedAt);
    assert.equal(getState().comboCount, 1);
    toggleBattlePause();
    const resumed = getState();
    assert.isFalse(resumed.battlePaused);
    assert.equal(resumed.battlePausedAt, 0);
    assert.equal(getCombatTime(), Date.now());
    assert.equal(resumed.skillCooldowns.missile, before.skillCooldowns.missile + 60_000);
    assert.equal(resumed.heroCooldowns.laosi, before.heroCooldowns.laosi + 60_000);
    assert.equal(resumed.activeBuffs[0].expiresAt, before.activeBuffs[0].expiresAt + 60_000);
    assert.equal(resumed.wallAegisUntil, before.wallAegisUntil + 60_000);
    assert.equal(resumed.comboExpiresAt, before.comboExpiresAt + 60_000);
    vi.advanceTimersByTime(before.comboExpiresAt - pausedAt - 1);
    assert.equal(getState().comboCount, 1);
    vi.advanceTimersByTime(1);
    assert.equal(getState().comboCount, 0);
  });

  test('paused combat blocks damage, XP, drops, casts and automatic spending without saving pause state', () => {
    setState({ gold: 1000, autoUpgradeEnabled: true, ultimateEnergy: 100 });
    const state = getState();
    const before = exportGame(state);
    state.toggleBattlePause();
    assert.isTrue(getState().battlePaused);
    state.damageBreach(2);
    assert.equal(getState().breachHp, state.breachHp);
    assert.equal(state.addGoldAndKill(100, true, true), 0);
    assert.equal(state.openDrop(false), '');
    assert.isFalse(state.castSkill('missile'));
    assert.isFalse(state.castHeroBuff('laosi'));
    assert.isFalse(state.castUltimate());
    assert.isFalse(state.runAutoUpgrade());
    assert.equal(exportGame(getState()), before);
    assert.notProperty(JSON.parse(before), 'battlePaused');
    assert.notProperty(JSON.parse(before), 'battlePausedAt');
    state.toggleBattlePause();
    assert.isTrue(state.castSkill('missile'));
  });

  test('restart, travel, stage clear, prestige and restore all clear manual pause', () => {
    function checkReset(transition: () => void) {
      getState().toggleBattlePause();
      assert.isTrue(getState().battlePaused);
      transition();
      assert.isFalse(getState().battlePaused);
      assert.equal(getState().battlePausedAt, 0);
    }
    setState({ highestStageIndex: lastStage, stageIndex: 8, endlessUnlocked: true, autoPickChips: true });
    const { restartGame, teleport, advanceStage, enterEndless, executePrestige, restoreProgress } = getState();
    checkReset(restartGame);
    checkReset(() => teleport(7));
    checkReset(advanceStage);
    checkReset(enterEndless);
    checkReset(() => assert.isTrue(executePrestige()));
    checkReset(() => assert.isTrue(restoreProgress(newGame())));
  });

  test('entering and leaving a trial clear pause, and a paused trial takes neither time nor damage', () => {
    const { toggleBattlePause, startDpsTrial, addTrialDamage, tickDpsTrial, exitDpsTrial } = getState();
    toggleBattlePause();
    assert.isTrue(getState().battlePaused);
    assert.isTrue(startDpsTrial());
    assert.isFalse(getState().battlePaused);
    assert.equal(getState().battlePausedAt, 0);
    tickDpsTrial(5);
    addTrialDamage(100, 'rifleman');
    toggleBattlePause();
    assert.isTrue(getState().battlePaused);
    tickDpsTrial(60);
    addTrialDamage(200, 'rifleman');
    assert.equal(getState().trialTimeLeft, 55);
    assert.equal(getState().trialDamage, 100);
    assert.equal(getState().passXp, 0);
    exitDpsTrial();
    assert.isFalse(getState().battlePaused);
    assert.equal(getState().battlePausedAt, 0);
    assert.isFalse(getState().trialActive);
  });
});

describe('live build breakdown', () => {
  test('all attack factors stack with shared rate, crit, cooldown, kill gold and boss bonuses', () => {
    const now = Date.now();
    const weapon = rollWeapon({ heroId: 'laosi', minRarity: 'epic', rng: () => 0 });
    const state = newGame();
    setState({
      units: Object.fromEntries(UNIT_DEFS.map(({ id }) => [id, unitAtLevel(id, 25)])),
      heroSpecs: { sniper: 'flame-aegis', rocket: 'bounty-hunter' },
      activeChips: ['incendiary', 'incendiary', 'loot', 'precision', 'headshot', 'reload', 'slayer', 'magazine'],
      talentLevels: { ...state.talentLevels, fireRate: 2, critChance: 2, critDamage: 1, goldBonus: 1 },
      relicLevels: { ...state.relicLevels, bond: 2, horn: 1, abacus: 2, tome: 2, star: 2 },
      equippedWeapons: { laosi: { ...weapon, affixes: [{ type: 'goldPct', value: 10 }] } },
      claimedAchievements: ['kills-100', 'kills-500'], claimedMasteryTiers: [25, 50], prestigeMedals: 3,
      activeBuffs: ['laopeng', 'laosi', 'ammo-overclock'].map(id => ({ id, expiresAt: now + 5, title: id, color: '', heroId: '' })),
      endlessWave: 1, dailyMutator: DAILY_MUTATORS.find(item => item.id === 'forge-fury'),
      goldBoostUntil: now + 10, comboCount: 50, comboExpiresAt: now + 5,
    });
    const build = computeBuildBreakdown(getState(), now);
    assert.closeTo(build.attackMultiplier, 1.06 * 1.2 * 1.18 * 1.3 * 1.1 * 1.24 * 2.2 * 1.1 * 1.22, 1e-10);
    assert.closeTo(build.fireRateMultiplier, 1.16 * 2 * 1.05 * 1.16 * 1.08 * 1.35, 1e-10);
    assert.closeTo(build.critChance, 0.08 + 0.06 + 0.05 + 0.06 + 0.15, 1e-10);
    assert.closeTo(build.critDamage, 2.65, 1e-10);
    assert.closeTo(build.skillCooldownReduction, 1 - 0.92 * 0.9 * 0.88 * 0.9, 1e-10);
    assert.closeTo(build.goldDropMultiplier, 1.15 * 1.24 * 1.1 * 1.18 * 1.18 * 1.22 * 1.2 * 2 * 1.25, 1e-10);
    assert.closeTo(build.bossDamageBonus, 1.3 * 1.25 - 1, 1e-10);
    assert.lengthOf(build.resonances, 1);
    assert.lengthOf(build.synergies, 4);
    const expired = computeBuildBreakdown({ ...getState(), endlessWave: 0 }, now + 10);
    assert.equal(expired.attackSources.buff, 1);
    assert.isNull(expired.mutator);
    assert.closeTo(expired.attackMultiplier, build.attackMultiplier / 2.2 / 1.22, 1e-10);
    assert.closeTo(expired.goldDropMultiplier, build.goldDropMultiplier / 2.5, 1e-10);
  });

  test('only applies the endless mutator in combat and caps the displayed crit chance', () => {
    const state = { ...newGame(), dailyMutator: DAILY_MUTATORS[0], endlessWave: 1 };
    assert.equal(computeBuildBreakdown(state).goldDropMultiplier, 1.25);
    assert.equal(computeBuildBreakdown({ ...state, trialActive: true }).critDamage, 2);
    assert.equal(computeBuildBreakdown({ ...state, activeChips: Array(22).fill('precision') }).critChance, 1);
  });
});

describe('battlefield jukebox and save compatibility', () => {
  test('chapter changes respect a lock and switching back to auto immediately selects the chapter', () => {
    assert.deepEqual([1, 2, 3, 4].map(chapter => resolveBgmTrack(chapter)), ['oldtown', 'harbor', 'refinery', 'dam']);
    const tracks: string[] = [];
    vi.stubGlobal('document', new EventTarget());
    vi.stubGlobal('window', new EventTarget());
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.stubGlobal('Audio', class {
      constructor(url: string) { tracks.push(url.split('/').pop()!); }
      play() { return Promise.resolve(); }
      pause() {}
    });
    try {
      syncBgm(2, true, 0.3, 0);
      syncBgm(3, true, 0.4, 0);
      syncBgm(3, true, 0.4, 3);
      syncBgm(3, true, 0.4, 'auto');
      syncBgm(1, false, 0.4, 1);
      assert.deepEqual(tracks, ['bgm_oldtown.mp3', 'bgm_dam.mp3', 'bgm_refinery.mp3']);
    } finally {
      stopBgm();
    }
  });

  test('legacy and malformed local saves default to auto; numeric zero and all locks survive transfer and prestige', () => {
    const legacy = JSON.parse(exportGame(newGame()));
    for (const key of ['bgmTrackMode', 'claimedMarketIds', 'dailyMarketDate']) delete legacy[key];
    localStorage.setItem(SAVE_KEY, JSON.stringify(legacy));
    assert.equal(loadGame().bgmTrackMode, 'auto');
    assert.deepEqual(importGame(JSON.stringify(legacy)), newGame());
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...legacy, bgmTrackMode: 4 }));
    assert.equal(loadGame().bgmTrackMode, 'auto');
    for (const bgmTrackMode of [0, 1, 2, 3, 'auto', 0] as const) {
      getState().setSettings({ bgmTrackMode });
      assert.equal(loadGame().bgmTrackMode, bgmTrackMode);
      assert.equal(importGame(exportGame(getState()))?.bgmTrackMode, bgmTrackMode);
    }
    setState({ highestStageIndex: 8, stageIndex: 8 });
    assert.isTrue(getState().executePrestige());
    assert.equal(getState().bgmTrackMode, 0);
  });
});

describe('daily black market', () => {
  test('three deterministic deals rotate the exchange price by local day and scale with progress', () => {
    const today = localDateKey();
    const offers = getDailyMarketOffers(today);
    assert.deepEqual(offers, getDailyMarketOffers(today));
    assert.deepEqual(offers.map(offer => offer.id), ['shard', 'exchange', 'crate']);
    assert.isAtLeast(offers[1].cost, 800);
    assert.isAbove(getDailyMarketOffers(today, lastStage)[1].cost, offers[1].cost);
    assert.notDeepEqual(offers, getDailyMarketOffers('2026-01-02'));
  });

  test('all three deals pay exactly once, persist through prestige and refresh at local midnight', () => {
    const { buyMarketOffer } = getState();
    const price = getDailyMarketOffers(localDateKey(), 8)[1].cost;
    setState({ highestStageIndex: 8, stageIndex: 8, gold: price, gems: 30 });
    assert.isTrue(buyMarketOffer('shard'));
    assert.equal(getState().gems, 21);
    assert.equal(getState().relicShards, 1);
    assert.isTrue(buyMarketOffer('exchange'));
    assert.equal(getState().gold, 0);
    assert.equal(getState().gems, 27);
    assert.isTrue(buyMarketOffer('crate'));
    assert.equal(getState().gems, 9);
    assert.lengthOf(getState().weaponInventory, 1);
    assert.include(['epic', 'legendary'], getState().weaponInventory[0].rarity);
    assert.deepEqual(loadGame().claimedMarketIds, ['shard', 'exchange', 'crate']);
    assert.isTrue(getState().executePrestige());
    setState({ gems: 50, gold: price });
    const transfer = exportGame(getState());
    for (const offer of getDailyMarketOffers(localDateKey())) assert.isFalse(buyMarketOffer(offer.id));
    assert.equal(exportGame(getState()), transfer);
    assert.deepEqual(importGame(transfer)?.claimedMarketIds, getState().claimedMarketIds);
    vi.setSystemTime(new Date(2026, 0, 2, 0, 0));
    assert.deepEqual(importGame(transfer)?.claimedMarketIds, []);
    assert.deepEqual(loadGame().claimedMarketIds, []);
    assert.isTrue(buyMarketOffer('shard'));
    assert.equal(getState().dailyMarketDate, '2026-01-02');
    assert.deepEqual(loadGame().claimedMarketIds, ['shard']);
    assert.equal(getState().relicShards, 2);
  });

  test('insufficient funds and full inventory never spend a claim or charge for a lost weapon', () => {
    setState({ gold: 799, gems: 8 });
    for (const offer of getDailyMarketOffers(localDateKey())) assert.isFalse(getState().buyMarketOffer(offer.id));
    setState({ gems: 18, weaponInventory: Array.from({ length: WEAPON_CAPACITY }, () => rollWeapon()) });
    assert.isFalse(getState().buyMarketOffer('crate'));
    assert.equal(getState().gems, 18);
    assert.deepEqual(getState().claimedMarketIds, []);
  });
});

describe('battlefield encounters and rooftop banter', () => {
  test('three distinct encounters occupy equal, deterministic RNG bands', () => {
    assert.deepEqual(FIELD_EVENTS.map(event => [event.id, event.icon, event.name]), [
      ['golden-raider', '💰', '黄金财宝尸突袭'], ['ammo-overclock', '⚡', '弹药超载狂欢'],
      ['allied-airstrike', '✈️', '盟军空袭支援'],
    ]);
    for (const [index, event] of FIELD_EVENTS.entries()) {
      assert.equal(pickFieldEvent(() => index / 3), event);
      assert.equal(pickFieldEvent(() => (index + 0.999) / 3), event);
    }
  });

  test('raider gold follows 35 seconds of base wave income in both modes', () => {
    assert.equal(computeGoldenRaiderGold(0, 0), Math.round(35 * 2 / 0.72 * 10));
    for (let stage = 1; stage <= lastStage; stage++) {
      assert.isAbove(computeGoldenRaiderGold(stage, 0), computeGoldenRaiderGold(stage - 1, 0));
    }
    assert.equal(computeGoldenRaiderGold(lastStage, 1), Math.round(35 * 3 / 0.4 * 10 * endlessWaveConfig(1).goldScale));
    assert.isAbove(computeGoldenRaiderGold(lastStage, 20), computeGoldenRaiderGold(lastStage, 1));
  });

  test('a raider pays once per kill and beams a rare or better weapon only below 25%', () => {
    const point = { x: 270, y: 370 };
    const beam = vi.fn();
    const { gold, gems, addGoldAndKill } = getState();
    getState().registerEngine({ onWeaponDrop: beam });
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.25);
    const reward = computeGoldenRaiderGold(0, 0);
    assert.equal(addGoldAndKill('golden-raider', true, false, point), reward);
    assert.equal(beam.mock.calls.length, 0);
    random.mockReturnValue(0.24999);
    addGoldAndKill('golden-raider', true, false, point);
    const result = getState();
    assert.deepEqual([result.totalKills, result.gold, result.gems], [2, gold + 2 * reward, gems + 4]);
    assert.lengthOf(result.weaponInventory, 1);
    assert.equal(result.weaponInventory[0].rarity, 'rare');
    assert.deepEqual(beam.mock.calls, [[result.weaponInventory[0], point]]);
  });

  test('each hero has three or four distinct quips plus boss and combo responses', () => {
    assert.sameMembers(Object.keys(HERO_BANTER), UNIT_DEFS.map(hero => hero.heroId));
    for (const { heroId } of UNIT_DEFS) {
      const lines = HERO_BANTER[heroId];
      assert.oneOf(lines.length, [3, 4]);
      lines.forEach((line, index) => assert.equal(pickHeroBanter(heroId, () => index / lines.length), line));
      const boss = pickHeroBanter(heroId, () => 0, 'boss');
      const combo = pickHeroBanter(heroId, () => 0, 'combo');
      assert.equal(new Set([...lines, boss, combo]).size, lines.length + 2);
    }
  });

  test('overclock boosts actual squad attacks and DPS for 12 active seconds, excluding pauses', () => {
    const { talentLevels, triggerFieldEvent, getTotalDps, pauseOverclock } = getState();
    const attacks = () => UNIT_DEFS.map(def => unitAttack(def, unitAtLevel(def.id, 1), combatStats(talentLevels, getState().activeBuffs)));
    const baseline = attacks();
    const dps = getTotalDps();
    assert.isTrue(triggerFieldEvent('ammo-overclock'));
    attacks().forEach((attack, index) => {
      assert.closeTo(attack.rate, baseline[index].rate * 1.35, 1e-9);
      assert.closeTo(attack.critChance, baseline[index].critChance + 0.15, 1e-9);
    });
    vi.advanceTimersByTime(5000);
    pauseOverclock(true);
    vi.advanceTimersByTime(30000);
    pauseOverclock(false);
    vi.advanceTimersByTime(6999);
    assert.isAbove(getTotalDps(), dps);
    vi.advanceTimersByTime(1);
    assert.equal(getTotalDps(), dps);
    assert.deepEqual(attacks(), baseline);
  });

  test('legacy saves default to zero and only the career counter survives trial, stage and prestige resets', () => {
    const legacy = JSON.parse(exportGame(newGame()));
    delete legacy.fieldEventsTriggered;
    const json = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY, json);
    assert.equal(loadGame().fieldEventsTriggered, 0);
    assert.equal(importGame(json)?.fieldEventsTriggered, 0);
    const { triggerFieldEvent, startDpsTrial, exitDpsTrial, advanceStage, executePrestige } = getState();
    setState({ gameOver: true });
    assert.isFalse(triggerFieldEvent('golden-raider'));
    setState({ gameOver: false, stageIndex: 6, highestStageIndex: 6 });
    triggerFieldEvent('ammo-overclock');
    assert.isTrue(startDpsTrial());
    assert.isFalse(triggerFieldEvent('allied-airstrike'));
    exitDpsTrial();
    assert.isEmpty(getState().activeBuffs);
    triggerFieldEvent('ammo-overclock');
    advanceStage();
    assert.isEmpty(getState().activeBuffs);
    assert.isFalse(triggerFieldEvent('golden-raider'));
    setState({ chipOptions: [] });
    triggerFieldEvent('ammo-overclock');
    assert.equal(loadGame().fieldEventsTriggered, 3);
    assert.isTrue(executePrestige());
    assert.isEmpty(getState().activeBuffs);
    assert.equal(importGame(exportGame(getState()))?.fieldEventsTriggered, 3);
  });
});

describe('battlefield themes and commander titles', () => {
  test('each theme unlocks at either inclusive milestone without restarting the battle', () => {
    const onRestart = vi.fn();
    setState({ engine: { onRestart }, waveIndex: 3, highestStageIndex: 3, totalKills: 299, bestTrialDamage: 9999 });
    assert.deepEqual(THEMES.filter(theme => isThemeUnlocked(theme, getState())).map(theme => theme.id), ['cyber-night']);
    assert.isFalse(getState().setThemeId('blood-moon'));
    assert.isFalse(getState().setThemeId('aurora-frost'));
    assert.equal(getState().themeId, 'cyber-night');
    setState({ totalKills: 300 });
    assert.isTrue(getState().setThemeId('blood-moon'));
    assert.equal(loadGame().themeId, 'blood-moon');
    setState({ highestStageIndex: 7, totalKills: 0 });
    assert.isFalse(getState().setThemeId('aurora-frost'));
    assert.equal(getState().themeId, 'blood-moon');
    setState({ bestTrialDamage: 10000 });
    assert.isTrue(getState().setThemeId('aurora-frost'));
    assert.equal(loadGame().themeId, 'aurora-frost');
    assert.equal(importGame(exportGame(getState()))?.themeId, 'aurora-frost');
    assert.isTrue(getState().setThemeId('cyber-night'));
    assert.equal(loadGame().themeId, 'cyber-night');
    assert.isTrue(isThemeUnlocked('blood-moon', { ...newGame(), highestStageIndex: 4 }));
    assert.isTrue(isThemeUnlocked('aurora-frost', { ...newGame(), highestStageIndex: 8 }));
    assert.equal(getState().waveIndex, 3);
    assert.lengthOf(onRestart.mock.calls, 0);
  });

  test('each title unlocks independently and only the equipped title appears in the report', () => {
    const below = { totalKills: 499, bossKills: 4, maxComboRecord: 49, bestTrialDamage: 49999, bestEndlessWave: 4, prestigeCount: 0 };
    setState(below);
    assert.deepEqual(getUnlockedTitles(getState()).map(title => title.id), ['rookie']);
    assert.include(formatBattleReport(getState()), '🛡️ 末日新兵');
    for (const title of COMMANDER_TITLES.slice(1)) assert.isFalse(getState().equipTitle(title.id));
    assert.equal(getState().equippedTitleId, 'rookie');
    for (const [id, milestone] of [
      ['reaper', { totalKills: 500 }], ['slayer', { bossKills: 5 }], ['berserker', { maxComboRecord: 50 }],
      ['gunner', { bestTrialDamage: 50000 }], ['abyssal', { bestEndlessWave: 5 }], ['abyssal', { prestigeCount: 1 }],
    ] as const) {
      const stats = { ...below, ...milestone };
      assert.deepEqual(getUnlockedTitles(stats).map(title => title.id), ['rookie', id]);
    }
    setState({ totalKills: 500, bossKills: 5, maxComboRecord: 50, bestTrialDamage: 50000, prestigeCount: 1 });
    assert.lengthOf(getUnlockedTitles(getState()), 6);
    for (const title of COMMANDER_TITLES) {
      assert.isTrue(getState().equipTitle(title.id));
      assert.equal(loadGame().equippedTitleId, title.id);
      const report = formatBattleReport(getState());
      assert.include(report, `${title.icon} ${title.name}`);
      for (const other of COMMANDER_TITLES) if (other !== title) assert.notInclude(report, other.name);
    }
  });

  test('legacy saves receive defaults; locked or unknown selections cannot be imported', () => {
    const legacy = JSON.parse(exportGame(newGame()));
    delete legacy.themeId;
    delete legacy.equippedTitleId;
    const json = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY, json);
    assert.deepEqual(importGame(json), newGame());
    assert.deepEqual(loadGame(), { ...newGame(), savedAt: legacy.savedAt });
    for (const invalid of [{ themeId: 'blood-moon' }, { equippedTitleId: 'gunner' }, { themeId: 'unknown' }, { equippedTitleId: 'unknown' }]) {
      const tampered = JSON.stringify({ ...legacy, ...invalid });
      localStorage.setItem(SAVE_KEY, tampered);
      assert.equal(loadGame().themeId, 'cyber-night');
      assert.equal(loadGame().equippedTitleId, 'rookie');
      assert.isNull(importGame(tampered));
    }
  });

  test('prestige preserves both selections through saving and transfer', () => {
    setState({ stageIndex: 8, highestStageIndex: 8, totalKills: 500 });
    assert.isTrue(getState().setThemeId('aurora-frost'));
    assert.isTrue(getState().equipTitle('reaper'));
    assert.isTrue(getState().executePrestige());
    assert.equal(getState().stageIndex, 0);
    for (const state of [getState(), loadGame(), importGame(exportGame(getState()))]) {
      assert.ok(state);
      assert.equal(state.themeId, 'aurora-frost');
      assert.equal(state.equippedTitleId, 'reaper');
      assert.include(formatBattleReport(state), '💀 尸潮收割者');
    }
    assert.isTrue(getState().equipTitle('abyssal'));
  });
});

describe('60-second extreme firepower trial', () => {
  test('grades and one-time rewards change exactly at the six inclusive thresholds', () => {
    assert.equal(DPS_TRIAL_DURATION_SEC, 60);
    assert.equal(getTrialRating(0), 'C');
    assert.deepEqual(getNewlyReachedTrialMilestones(9999, []), []);
    const thresholds = [10_000, 50_000, 200_000, 1_000_000, 5_000_000, 20_000_000];
    const grades = ['C', 'B', 'A', 'S', 'SS', 'SSS'];
    assert.deepEqual(TRIAL_MILESTONES.map(tier => tier.damage), thresholds);
    assert.deepEqual(TRIAL_MILESTONES.map(tier => [tier.gems, tier.shards]), [[8, 0], [12, 0], [16, 1], [20, 1], [25, 2], [35, 2]]);
    const claimed: string[] = [];
    thresholds.forEach((threshold, index) => {
      assert.equal(getTrialRating(threshold - 1), grades[Math.max(0, index - 1)]);
      assert.equal(getTrialRating(threshold), grades[index]);
      assert.deepEqual(getNewlyReachedTrialMilestones(threshold, claimed), [TRIAL_MILESTONES[index]]);
      claimed.push(TRIAL_MILESTONES[index].id);
    });
    assert.deepEqual(getNewlyReachedTrialMilestones(99_999_999, claimed), []);
  });

  test('settles the final hit once, keeps peak and MVP, and pays only new tiers on retries', () => {
    const onTrialChange = vi.fn();
    getState().registerEngine({ onTrialChange });
    setState({ stageIndex: 7, highestStageIndex: 7, waveIndex: 3, wallLevel: 5, breachHp: 4, ultimateEnergy: 31 });
    const { gems, relicShards, startDpsTrial, tickDpsTrial, addTrialDamage, exitDpsTrial } = getState();
    assert.isTrue(startDpsTrial());
    assert.isFalse(startDpsTrial());
    assert.equal(getState().trialTimeLeft, 60);
    addTrialDamage(80_000, 'rifleman');
    addTrialDamage(40_000, 'shotgunner', true);
    assert.equal(getState().ultimateEnergy, 10);
    assert.isTrue(getState().castSkill('missile'));
    assert.equal(getState().ultimateEnergy, 20);
    tickDpsTrial(59.9);
    assert.isNull(getState().trialResult);
    assert.equal(getState().trialDamage, 120_000);
    addTrialDamage(80_000, 'ultimate');
    tickDpsTrial(0.1);
    tickDpsTrial(1);
    addTrialDamage(1_000_000, 'rifleman');
    const settled = getState();
    assert.isFalse(settled.trialActive);
    assert.equal(settled.trialTimeLeft, 0);
    assert.equal(calculateMvp(settled.trialDamageLog)?.unitId, 'rifleman');
    assert.deepEqual(settled.runDamageLog, {});
    assert.deepEqual(settled.trialResult, {
      damage: 200_000, peakDps: 120_000, rating: 'A', isNewRecord: true,
      newlyUnlockedIds: TRIAL_MILESTONES.slice(0, 3).map(tier => tier.id), gemsEarned: 36, shardsEarned: 1,
    });
    assert.equal(settled.toast?.portrait, 'whale_excited');
    assert.equal(loadGame().bestTrialDamage, 200_000);
    assert.deepEqual(loadGame().claimedTrialMilestones, settled.trialResult!.newlyUnlockedIds);
    assert.isTrue(startDpsTrial());
    assert.equal(getState().trialDamage, 0);
    assert.isNull(getState().trialResult);
    addTrialDamage(200_000, 'teslaGrid');
    tickDpsTrial(60);
    assert.isFalse(getState().trialResult!.isNewRecord);
    assert.deepEqual(getState().trialResult!.newlyUnlockedIds, []);
    assert.deepEqual([getState().gems, getState().relicShards], [gems + 36, relicShards + 1]);
    startDpsTrial();
    addTrialDamage(20_000_000, 'sentryTurret');
    tickDpsTrial(61);
    assert.deepEqual([getState().gems, getState().relicShards], [gems + 116, relicShards + 6]);
    exitDpsTrial();
    const restored = getState();
    assert.isNull(restored.trialResult);
    assert.deepEqual([restored.stageIndex, restored.waveIndex, restored.wallLevel, restored.breachHp, restored.ultimateEnergy], [7, 3, 5, 4, 31]);
    assert.deepEqual(onTrialChange.mock.calls, [[true], [true], [true], [false]]);
  });

  test('early exit discards damage and protects campaign HP, energy, counters and active loadout', () => {
    const mutator = getDailyMutator(localDateKey());
    setState({ stageIndex: lastStage, highestStageIndex: lastStage, endlessUnlocked: true, endlessWave: 7,
      dailyMutator: mutator, ultimateEnergy: 47, breachHp: 3, wallLevel: 6, gameSpeed: 3, activeChips: ['reload'] });
    const before = exportGame(getState());
    getState().startDpsTrial();
    assert.isTrue(getState().castHeroBuff('yanxiong'));
    for (let hit = 0; hit < 15; hit++) getState().addTrialDamage(100_000, 'sniper', true);
    assert.isTrue(getState().castUltimate());
    getState().tickDpsTrial(10 * getState().gameSpeed);
    assert.equal(getState().getCombatTime(), 30_000);
    assert.equal(getState().trialTimeLeft, 30);
    assert.equal(getState().breachHp, 3);
    getState().save();
    assert.equal(loadGame().ultimateEnergy, 47);
    getState().exitDpsTrial();
    assert.isFalse(getState().trialActive);
    assert.isNull(getState().trialResult);
    assert.equal(getState().dailyMutator, mutator);
    assert.equal(exportGame(getState()), before);
  });

  test('legacy saves default cleanly and records and claimed rewards survive Prestige and export', () => {
    const legacy = JSON.parse(exportGame({ ...newGame(), gems: 83 }));
    delete legacy.bestTrialDamage;
    delete legacy.claimedTrialMilestones;
    const json = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY, json);
    for (const migrated of [loadGame(), importGame(json)]) {
      assert.ok(migrated);
      assert.deepEqual([migrated.gems, migrated.bestTrialDamage, migrated.claimedTrialMilestones], [83, 0, []]);
      assert.notInclude(formatBattleReport(migrated), '火力试炼');
    }
    setState({ stageIndex: 7, highestStageIndex: 7 });
    getState().startDpsTrial();
    getState().addTrialDamage(50_000, 'rifleman');
    getState().tickDpsTrial(60);
    getState().exitDpsTrial();
    assert.isTrue(getState().executePrestige());
    for (const progress of [getState(), loadGame(), importGame(exportGame(getState()))]) {
      assert.ok(progress);
      assert.equal(progress.bestTrialDamage, 50_000);
      assert.deepEqual(progress.claimedTrialMilestones, TRIAL_MILESTONES.slice(0, 2).map(tier => tier.id));
      assert.include(formatBattleReport(progress), '50000');
    }
  });
});

describe('five-hero ultimate', () => {
  test('only kills and successful skill or buff casts charge the capped gauge', () => {
    assert.equal(clampUltimateEnergy(-10), 0);
    assert.equal(chargeUltimateEnergy(99, 'boss'), ULTIMATE_MAX_ENERGY);
    getState().addGoldAndKill(100, false);
    assert.equal(getState().ultimateEnergy, 0);
    getState().addGoldAndKill(10);
    assert.equal(getState().ultimateEnergy, 2);
    getState().addGoldAndKill(10, true, false, undefined, true);
    assert.equal(getState().ultimateEnergy, 10);
    getState().addGoldAndKill(50, true, true);
    assert.equal(getState().ultimateEnergy, 35);
    assert.isTrue(getState().castSkill('missile'));
    assert.isFalse(getState().castSkill('missile'));
    assert.equal(getState().ultimateEnergy, 45);
    assert.isTrue(getState().castHeroBuff('laosi'));
    assert.isFalse(getState().castHeroBuff('laosi'));
    assert.equal(getState().ultimateEnergy, 55);
    setState({ ultimateEnergy: 99 });
    getState().addGoldAndKill(1);
    assert.equal(getState().ultimateEnergy, 100);
  });

  test('damage has a floor and scales with both DPS and unlocked heroes', () => {
    assert.equal(computeUltimateDamage(0, 1), 220);
    assert.equal(computeUltimateDamage(101, 1), 949);
    assert.equal(computeUltimateDamage(101, 5), 1515);
    assert.equal(computeUltimateDamage(202, 5), 3030);
  });

  test('one cast consumes a full gauge before damage and repairs up to two HP', () => {
    const onUltimate = vi.fn(() => assert.equal(getState().ultimateEnergy, 0));
    getState().registerEngine({ onUltimate });
    setState({ ultimateEnergy: 99, breachHp: 10 });
    assert.isFalse(getState().castUltimate());
    setState({ ultimateEnergy: 100, titleSplashOpen: true });
    assert.isFalse(getState().castUltimate());
    setState({ titleSplashOpen: false });
    assert.isTrue(getState().castUltimate());
    assert.isFalse(getState().castUltimate());
    assert.equal(onUltimate.mock.calls.length, 1);
    assert.equal(getState().breachHp, 12);
    assert.equal(getState().ultimateCasts, 1);
    setState({ ultimateEnergy: 100, breachHp: getState().breachMaxHp - 1 });
    assert.isTrue(getState().castUltimate());
    assert.equal(getState().breachHp, getState().breachMaxHp);
    assert.equal(loadGame().ultimateCasts, 2);
  });
});

describe('intelligent quartermaster', () => {
  test('prioritizes a damaged wall below 70%, then affordable recruits', () => {
    const state = { ...getState(), gold: 500, breachHp: 13, breachMaxHp: 20 };
    assert.isNull(pickNextAutoUpgrade(state));
    state.autoUpgradeEnabled = true;
    assert.deepEqual(pickNextAutoUpgrade(state), { kind: 'wall', cost: wallUpgradeCost(state.wallLevel) });
    const recruit = { kind: 'unit', id: 'shotgunner', cost: 120 } as const;
    assert.deepEqual(pickNextAutoUpgrade({ ...state, breachHp: 14 }), recruit);
    assert.deepEqual(pickNextAutoUpgrade({ ...state, wallLevel: MAX_WALL_LEVEL }), recruit);
    assert.deepEqual(pickNextAutoUpgrade({ ...state, gold: 120 }), recruit);
  });

  test('compares single-level prices with facility unlocks, never facility upgrades', () => {
    const units = Object.fromEntries(UNIT_DEFS.map(({ id }) => [id, unitAtLevel(id, 24)]));
    const state = { ...getState(), units, autoUpgradeEnabled: true, gold: 1000 };
    assert.deepEqual(pickNextAutoUpgrade(state), { kind: 'facility', id: 'teslaGrid', cost: 260 });
    state.facilityLevels = { ...state.facilityLevels, teslaGrid: 1 };
    assert.deepEqual(pickNextAutoUpgrade(state), { kind: 'facility', id: 'sentryTurret', cost: 420 });
    units.shotgunner = unitAtLevel('shotgunner', 1);
    assert.deepEqual(pickNextAutoUpgrade(state), { kind: 'unit', id: 'shotgunner', cost: 80 });
    assert.isNull(pickNextAutoUpgrade({ ...state, gold: 79 }));
  });

  test('paused checks spend nothing; MAX still buys only one level without a toast', () => {
    const units = Object.fromEntries(UNIT_DEFS.map(({ id }) => [id, unitAtLevel(id, 1)]));
    setState({ units, buyMode: 'max', gold: 1000, autoUpgradeEnabled: true, gameOver: true });
    assert.isFalse(getState().runAutoUpgrade());
    setState({ gameOver: false, activeStoryId: 'ch1' });
    assert.isFalse(getState().runAutoUpgrade());
    setState({ activeStoryId: null, titleSplashOpen: true });
    assert.isFalse(getState().runAutoUpgrade());
    setState({ titleSplashOpen: false });
    assert.isTrue(getState().runAutoUpgrade());
    assert.equal(getState().gold, 975);
    assert.equal(getState().units.rifleman.level, 2);
    assert.equal(getState().buyMode, 'max');
    assert.isNull(getState().toast);
  });

  test('old saves default to zero and opt-out; new settings, charge and damage round-trip', () => {
    const saved = JSON.parse(exportGame(newGame()));
    delete saved.ultimateEnergy;
    delete saved.ultimateCasts;
    delete saved.autoUpgradeEnabled;
    const legacy = JSON.stringify(saved);
    localStorage.setItem(SAVE_KEY, legacy);
    for (const progress of [importGame(legacy), loadGame()]) {
      assert.equal(progress?.ultimateEnergy, 0);
      assert.equal(progress?.ultimateCasts, 0);
      assert.isFalse(progress?.autoUpgradeEnabled);
    }
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...saved, ultimateEnergy: 150 }));
    assert.equal(loadGame().ultimateEnergy, 100);
    setState({ ultimateEnergy: 42, ultimateCasts: 7, runDamageLog: { ultimate: 500 } });
    getState().setSettings({ autoUpgradeEnabled: true });
    for (const progress of [importGame(exportGame(getState())), loadGame()]) {
      assert.equal(progress?.ultimateEnergy, 42);
      assert.equal(progress?.ultimateCasts, 7);
      assert.isTrue(progress?.autoUpgradeEnabled);
      assert.equal(progress?.runDamageLog.ultimate, 500);
    }
  });
});

describe('battlefield comics', () => {
  test('first deployment waits for the splash, blocks combat and archives the intro once', () => {
    setState({ titleSplashOpen: true });
    assert.isFalse(getState().openStory());
    assert.deepEqual(getState().seenStoryIds, []);
    getState().startDefense();
    assert.isTrue(getState().openStory());
    assert.equal(getState().activeStoryId, 'ch1');
    assert.isFalse(getState().castSkill('missile'));
    assert.isFalse(getState().castHeroBuff('laosi'));
    assert.deepEqual(loadGame().seenStoryIds, ['ch1']);
    getState().closeStory();
    assert.isFalse(getState().openStory());
    assert.isTrue(getState().openStory('ch1'));
    assert.isTrue(getState().storyReplay);
    assert.deepEqual(getState().seenStoryIds, ['ch1']);
    getState().closeStory();
    assert.isFalse(getState().openStory('ch2'));
    assert.isFalse(getState().claimStoryReward('ch2'));
    const { gems } = getState();
    assert.isTrue(getState().claimStoryReward('ch1'));
    assert.isFalse(getState().claimStoryReward('ch1'));
    assert.equal(getState().gems, gems + 5);
    assert.deepEqual(loadGame().claimedStoryRewards, ['ch1']);
    assert.deepEqual(importGame(exportGame(getState()))?.claimedStoryRewards, ['ch1']);
  });

  test('chapter entrances and the 4-4 clear trigger only their own unseen panel', () => {
    setState({ skipTitleSplash: true, autoPickChips: true });
    for (const comic of STORY_COMICS) {
      if (comic.stage !== 0) {
        const previous = comic.stage === null ? lastStage : comic.stage - 1;
        setState({ stageIndex: previous, highestStageIndex: previous });
        assert.isFalse(storyUnlocked(getState(), comic));
        assert.isUndefined(nextStory(getState()));
        getState().advanceStage();
      }
      assert.equal(nextStory(getState()), comic);
      assert.isTrue(getState().openStory());
      assert.equal(getState().activeStoryId, comic.id);
      getState().closeStory();
      assert.isUndefined(nextStory(getState()));
    }
    getState().enterEndless();
    assert.isUndefined(nextStory({ ...getState(), seenStoryIds: [] }));
    getState().teleport(4);
    assert.isFalse(getState().openStory());
  });

  test.each([4, 9, 15, 16])('legacy progress at milestone %i unlocks the archive without popups or free claims', milestone => {
    const highestStageIndex = Math.min(milestone, lastStage);
    const legacy = JSON.parse(exportGame({ ...newGame(), stageIndex: 0, highestStageIndex, endlessUnlocked: milestone === 16 }));
    delete legacy.seenStoryIds;
    delete legacy.claimedStoryRewards;
    const json = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY, json);
    const restored = importGame(json);
    assert.ok(restored);
    const ids = STORY_COMICS.slice(0, Math.floor(milestone / 4) + 1).map(comic => comic.id);
    assert.deepEqual(loadGame().seenStoryIds, ids);
    assert.deepEqual(restored.seenStoryIds, ids);
    assert.deepEqual(restored.claimedStoryRewards, []);
    assert.isUndefined(nextStory(restored));
    getState().restoreProgress(restored);
    for (const id of ids) assert.isTrue(getState().claimStoryReward(id));
    assert.equal(getState().gems, restored.gems + ids.length * 5);
  });

  test('invalid, locked and duplicate archive ids are sanitized locally and rejected on import', () => {
    const json = JSON.stringify({ ...newGame(), savedAt: Date.now(), seenStoryIds: ['ch1', 'ch1', 'ch2'], claimedStoryRewards: ['ending', 'bad'] });
    localStorage.setItem(SAVE_KEY, json);
    assert.deepEqual(loadGame().seenStoryIds, ['ch1']);
    assert.deepEqual(loadGame().claimedStoryRewards, []);
    assert.isNull(importGame(json));
  });
});

describe('daily abyss mutators', () => {
  test('five-day rotation is deterministic through month, leap day and year boundaries', () => {
    for (const start of [new Date(2024, 1, 27), new Date(2026, 11, 29)]) {
      const dates = Array.from({ length: 10 }, (_, offset) => localDateKey(new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset)));
      const cycle = dates.map(date => getDailyMutator(date).id);
      assert.sameMembers(cycle.slice(0, 5), ['blood-moon', 'overclock-grid', 'cryo-storm', 'gold-rush', 'forge-fury']);
      assert.deepEqual(cycle.slice(5), cycle.slice(0, 5));
      assert.deepEqual(dates.map(date => getDailyMutator(date).id), cycle);
    }
  });

  test('bounded modifiers affect team stats and endless waves but not campaign spawns', () => {
    const { talentLevels } = newGame();
    for (const mutator of DAILY_MUTATORS) {
      for (const [key, value] of Object.entries(mutator.modifiers)) {
        if (key.endsWith('Multiplier')) assert.isTrue(value >= 0.75 && value <= 1.4, key);
        else assert.isTrue(value >= 0 && value <= (key === 'comboBonusMs' ? 1500 : 0.35), key);
      }
      assert.deepEqual(battleWave(6, 2, 0, mutator), battleWave(6, 2, 0));
      const stats = combatStats(talentLevels, [], [], Date.now(), undefined, [], undefined, undefined, mutator);
      const wave = battleWave(lastStage, 0, 1, mutator);
      assert.equal(wave.count, mutator.id === 'cryo-storm' ? 104 : 90);
      assert.equal(wave.hpScale, endlessWaveConfig(1).hpScale * (mutator.id === 'gold-rush' ? 1.12 : 1));
      assert.equal(stats.critChance, mutator.id === 'cryo-storm' ? 0.08 : 0);
      assert.equal(stats.critDamage, mutator.id === 'blood-moon' ? 2.35 : 2);
      assert.equal(stats.damage, mutator.id === 'forge-fury' ? 1.22 : 1);
    }
  });

  test('enter, midnight rollover, restore and campaign return keep the right combat bonuses', () => {
    setState({ highestStageIndex: lastStage, endlessUnlocked: true });
    getState().enterEndless();
    for (let day = 1; day <= 5; day++) {
      vi.setSystemTime(new Date(2026, 0, day, 12));
      getState().refreshBounties();
      const today = getDailyMutator(localDateKey());
      assert.equal(getState().dailyMutator, today);
      assert.equal(getState().addGoldAndKill(100), today.id === 'gold-rush' ? 135 : today.id === 'blood-moon' ? 125 : 100);
      assert.equal(getState().comboExpiresAt - Date.now(), today.id === 'forge-fury' ? 6000 : 4500);
      assert.isTrue(getState().castSkill('missile'));
      assert.equal(getState().skillCooldowns.missile - Date.now(), today.id === 'overclock-grid' ? 9840 : 12000);
    }
    const restored = importGame(exportGame(getState()));
    assert.ok(restored);
    getState().teleport(0);
    assert.isNull(getState().dailyMutator);
    assert.equal(getState().addGoldAndKill(100), 100);
    getState().restoreProgress(restored);
    assert.equal(getState().dailyMutator, getDailyMutator(localDateKey()));
  });
});

describe('hero specializations', () => {
  const setLevel = (id: UnitId, level = SPEC_UNLOCK_LEVEL) => {
    setState({ units: { ...getState().units, [id]: unitAtLevel(id, level) } });
  };
  const attack = (id: UnitId) => {
    const def = UNIT_DEFS.find(unit => unit.id === id)!;
    const { talentLevels, units, heroSpecs } = getState();
    const stats = combatStats(talentLevels, [], [], Date.now(), undefined, [], units, undefined, null, [], 0, heroSpecs);
    return unitAttack(def, units[id], stats);
  };

  test('each hero offers two distinct choices that require an unlocked level 15 unit', () => {
    assert.equal(SPEC_UNLOCK_LEVEL, 15);
    assert.deepEqual(getState().heroSpecs, {});
    for (const def of UNIT_DEFS) {
      const choices = SPECIALIZATIONS[def.heroId];
      assert.lengthOf(choices, 2);
      const [first, second] = choices;
      assert.notEqual(first.id, second.id);
      for (const { id, icon, name, description } of choices) {
        for (const text of [id, icon, name, description]) assert.isNotEmpty(text.trim());
      }
      const { selectHeroSpec, units } = getState();
      setState({ units: { ...units, [def.id]: { ...unitAtLevel(def.id, 15), unlocked: false } } });
      assert.isFalse(selectHeroSpec(def.id, first.id));
      setLevel(def.id, 14);
      assert.isFalse(selectHeroSpec(def.id, first.id));
      assert.isUndefined(getState().heroSpecs[def.id]);
      setLevel(def.id);
      assert.isTrue(selectHeroSpec(def.id, first.id));
      assert.equal(getState().heroSpecs[def.id], first.id);
      assert.isFalse(selectHeroSpec(def.id, first.id));
      assert.isTrue(selectHeroSpec(def.id, second.id));
      assert.equal(getState().heroSpecs[def.id], second.id);
    }
  });

  test('switching from pierce to barrage replaces the rifle bonus and changes live DPS and kill energy', () => {
    setLevel('rifleman');
    const { selectHeroSpec, getTotalDps, gold, gems } = getState();
    const baseline = getTotalDps();
    assert.isTrue(selectHeroSpec('rifleman', 'pierce'));
    assert.isFalse(selectHeroSpec('rifleman', 'quake'));
    assert.include(attack('rifleman'), { pierce: 1, critChance: 0.08, rate: 1, killEnergy: 0 });
    const piercing = getTotalDps();
    assert.isAbove(piercing, baseline);
    assert.isTrue(selectHeroSpec('rifleman', 'barrage'));
    assert.include(attack('rifleman'), { pierce: 0, critChance: 0, rate: 1.22, killEnergy: 1 });
    assert.isAbove(getTotalDps(), baseline);
    assert.isBelow(getTotalDps(), piercing);
    assert.include(getState(), { gold, gems });
    const barrage = attack('rifleman');
    getState().addGoldAndKill(10, true, false, undefined, false, barrage);
    assert.equal(getState().ultimateEnergy, chargeUltimateEnergy(0, 'normal') + 1);
    setState({ ultimateEnergy: ULTIMATE_MAX_ENERGY - 1 });
    getState().addGoldAndKill(10, true, false, undefined, false, barrage);
    assert.equal(getState().ultimateEnergy, ULTIMATE_MAX_ENERGY);
  });

  test('shotgun and frost branches replace their own impact, burn and control effects', () => {
    setLevel('shotgunner');
    setLevel('frostmage');
    const { selectHeroSpec } = getState();
    const shotgun = attack('shotgunner');
    const frost = attack('frostmage');
    assert.isTrue(selectHeroSpec('shotgunner', 'quake'));
    assert.closeTo(attack('shotgunner').knockback, shotgun.knockback * 1.3, 1e-9);
    assert.isAbove(attack('shotgunner').splash, shotgun.splash);
    assert.isTrue(selectHeroSpec('shotgunner', 'dragonbreath'));
    const dragon = attack('shotgunner');
    assert.include(dragon, { knockback: shotgun.knockback, bossDamage: 1.2, eliteDamage: 1.2 });
    assert.isAbove(dragon.burnMultiplier, 1);
    assert.isTrue(selectHeroSpec('frostmage', 'absolute-zero'));
    assert.include(attack('frostmage'), { freezeChance: 0.12, slowBonus: 0.15 });
    assert.isTrue(selectHeroSpec('frostmage', 'aurora-shatter'));
    assert.include(attack('frostmage'), { slowCritBonus: 0.45, splash: frost.splash * 1.25 });
    assert.deepEqual(attack('shotgunner'), dragon);
  });

  test('bounty hunter replaces executioner and stacks with overclock for skills and hero buffs', () => {
    setLevel('rocket');
    setState({ dailyMutator: DAILY_MUTATORS.find(mutator => mutator.id === 'overclock-grid')! });
    assert.isTrue(getState().selectHeroSpec('rocket', 'executioner'));
    assert.include(attack('rocket'), { executeThreshold: 0.06, bossDamage: 1.28 });
    assert.isTrue(getState().selectHeroSpec('rocket', 'bounty-hunter'));
    assert.include(attack('rocket'), { executeThreshold: 0, bossDamage: 1, critKillGold: 0.25 });
    const { units, dailyMutator, heroSpecs, relicLevels, activeChips } = getState();
    const skill = ACTIVE_SKILLS[0];
    const buff = HERO_BUFF_SKILLS[0];
    const skillSeconds = skill.cooldownSec * 0.82 * 0.9;
    const buffSeconds = buff.cooldownSec * 0.82 * 0.9;
    assert.closeTo(skillCooldown(skill, 1, relicLevels, activeChips, units, dailyMutator, heroSpecs), skillSeconds, 1e-9);
    assert.closeTo(heroBuffCooldown(buff, units, dailyMutator, heroSpecs), buffSeconds, 1e-9);
    assert.isTrue(getState().castSkill(skill.id));
    assert.isTrue(getState().castHeroBuff(buff.id));
    assert.equal(getState().skillCooldowns[skill.id] - Date.now(), Math.round(skillSeconds * 1000));
    assert.equal(getState().heroCooldowns[buff.id] - Date.now(), Math.round(buffSeconds * 1000));
  });

  test('inferno improves sniper attacks while flame aegis buffs allies', () => {
    setLevel('sniper');
    const sniper = attack('sniper');
    const rifle = attack('rifleman');
    assert.isTrue(getState().selectHeroSpec('sniper', 'inferno'));
    assert.include(attack('sniper'), { burnMultiplier: 1.4, splash: sniper.splash * 1.2 });
    assert.equal(attack('rifleman').damage, rifle.damage);
    assert.isTrue(getState().selectHeroSpec('sniper', 'flame-aegis'));
    assert.equal(attack('rifleman').damage, Math.round(rifle.damage * 1.1));
    assert.include(attack('sniper'), { burnMultiplier: 0, splash: sniper.splash });
  });

  test('only bounty hunter critical kills receive the gold bonus', () => {
    setLevel('rocket');
    const { selectHeroSpec, addGoldAndKill } = getState();
    selectHeroSpec('rocket', 'bounty-hunter');
    const bounty = attack('rocket');
    assert.equal(addGoldAndKill(100, false, false, undefined, false, bounty, true), 100);
    assert.equal(addGoldAndKill(100, true, false, undefined, false, bounty, false), 100);
    assert.equal(addGoldAndKill(100, true, false, undefined, false, attack('rifleman'), true), 100);
    assert.equal(addGoldAndKill(100, true, false, undefined, false, bounty, true), 125);
  });

  test('aegis counts only active team kills and heals once every 40 without exceeding wall HP', () => {
    setLevel('sniper');
    const { selectHeroSpec, addGoldAndKill, breachMaxHp } = getState();
    setState({ breachHp: breachMaxHp - 1 });
    selectHeroSpec('sniper', 'flame-aegis');
    for (let kill = 0; kill < 39; kill++) addGoldAndKill(1);
    addGoldAndKill(1, false);
    selectHeroSpec('sniper', 'inferno');
    addGoldAndKill(1);
    assert.equal(loadGame().aegisKills, 39);
    assert.equal(getState().breachHp, breachMaxHp - 1);
    selectHeroSpec('sniper', 'flame-aegis');
    addGoldAndKill(1);
    assert.include(getState(), { aegisKills: 0, breachHp: breachMaxHp });
    for (let kill = 0; kill < 40; kill++) addGoldAndKill(1);
    assert.include(getState(), { aegisKills: 0, breachHp: breachMaxHp });
  });

  test('unit preferences survive local load, export, import and restore independently', () => {
    const expected = Object.fromEntries(UNIT_DEFS.map((def, index) => {
      setLevel(def.id);
      const spec = SPECIALIZATIONS[def.heroId][index % 2];
      assert.isTrue(getState().selectHeroSpec(def.id, spec.id));
      return [def.id, spec.id];
    }));
    getState().save();
    assert.deepEqual(loadGame().heroSpecs, expected);
    const imported = importGame(exportGame(getState()));
    assert.ok(imported);
    assert.deepEqual(imported.heroSpecs, expected);
    setState(newGame());
    getState().restoreProgress(imported);
    assert.deepEqual(getState().heroSpecs, expected);
  });

  test('legacy saves keep unit levels without picking a specialization automatically', () => {
    setLevel('rifleman', 20);
    const legacy = JSON.parse(exportGame(getState()));
    delete legacy.heroSpecs;
    delete legacy.aegisKills;
    const json = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY, json);
    for (const result of [loadGame(), importGame(json)]) {
      assert.ok(result);
      assert.equal(result.units.rifleman.level, 20);
      assert.deepEqual(result.heroSpecs, {});
      assert.equal(result.aegisKills, 0);
    }
  });

  test('import rejects mismatched choices while local load salvages valid unit preferences', () => {
    const saved = JSON.parse(exportGame(getState()));
    saved.heroSpecs = { rifleman: 'quake', shotgunner: 'dragonbreath', laosi: 'pierce' };
    const json = JSON.stringify(saved);
    assert.isNull(importGame(json));
    localStorage.setItem(SAVE_KEY, json);
    assert.deepEqual(loadGame().heroSpecs, { shotgunner: 'dragonbreath' });
  });

  test('prestige keeps the preference but suspends its DPS bonus until level 15 again', () => {
    setLevel('rifleman');
    assert.isTrue(getState().selectHeroSpec('rifleman', 'pierce'));
    setState({ stageIndex: 7, highestStageIndex: lastStage });
    assert.isTrue(getState().executePrestige());
    assert.equal(getState().units.rifleman.level, 1);
    assert.isFalse(getState().selectHeroSpec('rifleman', 'barrage'));
    assert.equal(getState().heroSpecs.rifleman, 'pierce');
    assert.equal(importGame(exportGame(getState()))?.heroSpecs.rifleman, 'pierce');
    setLevel('rifleman', 14);
    assert.equal(attack('rifleman').pierce, 0);
    setState({ gold: unitUpgradeCost(UNIT_DEFS[0], 14), buyMode: 1 });
    assert.isTrue(getState().upgradeUnit('rifleman'));
    assert.equal(attack('rifleman').pierce, 1);
    const reactivated = getState().getTotalDps();
    setState({ heroSpecs: {} });
    assert.isAbove(reactivated, getState().getTotalDps());
  });
});

describe('weapon auto-salvage', () => {
  const point = { x: 120, y: 300 };
  const equipped = { ...rollWeapon({ heroId: 'laosi', rng: () => 0 }), id: 'equipped', locked: true };
  const spare = { ...equipped, id: 'spare', locked: false };

  test.each([
    ['off', []], ['common', ['common']], ['rare', ['common', 'rare']],
  ] as const)('%s applies inclusively only when the receiving hero has a weapon equipped', (filter, salvaged) => {
    for (const rarity of ['common', 'rare', 'epic', 'legendary'] as const) {
      const weapon = rollWeapon({ minRarity: rarity, rng: () => 0 });
      assert.isFalse(shouldAutoSalvageWeapon(weapon, filter, false), rarity);
      assert.equal(shouldAutoSalvageWeapon(weapon, filter, true), salvaged.some(value => value === rarity), rarity);
    }
  });

  const drops = [
    { source: 'boss', rarity: 'rare', gold: 100, gems: 0, shards: 1,
      grant: () => getState().addGoldAndKill(100, true, true, point) },
    { source: 'elite', rarity: 'rare', gold: 20, gems: 1, shards: 0,
      grant: () => getState().addGoldAndKill(20, true, false, point, true) },
    { source: 'golden raider', rarity: 'rare', gold: computeGoldenRaiderGold(0, 0), gems: 2, shards: 0,
      grant: () => getState().addGoldAndKill('golden-raider', true, false, point) },
    { source: 'campaign clear', rarity: 'common', gold: 260, gems: 10, shards: 0,
      grant: () => getState().advanceStage(point) },
    { source: 'manual crate', rarity: 'common', gold: 120, gems: 0, shards: 0,
      grant: () => getState().openDrop(false, point) },
  ] as const;

  for (const filter of ['off', 'common', 'rare'] as const) {
    test.each(drops)(`$source with ${filter}: pays the base reward and either stores or salvages the drop once`,
      ({ rarity, gold, gems, shards, grant }) => {
        vi.spyOn(Math, 'random').mockReturnValue(0);
        const beam = vi.fn();
        setState({ equippedWeapons: { laosi: equipped }, weaponInventory: [spare], relicShards: 3 });
        getState().registerEngine({ onWeaponDrop: beam });
        getState().setAutoSalvageBelow(filter);
        const before = getState();
        const drop = rollWeapon({ minRarity: rarity, rng: () => 0 });
        const filtered = filter === 'rare' || (filter === 'common' && rarity === 'common');
        const payout = filtered ? salvageValue(drop) : { gold: 0, shards: 0 };
        grant();
        for (const state of [getState(), loadGame()]) {
          assert.equal(state.gold, before.gold + gold + payout.gold);
          assert.equal(state.gems, before.gems + gems);
          assert.equal(state.relicShards, before.relicShards + shards + payout.shards);
          assert.deepEqual(state.equippedWeapons, { laosi: equipped });
          assert.deepEqual(state.weaponInventory, filtered ? [spare] : [drop, spare]);
        }
        assert.deepEqual(beam.mock.calls, filtered ? [] : [[drop, point]]);
        if (filtered) {
          const message = getState().toast?.message;
          assert.include(message, '自动分解');
          assert.include(message, drop.name);
          assert.include(message, `+${payout.gold}`);
        }
      });
  }

  test('a spare for the same hero and a different equipped hero do not count as a filled slot', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const beam = vi.fn();
    const other = rollWeapon({ heroId: 'yanxiong', rng: () => 0.5 });
    setState({ equippedWeapons: { yanxiong: other }, weaponInventory: [spare] });
    const actions = getState();
    actions.registerEngine({ onWeaponDrop: beam });
    actions.setAutoSalvageBelow('rare');
    actions.addGoldAndKill(10, true, true, point);
    const [first] = getState().weaponInventory;
    assert.deepEqual([first.heroId, first.rarity], ['laosi', 'rare']);
    assert.deepEqual(beam.mock.calls, [[first, point]]);
    assert.isTrue(actions.equipWeapon(first.id));
    actions.addGoldAndKill(10, true, true, point);
    assert.lengthOf(beam.mock.calls, 1);
    assert.equal(getState().gold, actions.gold + 20 + salvageValue(first).gold);
    assert.deepEqual(loadGame().weaponInventory, [spare]);
    assert.deepEqual(loadGame().equippedWeapons, { laosi: first, yanxiong: other });
  });

  test.each([[0.9, 'epic'], [0.99, 'legendary']] as const)('boss roll %s keeps and beams %s under rare', (roll, rarity) => {
    vi.spyOn(Math, 'random').mockReturnValue(0).mockReturnValueOnce(roll);
    const beam = vi.fn();
    setState({ equippedWeapons: { laosi: equipped } });
    getState().registerEngine({ onWeaponDrop: beam });
    getState().setAutoSalvageBelow('rare');
    const { gold, addGoldAndKill } = getState();
    addGoldAndKill(100, true, true, point);
    const [drop] = getState().weaponInventory;
    assert.deepEqual([drop.heroId, drop.rarity], ['laosi', rarity]);
    assert.deepEqual(beam.mock.calls, [[drop, point]]);
    assert.equal(getState().gold, gold + 100);
    assert.equal(getState().relicShards, 1);
  });

  test('filtering precedes overflow so an incoming rare cannot displace a weaker common', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const full = Array.from({ length: WEAPON_CAPACITY }, (_, index) => ({ ...spare, id: `stored-${index}` }));
    setState({ equippedWeapons: { laosi: equipped }, weaponInventory: full });
    getState().setAutoSalvageBelow('rare');
    const { gold, addGoldAndKill } = getState();
    addGoldAndKill(100, true, true);
    assert.deepEqual(loadGame().weaponInventory, full);
    assert.equal(loadGame().gold, gold + 100 + salvageValue(rollWeapon({ minRarity: 'rare', rng: () => 0 })).gold);
  });

  test('forge, market crate and single and bulk pass claims bypass the combat drop filter', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    setState({ equippedWeapons: { laosi: equipped }, passXp: 1000 });
    const actions = getState();
    actions.setAutoSalvageBelow('rare');
    assert.isTrue(actions.forgeWeapon());
    assert.isTrue(actions.buyMarketOffer('crate'));
    assert.equal(getState().gems, actions.gems - FORGE_COST - getDailyMarketOffers(localDateKey())[2].cost);
    assert.isTrue(actions.claimPassTier(5));
    assert.equal(getState().gold, actions.gold);
    assert.deepEqual(getState().weaponInventory.map(item => item.rarity), ['rare', 'epic', 'rare']);
    assert.isTrue(actions.claimAllPassTiers());
    assert.deepEqual(loadGame().weaponInventory.map(item => item.rarity), ['epic', 'rare', 'epic', 'rare']);
    assert.isFalse(actions.claimAllPassTiers());
  });

  test('legacy saves default to off; invalid filters recover locally but fail strict import', () => {
    const original = { ...newGame(), gems: 73, equippedWeapons: { laosi: equipped }, weaponInventory: [spare] };
    assert.equal(original.autoSalvageBelow, 'off');
    const legacy = JSON.parse(exportGame(original));
    delete legacy.autoSalvageBelow;
    localStorage.setItem(SAVE_KEY, JSON.stringify(legacy));
    assert.deepEqual(loadGame(), { ...original, savedAt: legacy.savedAt });
    assert.deepEqual(importGame(JSON.stringify(legacy)), original);
    for (const autoSalvageBelow of ['epic', 'legendary', '', null, true, 1, ['rare']]) {
      const invalid = JSON.stringify({ ...legacy, autoSalvageBelow });
      localStorage.setItem(SAVE_KEY, invalid);
      assert.deepEqual(loadGame(), { ...original, savedAt: legacy.savedAt });
      assert.isNull(importGame(invalid));
    }
  });

  test('filter changes save immediately without touching owned gear and survive prestige and transfer', () => {
    setState({ stageIndex: 8, highestStageIndex: 8, equippedWeapons: { laosi: equipped }, weaponInventory: [spare] });
    const actions = getState();
    for (const filter of ['common', 'off', 'rare'] as const) {
      actions.setAutoSalvageBelow(filter);
      assert.equal(getState().autoSalvageBelow, filter);
      assert.equal(loadGame().autoSalvageBelow, filter);
      assert.equal(importGame(exportGame(getState()))?.autoSalvageBelow, filter);
      assert.equal(getState().gold, actions.gold);
      assert.deepEqual(getState().weaponInventory, [spare]);
    }
    assert.isTrue(actions.executePrestige());
    assert.equal(loadGame().autoSalvageBelow, 'rare');
    const restored = roundTripProgress();
    assert.equal(restored.autoSalvageBelow, 'rare');
    assert.deepEqual(restored.equippedWeapons, { laosi: equipped });
    assert.deepEqual(restored.weaponInventory, [spare]);
  });
});

describe('exclusive weapons', () => {
  const item = (id: string, minRarity: WeaponRarity, heroId: Weapon['heroId'] = 'laosi') =>
    ({ ...rollWeapon({ minRarity, heroId, rng: () => 0 }), id });

  test('Z32 ascension scales and caps existing affixes, adding only a distinct legendary third roll', () => {
    const rare: Weapon = { ...item('rifle', 'rare', 'wangmengxin'), locked: true, enhanceLevel: 4, rollProgress: 1,
      affixes: [{ type: 'atkPct', value: 20 }, { type: 'goldPct', value: 23 }] };
    const before = structuredClone(rare);
    const epic = ascendWeaponRarity(rare, () => 0);
    assert.ok(epic);
    assert.isTrue(isWeapon(epic));
    assert.deepEqual(rare, before);
    assert.deepEqual(epic, { ...before, rarity: 'epic', name: item('rifle', 'epic', rare.heroId).name,
      affixes: [{ type: 'atkPct', value: 29 }, { type: 'goldPct', value: 33 }] });
    const legendary = ascendWeaponRarity(epic, () => 0.999);
    assert.ok(legendary);
    assert.deepEqual(legendary, { ...before, rarity: 'legendary', name: item('rifle', 'legendary', rare.heroId).name,
      affixes: [{ type: 'atkPct', value: 37 }, { type: 'goldPct', value: 41 }, { type: 'bossDmgPct', value: 87 }] });
    assert.isTrue(isWeapon(legendary));
    assert.isAbove(weaponPowerScore(legendary), weaponPowerScore(epic));
  });

  test('Z32 saves exact ascension payments in both slots and activates equipped resonance', () => {
    const rifle = { ...item('rifle', 'rare'), locked: true, enhanceLevel: 3 };
    const spare = item('spare', 'epic');
    const other = item('other', 'common');
    setState({ equippedWeapons: { laosi: rifle }, weaponInventory: [other, spare], gold: 2100, relicShards: 6,
      relicLevels: { ...getState().relicLevels, abacus: 1 } });
    vi.spyOn(Math, 'random').mockReturnValue(0);
    assert.isEmpty(computeBuildBreakdown(getState()).resonances);
    assert.isTrue(getState().ascendWeapon(rifle.id));
    assert.equal(getState().toast?.message, '🌟 武器突破升品！晋升为【穿甲魔导枪】');
    const equipped = loadGame();
    assert.deepEqual([equipped.gold, equipped.relicShards], [1500, 4]);
    assert.deepEqual(equipped.equippedWeapons.laosi, ascendWeaponRarity(rifle, () => 0));
    assert.deepEqual(equipped.weaponInventory, [other, spare]);
    assert.deepEqual(getActiveResonances(equipped.equippedWeapons, equipped.relicLevels), [RESONANCE_DEFS[0]]);
    assert.isTrue(getState().ascendWeapon(spare.id));
    const saved = loadGame();
    assert.deepEqual([saved.gold, saved.relicShards], [0, 0]);
    assert.deepEqual(saved.equippedWeapons, equipped.equippedWeapons);
    assert.deepEqual(saved.weaponInventory, [other, ascendWeaponRarity(spare, () => 0)]);
  });

  test('Z32 rejects unsupported tiers, missing IDs and either short balance without spending', () => {
    const rare = item('rare', 'rare');
    const { gold, shards } = WEAPON_ASCEND_COST.rare;
    setState({ weaponInventory: [rare, item('common', 'common'), item('legendary', 'legendary')], gold, relicShards: shards });
    const before = getState();
    for (const rarity of ['common', 'legendary'] as const) {
      assert.isNull(WEAPON_ASCEND_COST[rarity]);
      assert.isNull(ascendWeaponRarity(item(rarity, rarity)));
      assert.isFalse(before.ascendWeapon(rarity));
    }
    assert.isFalse(before.ascendWeapon('missing'));
    assert.strictEqual(getState(), before);
    for (const balances of [{ gold: gold - 1, relicShards: shards }, { gold, relicShards: shards - 1 }]) {
      setState(balances);
      const short = getState();
      assert.isFalse(short.ascendWeapon(rare.id));
      assert.strictEqual(getState(), short);
    }
  });

  test.each(['offline', 'trial'])('Z32 blocks ascension and quick talent upgrades during %s', mode => {
    setState({ weaponInventory: [item('rare', 'rare')], gold: 1500, relicShards: 4, gems: 10 });
    if (mode === 'trial') assert.isTrue(getState().startDpsTrial());
    else setState({ offline: { seconds: 120, gold: 10, gems: 0, estimatedKills: 1 } });
    const before = getState();
    assert.isFalse(before.ascendWeapon('rare'));
    assert.isFalse(before.upgradeCheapestTalent());
    assert.strictEqual(getState(), before);
  });

  test('power delta compares enhanced scores, including ties and empty slots', () => {
    const base = item('base', 'rare');
    const better = { ...base, id: 'better', enhanceLevel: 5 };
    const delta = weaponPowerScore(better) - weaponPowerScore(base);
    assert.isAbove(delta, 0);
    assert.deepEqual(weaponPowerDelta(better, base), { delta, isUpgrade: true, isNewSlot: false });
    assert.deepEqual(weaponPowerDelta(base, better), { delta: -delta, isUpgrade: false, isNewSlot: false });
    assert.deepEqual(weaponPowerDelta(base, base), { delta: 0, isUpgrade: false, isNewSlot: false });
    assert.deepEqual(weaponPowerDelta(base, undefined), { delta: weaponPowerScore(base), isUpgrade: true, isNewSlot: true });
  });

  test('legacy weapons toggle protection in either slot and persist through swaps and imports', () => {
    const legacy = item('legacy', 'legendary');
    const spare = item('spare', 'rare');
    delete legacy.locked;
    const restored = importGame(exportGame({ ...newGame(), weaponInventory: [legacy, spare] }));
    assert.ok(restored);
    setState(restored);
    const { toggleWeaponLock, equipWeapon, salvageWeapon } = getState();
    assert.isFalse(toggleWeaponLock('unknown'));
    assert.isTrue(toggleWeaponLock(legacy.id));
    assert.isTrue(loadGame().weaponInventory[0].locked);
    assert.isTrue(equipWeapon(legacy.id));
    assert.isTrue(loadGame().equippedWeapons.laosi?.locked);
    assert.isTrue(toggleWeaponLock(legacy.id));
    assert.isFalse(loadGame().equippedWeapons.laosi?.locked);
    assert.isFalse(salvageWeapon(legacy.id));
    assert.isTrue(toggleWeaponLock(legacy.id));
    assert.isTrue(equipWeapon(spare.id));
    assert.isTrue(importGame(exportGame(getState()))?.weaponInventory[0].locked);
    const { gold, relicShards } = getState();
    assert.isFalse(salvageWeapon(legacy.id));
    assert.equal(getState().toast?.message, '🔒 该武器已锁定，请先解锁后再分解');
    assert.deepEqual([getState().gold, getState().relicShards], [gold, relicShards]);
    assert.isTrue(toggleWeaponLock(legacy.id));
    assert.isTrue(salvageWeapon(legacy.id));
    assert.isEmpty(loadGame().weaponInventory);
    const invalid = JSON.parse(exportGame(restored));
    invalid.weaponInventory[0].locked = 'false';
    assert.isNull(importGame(JSON.stringify(invalid)));
  });

  test('bulk salvage keeps all locks and pays only for unlocked weapons', () => {
    const keep = ['first', 'second'].map(id => ({ ...item(id, 'legendary'), locked: true }));
    const spare = item('spare', 'epic');
    setState({ weaponInventory: [keep[0], spare, keep[1]] });
    const { gold, relicShards, salvageUnusedWeapons } = getState();
    assert.isTrue(salvageUnusedWeapons());
    assert.deepEqual(loadGame().weaponInventory, keep);
    assert.equal(getState().gold, gold + salvageValue(spare).gold);
    assert.equal(getState().relicShards, relicShards + salvageValue(spare).shards);
    const before = getState();
    assert.isFalse(salvageUnusedWeapons());
    assert.strictEqual(getState(), before);
  });

  test('overflow salvages the weakest unlocked weapon, or incoming loot when every slot is locked', () => {
    const locked = { ...item('locked', 'common'), locked: true };
    const weakest = item('weakest', 'rare');
    const others = Array.from({ length: WEAPON_CAPACITY - 2 }, (_, index) => item(`strong-${index}`, 'epic'));
    setState({ weaponInventory: [locked, weakest, ...others], gems: FORGE_COST * 2 });
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.99);
    const { gold, relicShards, forgeWeapon } = getState();
    assert.isTrue(forgeWeapon());
    assert.lengthOf(getState().weaponInventory, WEAPON_CAPACITY);
    assert.deepEqual(getState().weaponInventory.slice(1), [locked, ...others]);
    assert.equal(getState().gold, gold + salvageValue(weakest).gold);
    assert.equal(getState().relicShards, relicShards);
    const full = getState().weaponInventory.map(weapon => ({ ...weapon, locked: true }));
    setState({ weaponInventory: full });
    random.mockReturnValue(0);
    const before = getState().gold;
    assert.isTrue(forgeWeapon());
    assert.deepEqual(loadGame().weaponInventory, full);
    assert.equal(getState().gold, before + salvageValue(item('incoming', 'rare')).gold);
  });

  test('enhances a legacy weapon through +10, paying and saving each step without compounding rolls', () => {
    const rifle: Weapon = { ...item('old', 'legendary'), affixes: [
      { type: 'atkPct', value: 20 }, { type: 'fireRatePct', value: 16 }, { type: 'goldPct', value: 7 },
    ] };
    delete rifle.enhanceLevel;
    const initial = { ...newGame(), gold: 100000, equippedWeapons: { laosi: rifle } };
    assert.deepEqual(importGame(exportGame(initial)), initial);
    setState(initial);
    const baseline = getState().getTotalDps();
    const sound = vi.spyOn(sfx, 'playSfx');
    assert.equal(MAX_WEAPON_ENHANCE, 10);
    assert.equal(weaponEnhanceCost(rifle), weaponEnhanceCost({ ...rifle, enhanceLevel: 0 }));
    assert.equal(getEnhancedAffixValue(rifle.affixes[0]), 20);
    assert.equal(formatAffix(rifle.affixes[2], 1), '全队金币 +7.7%');
    let spent = 0;
    for (let level = 1; level <= MAX_WEAPON_ENHANCE; level++) {
      const before = getState().equippedWeapons.laosi!;
      const cost = weaponEnhanceCost(before);
      spent += cost;
      assert.isTrue(getState().enhanceWeapon(rifle.id));
      const saved = loadGame();
      const upgraded = saved.equippedWeapons.laosi!;
      assert.deepEqual(upgraded, { ...rifle, enhanceLevel: level });
      assert.equal(saved.gold, initial.gold - spent);
      assert.isAbove(weaponEnhanceCost(upgraded), cost);
      assert.isAbove(weaponPowerScore(upgraded), weaponPowerScore(before));
      assert.equal(getEnhancedAffixValue(rifle.affixes[0], level), 20 + level * 2);
      assert.equal(getState().toast?.message, `🔨 武器强化成功！+${level}`);
    }
    const maxed = getState();
    assert.isFalse(maxed.enhanceWeapon(rifle.id));
    assert.strictEqual(getState(), maxed);
    assert.deepEqual(sound.mock.calls, Array.from({ length: 10 }, () => ['anvil']));
    assert.deepEqual(aggregateWeaponBonuses(maxed.equippedWeapons), { perHero: { laosi: { atkPct: 40, fireRatePct: 32 } }, goldPct: 14 });
    assert.isAbove(maxed.getTotalDps(), baseline);
    assert.isTrue(maxed.reforgeWeapon(rifle.id, 'gem'));
    const reforged = loadGame().equippedWeapons.laosi!;
    assert.equal(reforged.enhanceLevel, 10);
    assert.deepEqual(salvageValue(reforged), { gold: salvageValue(rifle).gold + Math.floor(spent / 2), shards: 1 });
  });

  test('rarity scales costs; insufficient gold, unknown ids and out-of-range saves are rejected', () => {
    const costs = (['common', 'rare', 'epic', 'legendary'] as const).map(rarity => weaponEnhanceCost(item('cost', rarity)));
    assert.equal(costs[0], 120);
    assert.isTrue(costs.every((cost, index) => !index || cost > costs[index - 1]));
    const gun = item('spare', 'common');
    setState({ gold: costs[0] - 1, weaponInventory: [gun] });
    const before = getState();
    assert.isFalse(before.enhanceWeapon(gun.id));
    assert.isFalse(before.enhanceWeapon('missing'));
    assert.strictEqual(getState(), before);
    setState({ gold: costs[0] });
    assert.isTrue(before.enhanceWeapon(gun.id));
    assert.equal(loadGame().weaponInventory[0].enhanceLevel, 1);
    assert.equal(getState().gold, 0);
    assert.isTrue(before.salvageWeapon(gun.id));
    assert.equal(getState().gold, salvageValue(gun).gold + 60);
    for (const enhanceLevel of [-1, 2.5, 11]) {
      assert.isNull(importGame(exportGame({ ...newGame(), weaponInventory: [{ ...gun, enhanceLevel }] })));
    }
  });

  test.each([
    ['common', 0, 1], ['rare', 0.7, 2], ['epic', 0.93, 2], ['legendary', 0.99, 3],
  ] as const)('%s has the right number of distinct affixes and respects rarity floors', (rarity, roll, count) => {
    for (const { heroId } of UNIT_DEFS) {
      const options = { heroId, rng: () => roll };
      const weapon = rollWeapon(options);
      assert.deepEqual(weapon, rollWeapon(options));
      assert.equal(weapon.rarity, rarity);
      assert.equal(weapon.affixes.length, count);
      assert.equal(new Set(weapon.affixes.map(affix => affix.type)).size, count);
      assert.equal(weapon.name, item('floor', rarity, heroId).name);
      assert.match(formatAffix(weapon.affixes[0]), /\+\d+%$/);
      assert.isAbove(weaponPowerScore(weapon), 0);
      assert.equal(salvageValue(weapon).shards, Number(rarity === 'epic' || rarity === 'legendary'));
    }
  });

  test('later stages and endless depth improve both tier odds and roll strength', () => {
    const rng = () => 0.82;
    const early = rollWeapon({ rng });
    const late = rollWeapon({ stageIndex: lastStage, rng });
    const endless = rollWeapon({ stageIndex: lastStage, endlessWave: 200, rng });
    assert.deepEqual([early.rarity, late.rarity, endless.rarity], ['rare', 'epic', 'legendary']);
    const score = (stageIndex: number, endlessWave = 0) => weaponPowerScore(rollWeapon({ stageIndex, endlessWave, rng, minRarity: 'legendary' }));
    assert.isAbove(score(lastStage), score(0));
    assert.isAbove(score(lastStage, 100), score(lastStage));
  });

  test.each(['rare', 'epic', 'legendary'] as const)('reforging %s retains identity, roll depth and a higher floor', rarity => {
    const original = rollWeapon({ heroId: 'laosi', minRarity: rarity, stageIndex: 24, rng: () => 0 });
    const before = structuredClone(original);
    const forged = reforgeWeaponAffixes(original, () => 0);
    assert.deepEqual(original, before);
    assert.deepEqual(forged, { ...original, affixes: forged.affixes });
    assert.isAbove(weaponPowerScore(forged), weaponPowerScore(original));
    const scale = { rare: 0.8, epic: 1.15, legendary: 1.45 }[rarity];
    assert.equal(forged.affixes[0].value, Math.round(20 * scale * 1.5 * 0.775));
    const rerolled = reforgeWeaponAffixes(forged, () => 0.999);
    assert.equal(rerolled.affixes.length, original.affixes.length);
    assert.equal(new Set(rerolled.affixes.map(affix => affix.type)).size, original.affixes.length);
    assert.deepEqual(rerolled.affixes[0], { type: 'goldPct', value: Math.round(14 * scale * 1.5) });
  });

  test.each(['shard', 'gem'] as const)('reforges equipped and backpack weapons in place, saving each %s payment', currency => {
    const equipped = item('equipped', 'epic');
    const spare = item('spare', 'legendary');
    const other = item('other', 'rare', 'laopeng');
    setState({ equippedWeapons: { laosi: equipped }, weaponInventory: [other, spare], gems: 16, relicShards: 2 });
    vi.spyOn(Math, 'random').mockReturnValue(0.8);
    const sound = vi.spyOn(sfx, 'playSfx');
    assert.equal(REFORGE_SHARD_COST, 1);
    assert.equal(REFORGE_GEM_COST, 8);
    for (const [index, weapon] of [equipped, spare].entries()) {
      assert.isTrue(getState().reforgeWeapon(weapon.id, currency));
      const saved = loadGame();
      const result = reforgeWeaponAffixes(weapon, () => 0.8);
      assert.deepEqual(saved.equippedWeapons.laosi, reforgeWeaponAffixes(equipped, () => 0.8));
      assert.deepEqual(saved.weaponInventory, [other, index ? result : spare]);
      assert.equal(saved.relicShards, currency === 'shard' ? 1 - index : 2);
      assert.equal(saved.gems, currency === 'gem' ? 8 - 8 * index : 16);
      assert.include(getState().toast?.message, weapon.name);
      assert.include(getState().toast?.message, `+${weaponPowerScore(result) - weaponPowerScore(weapon)}`);
    }
    assert.deepEqual(sound.mock.calls, [['anvil'], ['anvil']]);
  });

  test('invalid reforges do not change gear, spend another currency or play a sound', () => {
    const common = item('common', 'common');
    const rare = item('rare', 'rare');
    setState({ equippedWeapons: { laosi: common }, weaponInventory: [rare], gems: 8, relicShards: 0 });
    const sound = vi.spyOn(sfx, 'playSfx');
    const before = getState();
    assert.strictEqual(reforgeWeaponAffixes(common), common);
    assert.isFalse(before.reforgeWeapon(common.id, 'gem'));
    assert.isFalse(before.reforgeWeapon('missing', 'gem'));
    assert.isFalse(before.reforgeWeapon(rare.id, 'shard'));
    assert.strictEqual(getState(), before);
    setState({ gems: 7, relicShards: 1 });
    const short = getState();
    assert.isFalse(short.reforgeWeapon(rare.id, 'gem'));
    assert.strictEqual(getState(), short);
    assert.isEmpty(sound.mock.calls);
  });

  test.each([
    ['laosi', 'abacus', '黄金弹幕'], ['yanxiong', 'bond', '狂熊霸体'], ['laopeng', 'tome', '冰封秘典'],
    ['wangmengxin', 'star', '星陨猎杀'], ['xiaoshuo', 'horn', '号角烈焰'],
  ] as const)('%s requires its own epic+ slot and unlocked %s for %s', (heroId, relicId, name) => {
    const levels = { ...getState().relicLevels, [relicId]: 1 };
    assert.isEmpty(getActiveResonances({}, levels));
    for (const rarity of ['common', 'rare', 'epic', 'legendary'] as const) {
      const equipped = { [heroId]: item('weapon', rarity, heroId) };
      assert.isEmpty(getActiveResonances(equipped, { bowl: 1, [relicId]: 0 }));
      const active = getActiveResonances(equipped, levels);
      assert.deepEqual(active.map(def => def.name), rarity === 'epic' || rarity === 'legendary' ? [name] : []);
    }
  });

  test('all five sets stack with relics and specs, keeping hero effects local and team rewards global', () => {
    const equippedWeapons = Object.fromEntries(UNIT_DEFS.map(({ heroId }) => [heroId, {
      ...item(heroId, 'epic', heroId), affixes: [{ type: 'critDmgPct', value: 35 }, { type: 'bossDmgPct', value: 25 }],
    } satisfies Weapon]));
    const relicLevels = { abacus: 1, bond: 1, tome: 1, horn: 1, star: 1, bowl: 0 };
    const active = getActiveResonances(equippedWeapons, relicLevels);
    assert.lengthOf(RESONANCE_DEFS, 5);
    assert.deepEqual(active, RESONANCE_DEFS);
    const bonuses = aggregateResonanceBonuses(active);
    assert.include(bonuses, { gold: 0.18, comboMs: 800 });
    assert.deepEqual(aggregateResonanceBonuses([]), { perHero: {}, gold: 0, comboMs: 0 });
    const { talentLevels } = getState();
    const stats = combatStats(talentLevels, [], [], Date.now(), relicLevels, [], undefined, equippedWeapons, null, [], 0,
      { rocket: 'executioner', sniper: 'inferno' });
    const [rifle, shotgun, frost, rocket, sniper] = UNIT_DEFS.map(def => unitAttack(def, unitAtLevel(def.id, 15), stats));
    assert.closeTo(rifle.rate, 1.05 * 1.12, 1e-9);
    assert.equal(shotgun.rate, 1.05);
    assert.equal(shotgun.damage, Math.round(unitDamage(UNIT_DEFS[1], 15, 2) * 1.1 * 1.25));
    assert.closeTo(shotgun.knockback, 38 * 1.2, 1e-9);
    assert.closeTo(frost.critChance, 0.13, 1e-9);
    assert.equal(frost.slowMs, 4300);
    assert.equal(rocket.slowMs, 2200);
    assert.closeTo(rocket.bossDamage, 1.25 * 1.28 * 1.35, 1e-9);
    assert.equal(rocket.eliteDamage, 1.35);
    assert.equal(sniper.eliteDamage, 1);
    assert.closeTo(sniper.burnDamage, 0.25 * 1.4 * 1.3, 1e-9);
    assert.equal(shotgun.burnDamage, 0);
    setState({ equippedWeapons, relicLevels });
    assert.equal(getState().addGoldAndKill(1000), 1322);
    assert.equal(getState().comboExpiresAt - Date.now(), 6100);
    vi.advanceTimersByTime(6099);
    assert.equal(getState().comboCount, 1);
    vi.advanceTimersByTime(1);
    assert.equal(getState().comboCount, 0);
  });

  test('autoEquipBestWeapons keeps the best per hero; salvageUnusedWeapons only pays for the rest', () => {
    const old = item('old', 'epic');
    const best = item('best', 'legendary');
    const spare = item('spare', 'rare');
    const other = item('other', 'common', 'laopeng');
    setState({ equippedWeapons: { laosi: old }, weaponInventory: [spare, other, best] });
    assert.isTrue(getState().autoEquipBestWeapons());
    const { equippedWeapons, weaponInventory, gold } = getState();
    assert.deepEqual(equippedWeapons, { laosi: best, laopeng: other });
    assert.sameMembers(weaponInventory, [old, spare]);
    assert.isFalse(getState().autoEquipBestWeapons());
    assert.isFalse(getState().salvageWeapon(best.id));
    assert.isTrue(getState().salvageUnusedWeapons());
    assert.isFalse(getState().salvageUnusedWeapons());
    assert.equal(getState().gold, gold + salvageValue(old).gold + salvageValue(spare).gold);
    assert.equal(getState().relicShards, 1);
    assert.include(getState().toast?.message, '+1 遗物碎片');
    assert.deepEqual(loadGame().weaponInventory, []);
    assert.deepEqual(loadGame().equippedWeapons, equippedWeapons);
  });

  test('forge charges once per box, allows unique copies, and individual equip swaps back safely', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    setState({ gems: 2 * FORGE_COST });
    assert.isTrue(getState().forgeWeapon());
    assert.isTrue(getState().forgeWeapon());
    assert.isFalse(getState().forgeWeapon());
    assert.equal(getState().gems, 0);
    const [first, second] = getState().weaponInventory;
    assert.equal(first.rarity, 'rare');
    assert.notEqual(first.id, second.id);
    assert.isTrue(getState().equipWeapon(first.id));
    assert.isTrue(getState().equipWeapon(second.id));
    assert.deepEqual(getState().weaponInventory, [first]);
    assert.isTrue(getState().salvageWeapon(first.id));
    assert.isFalse(getState().salvageWeapon(first.id));
    assert.deepEqual(loadGame().equippedWeapons.laosi, second);
  });

  test('a full backpack auto-salvages the weakest including incoming loot, never the equipped item', () => {
    const weapons = Array.from({ length: WEAPON_CAPACITY }, (_, index) => item(String(index), index === 7 ? 'epic' : 'legendary'));
    const equipped = item('protected', 'common');
    setState({ equippedWeapons: { laosi: equipped }, weaponInventory: weapons });
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.99);
    const { gold } = getState();
    getState().addGoldAndKill(100, true, true);
    assert.lengthOf(getState().weaponInventory, WEAPON_CAPACITY);
    assert.notInclude(getState().weaponInventory, weapons[7]);
    assert.equal(getState().relicShards, 2);
    assert.equal(getState().gold, gold + 100 + salvageValue(weapons[7]).gold);
    const before = getState();
    random.mockReturnValue(0);
    before.forgeWeapon();
    assert.deepEqual(getState().weaponInventory, before.weaponInventory);
    assert.equal(getState().gold, before.gold + salvageValue(item('new', 'rare')).gold);
    assert.deepEqual(loadGame().equippedWeapons.laosi, equipped);
  });

  test('boss kills always grant rare+ with a beam; normal clears and manual crates use independent chances', () => {
    const point = { x: 120, y: 300 };
    const beam = vi.fn();
    getState().registerEngine({ onWeaponDrop: beam });
    const random = vi.spyOn(Math, 'random').mockReturnValue(0);
    getState().addGoldAndKill(10, false, true);
    getState().openDrop(true, point);
    assert.lengthOf(getState().weaponInventory, 0);
    getState().addGoldAndKill(10, true, true, point);
    setState({ endlessWave: 5 });
    getState().addGoldAndKill(10, true, true, point);
    getState().advanceStage(point);
    assert.deepEqual(getState().weaponInventory.map(item => item.rarity), ['rare', 'rare']);
    setState({ endlessWave: 0 });
    random.mockReturnValue(0.35);
    getState().advanceStage(point);
    random.mockReturnValue(0.25);
    getState().openDrop(false, point);
    assert.equal(beam.mock.calls.length, 2);
    random.mockReturnValue(0.349);
    getState().advanceStage(point);
    random.mockReturnValue(0.249);
    getState().openDrop(false, point);
    assert.lengthOf(getState().weaponInventory, 4);
    assert.equal(beam.mock.calls.length, 4);
    for (const [, location] of beam.mock.calls) assert.deepEqual(location, point);
  });

  test('six combat modifiers stay on their hero while gold from all slots stacks team-wide', () => {
    const rifle = item('a', 'legendary');
    rifle.affixes = [{ type: 'atkPct', value: 25 }, { type: 'fireRatePct', value: 20 }, { type: 'critChance', value: 7 }];
    const shotgun = item('b', 'legendary', 'yanxiong');
    shotgun.affixes = [{ type: 'critDmgPct', value: 40 }, { type: 'bossDmgPct', value: 30 }, { type: 'knockbackPct', value: 50 }];
    const equippedWeapons = { laosi: rifle, yanxiong: shotgun,
      laopeng: { ...item('c', 'common', 'laopeng'), affixes: [{ type: 'goldPct' as const, value: 10 }] },
      xiaoshuo: { ...item('d', 'common', 'xiaoshuo'), affixes: [{ type: 'goldPct' as const, value: 5 }] } };
    const baseline = getState().getTotalDps();
    setState({ equippedWeapons });
    const { talentLevels } = getState();
    const stats = combatStats(talentLevels, [], [], Date.now(), undefined, [], undefined, equippedWeapons);
    const attacks = UNIT_DEFS.map(def => unitAttack(def, unitAtLevel(def.id, 1), stats));
    assert.include(attacks[0], { damage: Math.round(18 * 1.25), rate: 1.2, critChance: 0.07, bossDamage: 1, critDamage: 2 });
    assert.include(attacks[1], { damage: 14, rate: 1, critDamage: 2.4, bossDamage: 1.3, knockback: 57 });
    assert.isAbove(getState().getTotalDps(), baseline);
    assert.equal(aggregateWeaponBonuses(equippedWeapons).goldPct, 15);
    assert.equal(getState().addGoldAndKill(100), 115);
  });

  test('migrates pre-weapon saves, round-trips equipment, and rejects duplicate or malformed weapons', () => {
    const original = { ...newGame(), gold: 567, relicShards: 2 };
    const legacy = JSON.parse(exportGame(original));
    delete legacy.equippedWeapons;
    delete legacy.weaponInventory;
    localStorage.setItem(SAVE_KEY, JSON.stringify(legacy));
    assert.deepEqual(loadGame(), { ...original, savedAt: legacy.savedAt });
    assert.deepEqual(importGame(JSON.stringify(legacy)), original);
    const weapon = item('a', 'legendary');
    const progress = { ...original, equippedWeapons: { laosi: weapon }, weaponInventory: [item('b', 'rare')] };
    assert.deepEqual(importGame(exportGame(progress)), progress);
    assert.isNull(importGame(exportGame({ ...progress, weaponInventory: [weapon] })));
    assert.isNull(importGame(exportGame({ ...progress, equippedWeapons: { laopeng: weapon } })));
    assert.isNull(importGame(exportGame({ ...progress, weaponInventory: [{ ...weapon, id: 'bad', affixes: [] }] })));
  });
});

describe('zombie field dossiers', () => {
  test('scene spawns distinguish the golden raider from a runner and pay once per archetype', () => {
    const scene = new ZombieTowerScene();
    const graphic = Object.fromEntries(['setName', 'setFlipX', 'setOrigin', 'setDisplaySize', 'setDepth', 'play', 'setTint']
      .map(method => [method, vi.fn().mockReturnThis()]));
    Object.assign(scene, { add: { sprite: () => graphic, graphics: () => graphic, text: () => graphic } });
    const { gems, claimBestiary, encounterMob } = getState();
    assert.equal(BESTIARY_REWARD, 3);
    assert.lengthOf(BESTIARY, 7);
    for (const { id } of [...BESTIARY].reverse()) {
      assert.isFalse(claimBestiary(id));
      scene['spawnZombie'](id === 'golden' ? 'runner' : id, 320, false, id === 'golden');
      if (id === 'golden') assert.deepEqual(loadGame().encounteredMobs, ['golden']);
      const seen = getState();
      encounterMob(id);
      assert.strictEqual(getState(), seen);
      assert.isTrue(claimBestiary(id));
      assert.isFalse(claimBestiary(id));
      assert.include(loadGame().claimedBestiaryIds, id);
    }
    const saved = loadGame();
    assert.equal(saved.gems, gems + 21);
    assert.deepEqual(saved.encounteredMobs, BESTIARY.map(mob => mob.id));
    assert.deepEqual(importGame(exportGame(saved))?.claimedBestiaryIds, saved.encounteredMobs);
  });

  test('only legacy kill records infer a walker; unknown, duplicate and unearned claims cannot be imported', () => {
    const legacy = JSON.parse(exportGame({ ...newGame(), totalKills: 7 }));
    delete legacy.encounteredMobs;
    delete legacy.claimedBestiaryIds;
    localStorage.setItem(SAVE_KEY, JSON.stringify(legacy));
    assert.deepEqual(loadGame().encounteredMobs, ['walker']);
    const migrated = importGame(JSON.stringify(legacy))!;
    assert.deepEqual(migrated.encounteredMobs, ['walker']);
    assert.isEmpty(migrated.claimedBestiaryIds);
    assert.isEmpty(importGame(JSON.stringify({ ...legacy, totalKills: 0 }))!.encounteredMobs);
    assert.isEmpty(importGame(exportGame({ ...migrated, encounteredMobs: [] }))!.encounteredMobs);
    for (const claimedBestiaryIds of [['boss'], ['runner'], ['walker', 'walker']]) {
      assert.isNull(importGame(JSON.stringify({ ...legacy, claimedBestiaryIds })));
    }
  });
});

describe('title splash', () => {
  test('guards casts until deployment and keeps the next-launch setting separate', () => {
    setState({ titleSplashOpen: true });
    getState().setSettings({ skipTitleSplash: true });
    assert.isTrue(loadGame().skipTitleSplash);
    assert.isTrue(getState().titleSplashOpen);
    assert.isFalse(getState().castSkill('missile'));
    assert.isFalse(getState().castHeroBuff('laosi'));
    assert.equal(getState().dailyBountyProgress.casts, 0);
    getState().startDefense();
    getState().setSettings({ skipTitleSplash: false });
    assert.isFalse(loadGame().skipTitleSplash);
    assert.isFalse(getState().titleSplashOpen);
    assert.isTrue(getState().castSkill('missile'));
  });

  test('preserves pending offline time when toggling skip and pays once on deployment', () => {
    const { gold, gems } = getState();
    const savedAt = Date.now() - 90_000;
    localStorage.setItem(SAVE_KEY, exportGame(getState(), savedAt));
    setState({ titleSplashOpen: true, offline: { gold: 100, gems: 1, seconds: 90, estimatedKills: 10 } });
    getState().setSettings({ skipTitleSplash: true });
    assert.equal(loadGame().savedAt, savedAt);
    assert.isTrue(loadGame().skipTitleSplash);
    getState().startDefense();
    getState().startDefense();
    assert.isNull(getState().offline);
    assert.equal(getState().gold, gold + 100);
    assert.equal(getState().gems, gems + 1);
    assert.equal(loadGame().savedAt, Date.now());
  });
});

describe('commander career', () => {
  test('promotes at each threshold, resets progress and caps the final rank', () => {
    const ranks = ['新兵列兵', '前线班长', '战术中尉', '防线校官', '末日上将', '无限传奇'];
    const stats = newGame();
    for (const [index, score] of [0, 100, 300, 650, 1100, 1800].entries()) {
      const current = getCommanderRank({ ...stats, totalKills: score * 20 });
      assert.equal(current.rank, ranks[index]);
      assert.equal(current.nextRank, ranks[index + 1] ?? null);
      assert.equal(current.progress, current.nextRank ? 0 : 1);
      if (!index) continue;
      const before = getCommanderRank({ ...stats, totalKills: score * 20 - 1 });
      assert.equal(before.rank, ranks[index - 1]);
      assert.isAbove(before.progress, 0.99);
      assert.isBelow(before.progress, 1);
    }
    assert.equal(getCommanderRank({ ...stats, totalKills: 1_000_000 }).progress, 1);
  });

  test('stage, endless record, kills, bosses and achievements all advance promotion', () => {
    const stats = newGame();
    for (const milestone of [{ highestStageIndex: 1 }, { bestEndlessWave: 1 }, { totalKills: 1 },
      { bossKills: 1 }, { claimedAchievements: ['kills-100'] }]) {
      assert.isAbove(getCommanderRank({ ...stats, ...milestone }).progress, 0);
    }
    assert.equal(getCommanderRank({ ...stats, highestStageIndex: 2, totalKills: 800 }).progress, 0.5);
  });

  test('shares career bests, active squad bonuses, relic totals and achievements without save data', () => {
    const stats = newGame();
    const initial = formatBattleReport(stats);
    assert.include(initial, '激活羁绊：0 组');
    assert.include(initial, `成就：0/${ACHIEVEMENT_DEFS.length}`);
    assert.notInclude(initial, '军功勋章');
    Object.assign(stats, { highestStageIndex: lastStage, bestEndlessWave: 51, totalKills: 12345, prestigeMedals: 7,
      bossKills: 27, maxComboRecord: 108, claimedAchievements: ['kills-100', 'boss-1'] });
    stats.units.shotgunner = unitAtLevel('shotgunner', 1);
    stats.relicLevels.abacus = 3;
    stats.relicLevels.horn = 4;
    const report = formatBattleReport(stats);
    assert.include(report, `图鉴收藏：${getCollectionMastery(stats).percent}%`);
    assert.include(report, '军功勋章：7 枚');
    for (const text of ['无限传奇', '最高防区：4-4', '无尽纪录：51 波', '累计击杀：12345', '首领击杀：27',
      '最高连杀：108', '激活羁绊：1 组', '火力压制', '遗物总等级：7', `成就：2/${ACHIEVEMENT_DEFS.length}`]) assert.include(report, text);
    assert.notInclude(report, '冰火交响');
    assert.notInclude(report, 'savedAt');
  });

  test('persists only the best kill chain across expiry, restart and save transfer', () => {
    getState().addGoldAndKill(10, false);
    assert.equal(getState().maxComboRecord, 0);
    getState().addGoldAndKill(10, true, true);
    getState().addGoldAndKill(10);
    assert.equal(loadGame().maxComboRecord, 2);
    vi.advanceTimersByTime(5000);
    getState().addGoldAndKill(10);
    assert.equal(getState().comboCount, 1);
    getState().restartGame();
    assert.equal(getState().maxComboRecord, 2);
    const restored = importGame(exportGame(getState()));
    assert.ok(restored);
    assert.equal(restored.maxComboRecord, 2);
    assert.isTrue(getState().restoreProgress(restored));
    assert.equal(getState().comboCount, 0);
    for (let kill = 0; kill < 3; kill++) getState().addGoldAndKill(10);
    assert.equal(loadGame().maxComboRecord, 3);
  });

  test('loads and imports pre-record saves without inventing a combo from lifetime kills', () => {
    const progress = { ...newGame(), totalKills: 360, bossKills: 2, highestStageIndex: 3 };
    const legacy = JSON.parse(exportGame(progress));
    delete legacy.maxComboRecord;
    localStorage.setItem(SAVE_KEY, JSON.stringify(legacy));
    assert.deepEqual(loadGame(), { ...progress, savedAt: legacy.savedAt });
    assert.deepEqual(importGame(JSON.stringify(legacy)), progress);
    for (const invalid of [-1, 1.5, '42', null]) {
      const json = JSON.stringify({ ...legacy, maxComboRecord: invalid });
      localStorage.setItem(SAVE_KEY, json);
      assert.equal(loadGame().maxComboRecord, 0);
      assert.isNull(importGame(json));
    }
  });
});

describe('save compatibility and validation', () => {
  test('round-trips settings, claims and an active endless run', () => {
    const progress: ReturnType<typeof newGame> = {
      ...newGame(), advisorEnabled: false, muted: true, bgmVolume: 0.2, gameSpeed: 3,
      stageIndex: lastStage, highestStageIndex: lastStage, endlessUnlocked: true,
      endlessWave: 11, bestEndlessWave: 10, totalKills: 100, claimedAchievements: ['kills-100'],
      relicLevels: { ...newGame().relicLevels, abacus: 5, tome: 2 }, relicShards: 2,
      bossKills: 3, bossDefeatCounts: { ch1: 2, ch2: 1, ch3: 0, ch4: 0 },
      encounteredBosses: ['ch1', 'ch2'], claimedBossCodex: ['ch1'],
      claimedSupplyDays: 1, lastSupplyDate: '2026-01-01',
    };
    const restored = importGame(exportGame(progress));
    assert.deepEqual(restored, progress);
    assert.ok(restored);
    assert.isTrue(getState().restoreProgress(restored));
    assert.deepEqual(loadGame(), { ...progress, savedAt: Date.now() });
  });

  test('recovers safe defaults from corrupt storage and rebuilds derived unit stats', () => {
    localStorage.setItem(SAVE_KEY, '{');
    assert.deepEqual(loadGame(), { ...newGame(), savedAt: Date.now() });
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      gold: -1, endlessUnlocked: true, endlessWave: 10, bestEndlessWave: 9,
      units: { rifleman: { level: 10, count: 99, stars: 99 } },
    }));
    const saved = loadGame();
    assert.equal(saved.gold, newGame().gold);
    assert.deepEqual(saved.units.rifleman, unitAtLevel('rifleman', 10));
    assert.isFalse(saved.endlessUnlocked);
    assert.equal(saved.endlessWave, 0);
    assert.equal(saved.bestEndlessWave, 0);
  });

  test('loads pre-endless saves without losing progress or granting an unlock', () => {
    const legacy = JSON.parse(exportGame({ ...newGame(), gold: 987 }));
    for (const key of ['bgmEnabled', 'bgmVolume', 'advisorEnabled', 'endlessUnlocked', 'endlessWave', 'bestEndlessWave']) delete legacy[key];
    localStorage.setItem(SAVE_KEY, JSON.stringify(legacy));
    const restored = importGame(JSON.stringify(legacy));
    assert.ok(restored);
    assert.deepEqual(loadGame(), { ...restored, savedAt: legacy.savedAt });
    assert.isTrue(restored.bgmEnabled);
    assert.equal(restored.bgmVolume, 0.35);
    assert.equal(restored.gold, 987);
    assert.equal(restored.advisorEnabled, true);
    assert.equal(restored.endlessUnlocked, false);
    assert.equal(restored.endlessWave, 0);
    assert.equal(restored.bestEndlessWave, 0);
  });

  test('imports and loads pre-relic saves without inventing boss rewards', () => {
    const progress = { ...newGame(), totalKills: 80, bossKills: 2 };
    assert.deepEqual(progress.relicLevels, { abacus: 0, bowl: 0, tome: 0, bond: 0, horn: 0, star: 0 });
    assert.equal(progress.relicShards, 0);
    assert.deepEqual(progress.bossDefeatCounts, { ch1: 0, ch2: 0, ch3: 0, ch4: 0 });
    assert.deepEqual(progress.claimedBossCodex, []);
    const legacy = JSON.parse(exportGame(progress));
    for (const key of ['relicLevels', 'relicShards', 'bossDefeatCounts', 'encounteredBosses', 'claimedBossCodex']) delete legacy[key];
    const json = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY, json);
    assert.deepEqual(importGame(json), progress);
    assert.deepEqual(loadGame(), { ...progress, savedAt: legacy.savedAt });
  });

  test('rejects malformed, impossible and duplicate data', () => {
    const saved = JSON.parse(exportGame(newGame()));
    assert.equal(importGame('{'), null);
    for (const invalid of [
      { gold: -1 }, { bossKills: 1 }, { stageIndex: lastStage + 1 }, { volume: 2 },
      { claimedAchievements: ['kills-100', 'kills-100'] }, { lastSupplyDate: '2026-02-30' },
      { advisorEnabled: 'yes' }, { endlessWave: -1 }, { bestEndlessWave: 1.5 },
      { relicLevels: { ...saved.relicLevels, star: 6 } }, { relicShards: -1 },
    ]) {
      assert.equal(importGame(JSON.stringify({ ...saved, ...invalid })), null, JSON.stringify(invalid));
    }
  });
});

describe('squad synergies', () => {
  const roster = (level: number) => Object.fromEntries(UNIT_DEFS.map(({ id }) => [id, unitAtLevel(id, level)]));
  const none = { rate: 0, knockback: 0, statusDamage: 0, attack: 0, crit: 0, cooldown: 0, gold: 0 };

  test('activates the two pairs independently and applies suppression to live DPS on recruitment', () => {
    const { units } = getState();
    assert.isEmpty(activeSynergies(units));
    assert.deepEqual(synergyBonuses(units), none);
    assert.isTrue(getState().upgradeUnit('shotgunner'));
    assert.deepEqual(activeSynergies(getState().units).map(def => def.name), ['火力压制']);
    assert.deepEqual(synergyBonuses(getState().units), { ...none, rate: 0.08, knockback: 0.1 });
    const baseDps = 2 * 18 * 2.6 + 4 * 14 * 1.4;
    assert.equal(getState().getTotalDps(), Math.round(baseDps * 1.08));

    const elemental = { ...units, frostmage: unitAtLevel('frostmage', 1), sniper: unitAtLevel('sniper', 1) };
    assert.deepEqual(activeSynergies(elemental).map(def => def.name), ['冰火交响']);
    assert.deepEqual(synergyBonuses(elemental), { ...none, statusDamage: 0.15 });
  });

  test('requires all five recruits for squad bonuses and every level at 25 for elite bonuses', () => {
    const squad = roster(1);
    const elite = roster(25);
    const bonuses = { ...none, rate: 0.08, knockback: 0.1, statusDamage: 0.15, attack: 0.18, crit: 0.06 };
    assert.sameMembers(activeSynergies(squad).map(def => def.name), ['火力压制', '冰火交响', '五雄集结']);
    assert.deepEqual(synergyBonuses(squad), bonuses);
    for (const { id } of UNIT_DEFS) {
      const locked = { ...squad, [id]: unitAtLevel(id, 0) };
      assert.equal(synergyBonuses(locked).attack, 0, id);
      assert.equal(synergyBonuses(locked).crit, 0, id);
      assert.deepEqual(synergyBonuses({ ...elite, [id]: unitAtLevel(id, 24) }), bonuses, id);
    }
    assert.sameMembers(SYNERGIES.map(def => def.name), ['火力压制', '冰火交响', '五雄集结', '精锐满编']);
    assert.deepEqual(activeSynergies(elite), [...SYNERGIES]);
    assert.deepEqual(synergyBonuses(elite), { ...bonuses, cooldown: 0.12, gold: 0.2 });
  });

  test('boosts damage once for any active slow, chill or burn and stops at expiry', () => {
    const now = 1000;
    const expired = { slowUntil: now, chillUntil: now - 1, burnUntil: now };
    assert.equal(applyStatusDamage(100, expired, now, 0.15), 100);
    for (const key of ['slowUntil', 'chillUntil', 'burnUntil']) {
      const target = { ...expired, [key]: now + 1 };
      assert.equal(applyStatusDamage(100, target, now, 0.15), 115, key);
      assert.equal(applyStatusDamage(100, target, now + 1, 0.15), 100, key);
    }
    const overlapping = { slowUntil: now + 1, chillUntil: now + 2, burnUntil: now + 3 };
    assert.equal(applyStatusDamage(100, overlapping, now, 0.15), 115);
    assert.equal(applyStatusDamage(100, overlapping, now, 0), 100);
  });

  test('combines combat and cooldown bonuses with chips and applies elite rewards in the store', () => {
    const units = roster(25);
    setState({ units, activeChips: ['magazine', 'incendiary', 'precision', 'reload'] });
    const { talentLevels, relicLevels, activeChips } = getState();
    const stats = combatStats(talentLevels, [], [], Date.now(), relicLevels, activeChips, units);
    assert.closeTo(stats.rate, 1.16 * 1.08, 1e-9);
    assert.closeTo(stats.knockback, 1.1, 1e-9);
    assert.closeTo(stats.damage, 1.15 * 1.18, 1e-9);
    assert.closeTo(stats.critChance, 0.05 + 0.06, 1e-9);
    const skill = ACTIVE_SKILLS[0];
    const seconds = skill.cooldownSec * 0.9 * 0.88;
    assert.closeTo(skillCooldown(skill, 1, relicLevels, activeChips, units), seconds, 1e-9);
    assert.isTrue(getState().castSkill(skill.id));
    assert.equal(getState().skillCooldowns[skill.id] - Date.now(), Math.round(seconds * 1000));
    const { gold } = getState();
    assert.equal(getState().addGoldAndKill(100), 120);
    assert.equal(getState().gold, gold + 120);
  });
});

describe('tactical chips', () => {
  test('draws three distinct chips without replacement even with repeated random values', () => {
    const ids = new Set(TACTICAL_CHIPS.map(chip => chip.id));
    assert.equal(ids.size, 12);
    for (const seed of [0, 0.5, 0.999999]) {
      const options = rollChipOptions(() => seed);
      assert.lengthOf(options, 3);
      assert.equal(new Set(options).size, 3);
      assert.isTrue(options.every(id => ids.has(id)));
    }
  });

  test('sums duplicate bonuses without carrying effects between runs', () => {
    const bonuses = chipBonuses([...TACTICAL_CHIPS.map(chip => chip.id), 'magazine', 'weld']);
    assert.deepEqual(bonuses, {
      rate: 0.32, attack: 0.15, critDamage: 0.4, critChance: 0.05, gold: 0.22, slow: 0.12,
      cooldown: 0.1, bossDamage: 0.25, dropInterval: 0.18, frenzySeconds: 1.2, wallHp: 4,
    });
    assert.isTrue(Object.values(chipBonuses([])).every(value => value === 0));
  });

  test('prefers the highest rarity regardless of offer position', () => {
    assert.equal(pickBestChip(['precision', 'reload', 'slayer']), 'slayer');
    assert.equal(pickBestChip(['diamond', 'loot', 'airdrop']), 'loot');
  });

  test('caps reductions and excludes exhausted effects from future drops', () => {
    const chips = Array.from({ length: 8 }, () => ['reload', 'airdrop', 'nitrogen'] as const).flat();
    const bonus = chipBonuses(chips);
    assert.equal(bonus.cooldown, 0.6);
    assert.equal(bonus.dropInterval, 0.72);
    assert.equal(bonus.slow, 0.6);
    for (let index = 0; index < 12; index++) {
      const options = rollChipOptions(() => index / 12, chips);
      assert.isEmpty(chips.filter(id => options.includes(id)));
    }
  });

  test('loot and frenzy affect live kills and expire with the run', () => {
    setState({ activeChips: ['loot', 'frenzy', 'frenzy'] });
    assert.equal(getState().addGoldAndKill(100), 122);
    assert.equal(getState().comboExpiresAt - Date.now(), 6900);
    getState().restartGame();
    assert.equal(getState().addGoldAndKill(100), 100);
    assert.equal(getState().comboExpiresAt - Date.now(), 4500);
  });

  test('applies combat bonuses to attacks, cooldowns and elite targets', () => {
    const { talentLevels, relicLevels } = newGame();
    const stats = combatStats(talentLevels, [], [], Date.now(), relicLevels,
      ['incendiary', 'magazine', 'precision', 'headshot']);
    assert.equal(stats.damage, 1.15);
    assert.equal(stats.rate, 1.16);
    assert.equal(stats.critChance, 0.05);
    assert.equal(stats.critDamage, 2.4);
    const skill = ACTIVE_SKILLS[0];
    assert.closeTo(skillCooldown(skill, 1, relicLevels, ['reload']), skill.cooldownSec * 0.9, 1e-9);
    const { bossDamage } = chipBonuses(['slayer']);
    for (const kind of ['boss', 'shield', 'brute']) assert.equal(targetDamage(100, kind, relicLevels, bossDamage), 125);
    assert.equal(targetDamage(100, 'walker', relicLevels, bossDamage), 100);
  });

  test('round-trips repeated picks and pending choices without rerolling or enabling auto-pick', () => {
    const progress: ReturnType<typeof newGame> = {
      ...newGame(), activeChips: ['weld', 'weld', 'diamond'], chipOptions: ['slayer', 'precision', 'loot'],
    };
    const saved = exportGame(progress);
    localStorage.setItem(SAVE_KEY, saved);
    assert.deepEqual(loadGame(), { ...progress, savedAt: Date.now() });
    assert.deepEqual(importGame(saved), progress);
    const automatic = { ...progress, chipOptions: [], autoPickChips: true };
    assert.deepEqual(importGame(exportGame(automatic)), automatic);
  });

  test('offers a choice on campaign clears and every third completed endless wave', () => {
    setState({ stageIndex: lastStage, highestStageIndex: lastStage });
    getState().advanceStage();
    assert.lengthOf(getState().chipOptions, 3);
    assert.isTrue(getState().pickChip(getState().chipOptions[0]));
    getState().enterEndless();
    assert.deepEqual(getState().activeChips, []);
    for (let wave = 1; wave <= 6; wave++) {
      getState().advanceStage();
      const options = getState().chipOptions;
      assert.lengthOf(options, wave % 3 === 0 ? 3 : 0, `wave ${wave}`);
      if (options.length) assert.isTrue(getState().pickChip(options[0]));
    }
    assert.lengthOf(getState().activeChips, 2);
  });

  test('enabling auto-pick resolves a pending offer and future clears without pausing', () => {
    setState({ chipOptions: ['loot', 'slayer', 'precision'] });
    getState().setAutoPickChips(true);
    assert.deepEqual(getState().activeChips, ['slayer']);
    assert.deepEqual(getState().chipOptions, []);
    assert.isTrue(loadGame().autoPickChips);
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const expected = pickBestChip(rollChipOptions(() => 0.5));
    getState().advanceStage();
    assert.deepEqual(getState().chipOptions, []);
    assert.deepEqual(getState().activeChips, ['slayer', expected]);
    assert.include(getState().toast?.message ?? '', '自动');
    assert.deepEqual(loadGame().activeChips, getState().activeChips);
  });

  test('weld repairs five up to the raised cap and diamonds pay once even after restore', () => {
    const { gems, breachMaxHp } = getState();
    setState({ breachHp: 10, chipOptions: ['weld', 'loot', 'diamond'] });
    assert.isFalse(getState().pickChip('magazine'));
    assert.isTrue(getState().pickChip('weld'));
    assert.equal(getState().breachHp, 15);
    assert.equal(getState().breachMaxHp, breachMaxHp + 2);
    assert.isFalse(getState().pickChip('diamond'));
    setState({ breachHp: breachMaxHp + 2, chipOptions: ['weld', 'loot', 'diamond'] });
    getState().pickChip('weld');
    assert.equal(getState().breachHp, breachMaxHp + 4);
    setState({ chipOptions: ['weld', 'loot', 'diamond'] });
    assert.isTrue(getState().pickChip('diamond'));
    assert.isFalse(getState().pickChip('diamond'));
    assert.equal(getState().gems, gems + 4);
    assert.isTrue(getState().restoreProgress(loadGame()));
    assert.equal(getState().breachMaxHp, breachMaxHp + 4);
    assert.equal(getState().gems, gems + 4);
    getState().restartGame();
    assert.equal(getState().breachMaxHp, breachMaxHp);
    assert.deepEqual(getState().activeChips, []);
  });
});

describe('tutorial progression', () => {
  test('requires the two unit milestones before a cast pays the grant exactly once', () => {
    const progress = newGame();
    assert.equal(getTutorialStep(progress), 1);
    assert.deepEqual(advanceTutorial(progress, 'cast'), { tutorialDone: false, rewardGems: 0 });
    progress.units.rifleman = unitAtLevel('rifleman', 2);
    assert.equal(getTutorialStep(progress), 2);
    assert.deepEqual(advanceTutorial(progress, 'cast'), { tutorialDone: false, rewardGems: 0 });
    progress.units.shotgunner = unitAtLevel('shotgunner', 1);
    assert.equal(getTutorialStep(progress), 3);
    const grant = advanceTutorial(progress, 'cast');
    assert.deepEqual(grant, { tutorialDone: true, rewardGems: 10 });
    const completed = { ...progress, tutorialDone: grant.tutorialDone };
    assert.isNull(getTutorialStep(completed));
    assert.deepEqual(advanceTutorial(completed, 'cast'), { tutorialDone: true, rewardGems: 0 });
  });

  test('skipping the final step ends the guide without a grant', () => {
    const ready = newGame();
    ready.units.rifleman = unitAtLevel('rifleman', 3);
    ready.units.shotgunner = unitAtLevel('shotgunner', 1);
    const skipped = advanceTutorial(ready, 'skip');
    assert.deepEqual(skipped, { tutorialDone: true, rewardGems: 0 });
    assert.equal(advanceTutorial({ ...ready, ...skipped }, 'cast').rewardGems, 0);
  });

  test('only infers completion for legacy saves above a veteran threshold', () => {
    assert.isFalse(resolveTutorialDone({ stageIndex: 0, wallLevel: 2, totalKills: 50 }));
    for (const veteran of [{ stageIndex: 1 }, { wallLevel: 3 }, { totalKills: 51 }]) {
      assert.isTrue(resolveTutorialDone(veteran));
      assert.isFalse(resolveTutorialDone({ ...veteran, tutorialDone: false }));
    }
    assert.isTrue(resolveTutorialDone({ tutorialDone: true }));
  });

  test('migrates a veteran on load and import but preserves a saved unfinished guide', () => {
    const saved = JSON.parse(exportGame({ ...newGame(), totalKills: 51, tutorialDone: false }));
    assert.isFalse(importGame(JSON.stringify(saved))?.tutorialDone);
    delete saved.tutorialDone;
    const legacy = JSON.stringify(saved);
    localStorage.setItem(SAVE_KEY, legacy);
    assert.isTrue(loadGame().tutorialDone);
    assert.isTrue(importGame(legacy)?.tutorialDone);
  });

  test.each(['skill', 'buff'])('only a successful %s cast completes the guide and persists the grant', kind => {
    const { gems } = getState();
    assert.isTrue(getState().upgradeUnit('rifleman'));
    assert.isTrue(getState().upgradeUnit('shotgunner'));
    const cast = () => kind === 'skill' ? getState().castSkill('missile') : getState().castHeroBuff('laosi');
    setState({ chipOptions: ['weld', 'loot', 'diamond'] });
    assert.isFalse(cast());
    assert.isFalse(getState().tutorialDone);
    getState().pickChip('loot');
    assert.isTrue(cast());
    assert.equal(getState().toast?.portrait, 'whale_excited');
    const saved = loadGame();
    assert.isTrue(saved.tutorialDone);
    assert.equal(saved.gems, gems + 10);
    assert.isTrue(getState().restoreProgress(saved));
    assert.isTrue(cast());
    assert.equal(getState().gems, gems + 10);
  });
});

describe('defeat debrief', () => {
  test('keeps run totals independent of lifetime kills and the resettable damage meter', () => {
    setState({ totalKills: 100, bossKills: 5 });
    getState().addUnitDamage({ rifleman: 120 });
    getState().resetDamageLog();
    getState().addUnitDamage({ shotgunner: 40 });
    getState().addGoldAndKill(10);
    getState().addGoldAndKill(100, true, true);
    getState().damageBreach(100);
    assert.equal(getState().runKills, 2);
    assert.equal(getState().runBossKills, 1);
    assert.equal(calculateMvp(loadGame().runDamageLog)?.share, 75);
    getState().restartGame();
    assert.equal(getState().totalKills, 102);
    assert.equal(getState().bossKills, 6);
    assert.equal(getState().runKills, 0);
    assert.equal(getState().runBossKills, 0);
    assert.deepEqual(getState().runDamageLog, {});
  });

  test('ranks squad damage only, resolves ties in roster order and handles an empty run', () => {
    assert.isNull(calculateMvp({}));
    assert.isNull(calculateMvp({ shotgunner: 0, rifleman: -1, rocket: NaN }));
    assert.deepEqual(calculateMvp({ missile: 200, rifleman: 10, rocket: 20 }), {
      unitId: 'rocket', heroId: 'wangmengxin', name: '王萌新', damage: 20, share: 67,
    });
    assert.equal(calculateMvp({ sniper: 50, rifleman: 50 })?.heroId, 'laosi');
  });

  test('weighs a low wall against affordable recruits and excludes unlocked squads', () => {
    const state = { ...newGame(), gold: wallUpgradeCost(2), gems: 0 };
    assert.include(getDefeatAdvice(state), '城墙');
    assert.include(getDefeatAdvice({ ...state, gold: 120 }), '言熊');
    assert.include(getDefeatAdvice({ ...state, gold: 119 }), '再攒');
    state.units.shotgunner = unitAtLevel('shotgunner', 1);
    assert.include(getDefeatAdvice({ ...state, wallLevel: 3, gold: 350 }), '老彭');
  });

  test('spends shards before gems and never recommends capped or unaffordable upgrades', () => {
    const state = { ...newGame(), wallLevel: 3, gold: 0, gems: RELIC_COST.gems };
    assert.include(getDefeatAdvice({ ...state, relicShards: RELIC_COST.shards }), '碎片');
    assert.include(getDefeatAdvice(state), '晶钻升级遗物');
    assert.include(getDefeatAdvice({ ...state, gems: 5 }), '天赋');
    assert.include(getDefeatAdvice({ ...state, gems: 4 }), '导弹');
    for (const id of Object.keys(state.relicLevels) as (keyof typeof state.relicLevels)[]) {
      state.relicLevels[id] = MAX_RELIC_LEVEL;
    }
    assert.include(getDefeatAdvice(state), '天赋');
    state.talentLevels.critChance = state.talentLevels.fireRate = MAX_TALENT_LEVEL;
    assert.include(getDefeatAdvice(state), '导弹');
  });
});

describe('unit purchases and traits', () => {
  const rifle = UNIT_DEFS.find(unit => unit.id === 'rifleman')!;

  test.each([1, 10, 'max'] as const)('purchases the quoted levels and charges the exact cost in %s mode', mode => {
    const levels = mode === 'max' ? 17 : mode;
    const cost = Array.from({ length: levels }, (_, index) => Math.round(25 * 1.15 ** index)).reduce((sum, price) => sum + price, 0);
    setState({ gold: cost, buyMode: mode });
    assert.deepEqual(computeBulkUnitUpgrade(rifle, 1, cost, mode), { levels, cost, canAfford: true });
    assert.isTrue(getState().upgradeUnit(rifle.id));
    assert.equal(getState().units.rifleman.level, levels + 1);
    assert.equal(getState().gold, 0);
  });

  test('charges unlock cost once, even in bulk mode', () => {
    getState().setBuyMode(10);
    setState({ gold: 119 });
    assert.equal(getState().upgradeUnit('shotgunner'), false);
    assert.equal(getState().gold, 119);
    setState({ gold: 120 });
    assert.equal(getState().upgradeUnit('shotgunner'), true);
    assert.equal(getState().units.shotgunner.level, 1);
    assert.equal(getState().gold, 0);
  });

  test('x10 is all-or-nothing and max buys only affordable levels', () => {
    const cost = Array.from({ length: 10 }, (_, index) => unitUpgradeCost(rifle, index + 1))
      .reduce((sum, price) => sum + price, 0);
    assert.deepEqual(computeBulkUnitUpgrade(rifle, 1, cost, 10), { levels: 10, cost, canAfford: true });
    setState({ gold: cost - 1 });
    getState().setBuyMode(10);
    assert.equal(getState().upgradeUnit(rifle.id), false);
    assert.equal(getState().gold, cost - 1);
    getState().setBuyMode('max');
    assert.equal(getState().upgradeUnit(rifle.id), true);
    assert.equal(getState().units.rifleman.level, 10);
    assert.equal(getState().gold, unitUpgradeCost(rifle, 10) - 1);
    assert.equal(getState().upgradeUnit(rifle.id), false);
  });

  test('rifle traits stack at 10, 25 and 50, not a level early', () => {
    const attack = (level: number) => unitAttack(rifle, unitAtLevel(rifle.id, level), combatStats(getState().talentLevels));
    assert.equal(attack(9).pellets, 1);
    assert.equal(attack(10).pellets, 2);
    assert.equal(attack(24).pierce, 0);
    assert.equal(attack(25).pierce, 1);
    assert.equal(attack(49).critChance, 0);
    const elite = attack(50);
    assert.deepEqual([elite.pellets, elite.pierce, elite.critChance], [2, 1, 0.15]);
  });

  test('the other four squads gain their signature effects precisely at 10, 25 and 50', () => {
    const attack = (id: string, level: number) => {
      const def = UNIT_DEFS.find(unit => unit.id === id)!;
      const unit = unitAtLevel(id, level);
      const result = unitAttack(def, unit, combatStats(getState().talentLevels));
      return { ...result, base: unitDamage(def, level, unit.stars) };
    };
    for (const offset of [-1, 0]) {
      const active = offset === 0;
      assert.equal(attack('shotgunner', 10 + offset).pellets, active ? 6 : 4);
      assert.equal(attack('shotgunner', 25 + offset).knockback, 38 * (active ? 1.4 : 1));
      assert.equal(attack('shotgunner', 50 + offset).splash, active ? 36 : 24);
      assert.equal(attack('frostmage', 10 + offset).slowMs, active ? 3500 : 2200);
      assert.equal(attack('frostmage', 25 + offset).splash, 68 * (active ? 1.3 : 1));
      assert.equal(attack('rocket', 10 + offset).splash, active ? 120 : 96);
      assert.equal(attack('rocket', 25 + offset).corrosion, active ? 1.25 : 1);
      assert.equal(attack('sniper', 10 + offset).pierce, active ? 2 : 0);
      assert.equal(attack('sniper', 25 + offset).execute, active ? 1.8 : 1);
      assert.equal(attack('sniper', 50 + offset).healEvery, active ? 15 : 0);
      for (const [id, scale] of Object.entries({ shotgunner: 1.3, frostmage: 1.45, rocket: 1.55 })) {
        const { damage, base } = attack(id, 50 + offset);
        assert.equal(damage, Math.round(base * (active ? scale : 1)));
      }
    }
  });
});

describe('combat visuals', () => {
  test.each([
    [1, 1], [9, 1], [10, 2], [24, 2], [25, 3], [49, 3], [50, 4], [120, 4],
  ])('level %i uses projectile tier %i', (level, tier) => {
    assert.equal(getProjectileVisualTier(level), tier);
  });

  test('every active skill and hero buff has a bracketed callout and a hex color', () => {
    const ids = [...ACTIVE_SKILLS, ...HERO_BUFF_SKILLS].map(skill => skill.id);
    assert.sameMembers(Object.keys(SKILL_CALLOUTS), ids);
    const names = {
      missile: '导弹齐射', lightning: '连锁闪电', barrage: '火力覆盖',
      yanxiong: '狂熊震撼弹', laosi: '老司极速倾泻', laopeng: '老彭冰霜领域',
    };
    for (const id of ids) {
      const { text, color } = SKILL_CALLOUTS[id];
      assert.equal(text, `【${names[id]}】`, id);
      assert.match(color, /^#[0-9a-f]{6}$/i, id);
    }
  });

  test('only successful casts notify the scene, once per skill or buff', () => {
    const events: string[] = [];
    getState().registerEngine({ onSkill: id => events.push(id), onHeroBuff: id => events.push(id) });
    for (const { id } of ACTIVE_SKILLS) {
      getState().castSkill(id);
      getState().castSkill(id);
    }
    for (const { id } of HERO_BUFF_SKILLS) {
      getState().castHeroBuff(id);
      getState().castHeroBuff(id);
    }
    assert.deepEqual(events, [...ACTIVE_SKILLS, ...HERO_BUFF_SKILLS].map(skill => skill.id));
  });
});

describe('Z26 skill rune evolutions', () => {
  test('all six skills unlock exactly two permanent, cumulative breakthroughs', () => {
    const names = {
      missile: ['集束分裂', '核爆破盾'], lightning: ['超导链式', '雷暴充能'], barrage: ['穿甲齐射', '轨道天罚'],
      yanxiong: ['震荡余波', '狂熊战吼'], laosi: ['超频弹链', '无限弹匣'], laopeng: ['深度霜冻', '极寒易伤'],
    };
    assert.lengthOf(SKILL_RUNES, 12);
    for (const { id } of [...ACTIVE_SKILLS, ...HERO_BUFF_SKILLS]) {
      const all = getUnlockedSkillRunes(id, MAX_SKILL_LEVEL);
      assert.deepEqual(all.map(rune => rune.level), [3, 6]);
      assert.deepEqual(all.map(rune => rune.name), names[id]);
      assert.isTrue(all.every(rune => !!rune.description));
      for (const level of [1, 2, 3, 5, 6, MAX_SKILL_LEVEL]) {
        assert.deepEqual(getUnlockedSkillRunes(id, level), all.slice(0, level < 3 ? 0 : level < 6 ? 1 : 2), `${id} Lv.${level}`);
      }
    }
  });

  test('rune modifiers evolve the actual missile, chain, barrage and crowd control parameters', () => {
    const modifiers = (level: number) => getSkillRuneModifiers(
      { missile: level, lightning: level, barrage: level }, { yanxiong: level, laosi: level, laopeng: level });
    const base = modifiers(2);
    const first = modifiers(3);
    const final = modifiers(6);
    assert.equal(first.missile.shots, base.missile.shots + 2);
    assert.equal(first.missile.radius, base.missile.radius * 1.25);
    assert.deepEqual(final.missile, { ...first.missile, heavyMultiplier: 1.4, burnMs: 3000, burnRatio: 0.6 });
    assert.deepEqual(first.lightning, { ...base.lightning, targets: base.lightning.targets + 3, slowMs: 1000 });
    assert.deepEqual(final.lightning, { ...first.lightning, bossHits: 2, energy: 6 });
    assert.deepEqual(first.barrage, { ...base.barrage, pierceShield: true, critBonus: 0.25 });
    assert.isAbove(final.barrage.waves, first.barrage.waves);
    assert.isAbove(final.barrage.knockback, first.barrage.knockback);
    assert.isAbove(first.yanxiong.push, 0);
    assert.equal(first.laopeng.freezeMs, 1200);
  });

  test.each([2, 3, 5, 6])('Lv.%i casts apply only unlocked effects and expire on the combat clock', level => {
    setState({ heroBuffLevels: { yanxiong: level, laosi: level, laopeng: level } });
    const stats = () => combatStats(getState().talentLevels, getState().activeBuffs, [], getState().getCombatTime());
    const base = stats();
    const baseDps = getState().getTotalDps();
    for (const def of HERO_BUFF_SKILLS) {
      assert.isTrue(getState().castHeroBuff(def.id));
      const buff = getState().activeBuffs.find(item => item.id === def.id)!;
      assert.equal(buff.expiresAt - Date.now(), (def.durationSec + level - 1 + (level >= 3 ? 2 : 0)) * 1000);
      if (def.id === 'laopeng') assert.equal(buff.runes?.vulnerability, level >= 6 ? 1.2 : 1);
    }
    assert.closeTo(stats().damage, base.damage * 2.2 * (level >= 6 ? 1.2 : 1), 1e-9);
    assert.closeTo(stats().rate, base.rate * 2 * (level >= 6 ? 1.2 : 1), 1e-9);
    assert.closeTo(stats().critChance, base.critChance + (level >= 3 ? 0.12 : 0), 1e-9);
    assert.isAbove(getState().getTotalDps(), baseDps);
    vi.advanceTimersByTime(30_000);
    assert.deepEqual(stats(), base);
    assert.equal(getState().getTotalDps(), baseDps);
  });

  test('lightning charge is per successful cast, capped, and isolated from other skills', () => {
    setState({ skillLevels: { missile: 6, lightning: 5, barrage: 6 }, gems: 100 });
    assert.isTrue(getState().castSkill('lightning'));
    assert.equal(getState().ultimateEnergy, 10);
    getState().upgradeSkill('lightning');
    vi.advanceTimersByTime(21_000);
    assert.isTrue(getState().castSkill('lightning'));
    assert.isFalse(getState().castSkill('lightning'));
    assert.equal(getState().ultimateEnergy, 26);
    getState().castSkill('missile');
    assert.equal(getState().ultimateEnergy, 36);
    vi.advanceTimersByTime(21_000);
    setState({ ultimateEnergy: 93 });
    getState().castSkill('lightning');
    assert.equal(getState().ultimateEnergy, ULTIMATE_MAX_ENERGY);
  });
});

describe('Z26 combat scene', () => {
  function arena(level: number, positions: number[]) {
    const scene = new ZombieTowerScene();
    const pending: (() => void)[] = [];
    const zombies = positions.map(left => ({
      x: left, y: 381, kind: 'normal', isBoss: false, alive: true, hp: 10000, maxHp: 10000,
      slowUntil: 0, frozenUntil: 0, burnUntil: 0, chillUntil: 0, sprite: { anims: { pause: vi.fn() } },
    }));
    Object.assign(scene, {
      zombies, time: { now: 0 }, scheduleSkill: (_delay: number, action: () => void) => pending.push(action),
      showDamage: vi.fn(), showCallout: vi.fn(), playAlongLane: vi.fn(), playSkillFx: vi.fn(), spawnBlast: vi.fn(),
    });
    setState({
      seenStoryIds: ['ch1'], graphicsQuality: 'smooth', getTotalDps: () => 100,
      skillLevels: { missile: level, lightning: level, barrage: level },
      heroBuffLevels: { yanxiong: level, laosi: level, laopeng: level },
      engine: {
        onSkill: id => scene['executeActiveSkill'](id), onHeroBuff: id => scene['showHeroBuff'](id),
        onWallAegis: () => scene['activateWallAegis'](),
      },
    });
    return { scene, zombies, pending };
  }

  test('Z30 live DPS counts actual damage from all sources and ages out bursts independently', () => {
    const { scene, zombies } = arena(1, [150, 200, 250]);
    Object.assign(scene, { removeZombie: vi.fn(), spawnPopup: vi.fn() });
    Object.assign(zombies[2], { hp: 150, gold: 1, kind: 'walker' });
    scene['hitZombie'](scene['zombies'][0], 'rifleman', 300, 0, 0, 'normal', true);
    scene['hitZombie'](scene['zombies'][1], 'skill', 450, 0);
    scene['hitZombie'](scene['zombies'][2], 'teslaGrid', 900, 0);
    scene['updateLiveDps'](1);
    assert.equal(getState().liveDps, 300);
    assert.notProperty(JSON.parse(exportGame(getState())), 'liveDps');
    scene['hitZombie'](scene['zombies'][1], 'ultimate', 600, 0);
    scene['updateLiveDps'](1);
    assert.equal(getState().liveDps, 500);
    scene['updateLiveDps'](1);
    assert.equal(getState().liveDps, 200);
    scene['updateLiveDps'](1);
    assert.equal(getState().liveDps, 0);
  });

  test('Z30 live DPS resets on stage changes, trial entry and exit, and prestige', () => {
    const { scene } = arena(1, [150]);
    setState({ highestStageIndex: 8, stageIndex: 7, autoPickChips: true });
    scene['hitZombie'](scene['zombies'][0], 'skill', 900, 0);
    scene['updateLiveDps'](0.25);
    assert.equal(getState().liveDps, 300);
    getState().advanceStage();
    assert.equal(getState().liveDps, 0);
    scene['beginWave'](0);
    scene['updateLiveDps'](0.25);
    assert.equal(getState().liveDps, 0);
    setState({ liveDps: 250 });
    assert.isTrue(getState().startDpsTrial());
    assert.equal(getState().liveDps, 0);
    const trial = new ZombieTowerScene({});
    Object.assign(trial, { showDamage: vi.fn() });
    trial['hitZombie']({ ...scene['zombies'][0], hp: Infinity }, 'skill', 450, 0);
    trial['updateLiveDps'](0.25);
    assert.equal(getState().liveDps, 150);
    getState().exitDpsTrial();
    assert.equal(getState().liveDps, 0);
    setState({ liveDps: 200 });
    assert.isTrue(getState().executePrestige());
    assert.equal(getState().liveDps, 0);
  });

  test('cluster missiles reach the enlarged radius, hit shields three times and burn for three seconds', () => {
    const { scene, zombies, pending } = arena(6, [160, 280, 300]);
    zombies[0].kind = 'shield';
    getState().castSkill('missile');
    assert.lengthOf(pending, 2);
    assert.equal(zombies[1].hp, 10000 - 480);
    assert.equal(zombies[2].hp, 10000);
    pending.forEach(action => action());
    const target = scene['zombies'][0];
    assert.equal(target.hp, 10000 - 3 * 672);
    assert.equal(target.burnUntil, 3000);
    for (let time = 250; time <= 3000; time += 250) scene['tickBurns'](target, time);
    assert.equal(target.hp, 10000 - 3 * (672 + Math.round(672 * 0.6)));
  });

  test('chain selects eleven distinct targets, hitting the boss twice with a one-second slow', () => {
    const { zombies } = arena(6, Array.from({ length: 12 }, (_, index) => 160 + 10 * index));
    Object.assign(zombies[11], { kind: 'boss', isBoss: true });
    getState().castSkill('lightning');
    assert.equal(zombies.filter(target => target.slowUntil === 1000).length, 11);
    assert.equal(zombies[10].hp, 10000);
    assert.equal(zombies[11].hp, 10000 - 2 * 360);
    assert.equal(getState().ultimateEnergy, 16);
  });

  test('orbital barrage pierces shield armor, crits and pushes harder for fifteen waves', () => {
    const { zombies, pending } = arena(6, [185]);
    zombies[0].kind = 'shield';
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
    getState().castSkill('barrage');
    assert.lengthOf(pending, 15);
    pending[0]();
    assert.equal(zombies[0].hp, 10000 - 320 * 2);
    assert.equal(zombies[0].x, 185 + 150 * 0.65);
  });

  test('frost excludes bosses from freeze but amplifies hits; wall and hero pulses have distinct reach', () => {
    const { scene, zombies } = arena(6, [274, 275]);
    Object.assign(zombies[1], { kind: 'boss', isBoss: true });
    getState().castHeroBuff('laopeng');
    assert.deepEqual(zombies.map(target => target.frozenUntil), [1200, 0]);
    const hit = () => scene['hitZombie'](scene['zombies'][1], 'skill', 100, 0, 0);
    assert.equal(hit(), 120);
    getState().damageBreach(getState().breachHp - 5);
    assert.isAbove(zombies[0].x, 274);
    assert.equal(zombies[1].x, 275);
    getState().castHeroBuff('yanxiong');
    assert.isAbove(zombies[1].x, 275);
    vi.advanceTimersByTime(22_000);
    assert.equal(hit(), 100);
  });
});

describe('Z26 emergency wall aegis', () => {
  test('protects for exactly four seconds, once across all subwaves, then rearms next stage', () => {
    const onWallAegis = vi.fn();
    getState().registerEngine({ onWallAegis });
    getState().damageBreach(getState().breachMaxHp - 6);
    assert.equal(onWallAegis.mock.calls.length, 0);
    getState().damageBreach();
    assert.equal(getState().breachHp, 5);
    assert.equal(getState().wallAegisUntil, Date.now() + 4000);
    assert.equal(getState().notices[0].event, 'aegis');
    getState().setWaveProgress(2, 20);
    getState().damageBreach(5);
    vi.advanceTimersByTime(3999);
    getState().damageBreach(2);
    assert.equal(getState().breachHp, 5);
    vi.advanceTimersByTime(1);
    getState().damageBreach();
    assert.equal(getState().breachHp, 4);
    getState().restoreBreach(2);
    getState().damageBreach(2);
    assert.equal(onWallAegis.mock.calls.length, 1);
    getState().advanceStage();
    assert.equal(getState().wallAegisUntil, 0);
    getState().damageBreach(getState().breachHp - 3);
    assert.equal(onWallAegis.mock.calls.length, 2);
    assert.equal(getState().breachHp, 3);
  });

  test('resets active shields on endless waves, retries and prestige, never firing in trials', () => {
    setState({ stageIndex: lastStage, highestStageIndex: lastStage, endlessUnlocked: true, advisorEnabled: false });
    getState().enterEndless();
    getState().damageBreach(getState().breachHp - 2);
    assert.isAbove(getState().wallAegisUntil, Date.now());
    assert.isEmpty(getState().notices);
    getState().advanceStage();
    assert.equal(getState().endlessWave, 2);
    assert.equal(getState().wallAegisUntil, 0);
    getState().damageBreach();
    assert.isAbove(getState().wallAegisUntil, Date.now());
    getState().restartGame();
    assert.equal(getState().wallAegisUntil, 0);
    assert.isTrue(getState().startDpsTrial());
    getState().damageBreach(getState().breachHp - 4);
    assert.equal(getState().wallAegisUntil, 0);
    getState().exitDpsTrial();
    getState().damageBreach(getState().breachHp - 4);
    assert.isAbove(getState().wallAegisUntil, Date.now());
    assert.isTrue(getState().executePrestige());
    assert.equal(getState().wallAegisUntil, 0);
  });
});

describe('skills, talents and defense', () => {
  test('Z32 breaks talent ties in definition order, then buys the cheapest affordable upgrade', () => {
    const talentLevels = { ...getState().talentLevels, critDamage: 1, knockback: 1, goldBonus: 1 };
    setState({ talentLevels, gold: 340, gems: 13, breachHp: 17 });
    const { upgradeCheapestTalent } = getState();
    assert.isTrue(upgradeCheapestTalent());
    assert.deepEqual(getState().talentLevels, { ...talentLevels, critChance: 1 });
    assert.isTrue(upgradeCheapestTalent());
    const saved = loadGame();
    assert.deepEqual(saved.talentLevels, { ...talentLevels, critChance: 1, fireRate: 1 });
    assert.deepEqual([saved.gold, saved.gems], [340, 3]);

    assert.isTrue(upgradeCheapestTalent());
    assert.deepEqual(loadGame().talentLevels, { ...saved.talentLevels, wallArmor: 1 });
    const { gold, gems, breachHp, breachMaxHp } = getState();
    assert.deepEqual([gold, gems, breachHp, breachMaxHp], [140, 3, 19, 22]);
  });

  test('Z32 spends nothing when talents are unaffordable or maxed', () => {
    setState({ gold: 199, gems: 4 });
    const short = getState();
    assert.isFalse(short.upgradeCheapestTalent());
    assert.strictEqual(getState(), short);
    const talentLevels = { ...short.talentLevels };
    for (const { id } of TALENT_DEFS) talentLevels[id] = MAX_TALENT_LEVEL;
    setState({ talentLevels, gold: 100000, gems: 1000 });
    const capped = getState();
    assert.isFalse(capped.upgradeCheapestTalent());
    assert.strictEqual(getState(), capped);
  });

  test('critical defense alerts preempt routine notices and respect the advisor setting', () => {
    getState().broadcast('daily');
    getState().broadcast('daily');
    assert.deepEqual(getState().notices.map(notice => notice.event), ['daily']);
    getState().damageBreach(getState().breachMaxHp - 6);
    assert.deepEqual(getState().notices.map(notice => notice.event), ['critical']);
    getState().setSettings({ advisorEnabled: false });
    assert.isFalse(loadGame().advisorEnabled);
    getState().broadcast('incoming');
    assert.deepEqual(getState().notices, []);
  });

  test('upgrades skills and hero buffs separately and prevents immediate recasts', () => {
    const { gems } = getState();
    getState().upgradeSkill('missile');
    getState().upgradeSkill('laosi');
    assert.equal(getState().skillLevels.missile, 2);
    assert.equal(getState().heroBuffLevels.laosi, 2);
    assert.equal(getState().gems, gems - 12);
    assert.equal(getState().castSkill('missile'), true);
    assert.equal(getState().castSkill('missile'), false);
    const dps = getState().getTotalDps();
    assert.equal(getState().castHeroBuff('laosi'), true);
    assert.equal(getState().castHeroBuff('laosi'), false);
    assert.ok(getState().getTotalDps() > dps);
  });

  test('armor preserves missing HP and capped upgrades spend nothing', () => {
    setState({ gold: 10000, gems: 1000 });
    getState().damageBreach(3);
    getState().upgradeTalent('wallArmor');
    assert.equal(getState().breachMaxHp, 22);
    assert.equal(getState().breachHp, 19);
    assert.equal(getState().gold, 9800);
    setState({
      wallLevel: MAX_WALL_LEVEL,
      skillLevels: { ...getState().skillLevels, missile: MAX_SKILL_LEVEL },
      talentLevels: { ...getState().talentLevels, fireRate: MAX_TALENT_LEVEL },
    });
    assert.equal(getState().upgradeWall(), false);
    getState().upgradeSkill('missile');
    getState().upgradeTalent('fireRate');
    assert.equal(getState().gold, 9800);
    assert.equal(getState().gems, 1000);
  });
});

describe('defense facilities', () => {
  test('base prices and combat thresholds match the facility specifications', () => {
    const prices = { teslaGrid: 260, sentryTurret: 420, repairDrone: 680 };
    for (const def of FACILITY_DEFS) {
      assert.equal(facilityUpgradeCost(def, 0), prices[def.id]);
      for (let level = 1; level < def.maxLevel; level++) {
        assert.isAbove(facilityUpgradeCost(def, level), facilityUpgradeCost(def, level - 1));
      }
    }
    for (const [level, targets, zapInterval, shotsPerSecond, repairInterval, repairHp] of [
      [1, 2, 2.48, 2.15, 16.9, 1], [6, 4, 1.88, 3.9, 11.4, 2], [10, 5, 1.4, 5.3, 7, 2],
    ]) {
      const grid = getFacilityStats('teslaGrid', level);
      assert.equal(grid.targets, targets);
      assert.equal(grid.interval, zapInterval);
      assert.equal(grid.slowMs, 700);
      assert.equal(getFacilityStats('sentryTurret', level).shotsPerSecond, shotsPerSecond);
      assert.deepEqual(getFacilityStats('repairDrone', level), { interval: repairInterval, repairHp });
    }
  });

  test('locked facilities have no effects and offensive damage scales with level', () => {
    assert.deepEqual(getFacilityStats('teslaGrid', 0), { targets: 0, interval: 0, damage: 0, slowMs: 0 });
    assert.deepEqual(getFacilityStats('sentryTurret', 0), { shotsPerSecond: 0, damage: 0 });
    assert.deepEqual(getFacilityStats('repairDrone', 0), { interval: 0, repairHp: 0 });
    for (let level = 1; level <= MAX_FACILITY_LEVEL; level++) {
      assert.equal(getFacilityStats('teslaGrid', level).damage, 30 + 18 * level);
      assert.equal(getFacilityStats('sentryTurret', level).damage, 8 + 5 * level);
      assert.equal(getFacilityStats('repairDrone', level).repairHp, level >= 6 ? 2 : 1);
    }
  });

  for (const def of FACILITY_DEFS) {
    test(`${def.id} charges gold and autosaves one level at a time up to the cap`, () => {
      const { upgradeFacility, gems } = getState();
      assert.equal(def.maxLevel, 10);
      assert.equal(facilityUpgradeCost(def, 0), def.unlockCost);
      setState({ gold: def.unlockCost - 1, buyMode: 'max' });
      const before = getState();
      assert.isFalse(upgradeFacility(def.id));
      assert.strictEqual(getState(), before);
      setState({ gold: 1_000_000 });
      for (let level = 0; level < def.maxLevel; level++) {
        const { gold, facilityLevels } = getState();
        const cost = facilityUpgradeCost(def, level);
        assert.isAbove(cost, 0);
        assert.isTrue(upgradeFacility(def.id));
        assert.equal(getState().gold, gold - cost);
        assert.deepEqual(getState().facilityLevels, { ...facilityLevels, [def.id]: level + 1 });
        assert.equal(loadGame().facilityLevels[def.id], level + 1);
      }
      assert.equal(facilityUpgradeCost(def, def.maxLevel), Infinity);
      const capped = getState();
      assert.isFalse(upgradeFacility(def.id));
      assert.strictEqual(getState(), capped);
      assert.equal(capped.gems, gems);
      getState().restartGame();
      assert.equal(getState().facilityLevels[def.id], def.maxLevel);
    });
  }

  test('loads and imports legacy saves with all facilities locked', () => {
    const progress = { ...newGame(), gold: 987 };
    assert.deepEqual(progress.facilityLevels, { teslaGrid: 0, sentryTurret: 0, repairDrone: 0 });
    const legacy = JSON.parse(exportGame(progress));
    delete legacy.facilityLevels;
    const json = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY, json);
    assert.deepEqual(loadGame(), { ...progress, savedAt: legacy.savedAt });
    assert.deepEqual(importGame(json), progress);
  });

  test('normalizes invalid local levels but rejects malformed imports', () => {
    const saved = JSON.parse(exportGame(newGame()));
    for (const teslaGrid of [-1, 1.5, MAX_FACILITY_LEVEL + 1, '1']) {
      const json = JSON.stringify({ ...saved, facilityLevels: { teslaGrid, sentryTurret: 2, repairDrone: 3 } });
      localStorage.setItem(SAVE_KEY, json);
      assert.deepEqual(loadGame().facilityLevels, { teslaGrid: 0, sentryTurret: 2, repairDrone: 3 });
      assert.isNull(importGame(json));
    }
    for (const facilityLevels of [null, { teslaGrid: 1 }, { ...saved.facilityLevels, unknown: 1 }]) {
      assert.isNull(importGame(JSON.stringify({ ...saved, facilityLevels })));
    }
  });

  test('round-trips offensive damage alongside units but never credits repair', () => {
    const facilityLevels = { teslaGrid: 2, sentryTurret: 3, repairDrone: 4 };
    setState({ facilityLevels });
    const runDamageLog = { rifleman: 8, teslaGrid: 66, sentryTurret: 23 };
    getState().addUnitDamage(runDamageLog);
    getState().save();
    assert.deepEqual(loadGame().facilityLevels, facilityLevels);
    assert.deepEqual(loadGame().runDamageLog, runDamageLog);
    const saved = exportGame(getState());
    const restored = importGame(saved);
    assert.deepEqual(restored?.facilityLevels, facilityLevels);
    assert.deepEqual(restored?.runDamageLog, runDamageLog);
    const invalid = JSON.stringify({ ...JSON.parse(saved), runDamageLog: { ...runDamageLog, repairDrone: 1 } });
    localStorage.setItem(SAVE_KEY, invalid);
    assert.deepEqual(loadGame().runDamageLog, runDamageLog);
    assert.isNull(importGame(invalid));
  });

  test('repairs one or two HP without overhealing or reviving a defeated wall', () => {
    const { damageBreach, restoreBreach, breachMaxHp } = getState();
    damageBreach(4);
    for (const amount of [0, -1, 1.5, NaN, Infinity]) restoreBreach(amount);
    assert.equal(getState().breachHp, breachMaxHp - 4);
    restoreBreach();
    assert.equal(getState().breachHp, breachMaxHp - 3);
    restoreBreach(2);
    assert.equal(getState().breachHp, breachMaxHp - 1);
    restoreBreach(2);
    assert.equal(getState().breachHp, breachMaxHp);
    damageBreach(breachMaxHp);
    restoreBreach(2);
    assert.equal(getState().breachHp, 0);
    assert.isTrue(getState().gameOver);
  });
});

describe('Z20 boss abilities', () => {
  test('each chapter has a distinct ability with player guidance and a positive cooldown', () => {
    assert.deepEqual(BOSS_ABILITIES.map(ability => ability.id), BOSS_DEFS.map(boss => boss.id));
    assert.deepEqual(BOSS_ABILITIES.map(({ name, cooldownMs }) => [name, cooldownMs]), [
      ['钢铁冲锋', 9000], ['潮汐召唤', 10000], ['熔岩陨石', 8500], ['寒霜护盾', 11000],
    ]);
    BOSS_ABILITIES.forEach((ability, chapter) => {
      assert.deepEqual(getBossAbility(chapter), ability);
      for (const field of ['name', 'icon', 'description', 'counterplay'] as const) {
        assert.isNotEmpty(ability[field].trim(), `${ability.id} ${field}`);
      }
    });
  });

  test('campaign bosses use their chapter ability and endless bosses cycle back to chapter one', () => {
    for (let stage = 0; stage <= lastStage; stage++) {
      const wave = battleWave(stage, 4, 0);
      assert.isTrue(wave.boss);
      assert.equal(getBossAbility(wave.chapter).id, BOSS_DEFS[Math.floor(stage / 4)].id);
    }
    ['ch1', 'ch2', 'ch3', 'ch4', 'ch1'].forEach((id, index) => {
      const wave = battleWave(lastStage, 0, (index + 1) * 5);
      assert.isTrue(wave.boss);
      assert.equal(getBossAbility(wave.chapter).id, id);
    });
  });

  test.each([
    { effect: 'heal', compute: (hp: number) => computeBossHealAmount(hp, false), perTenThousand: 350 },
    { effect: 'frost/burn suppressed heal', compute: (hp: number) => computeBossHealAmount(hp, true), perTenThousand: 175 },
    { effect: 'shield', compute: computeBossShieldHp, perTenThousand: 1400 },
  ])('$effect scales with max HP, rounds to the nearest integer and never goes negative', ({ compute, perTenThousand }) => {
    assert.equal(compute(-1000), 0);
    assert.equal(compute(0), 0);
    assert.equal(compute(10_000), perTenThousand);
    for (const maxHp of [1, 7, 11, 49, 51, 99, 1234, 20_000]) {
      assert.equal(compute(maxHp), Math.round(maxHp * perTenThousand / 10_000), `max HP ${maxHp}`);
    }
  });

  test('frost armor reduces HP damage by 35% until broken, applying shatter damage only once', () => {
    const first = resolveBossShieldHit(1000, computeBossShieldHp(1000), 100);
    assert.deepEqual(first, { damage: 65, shieldHp: 40 });
    const broken = resolveBossShieldHit(1000, first.shieldHp, 50);
    assert.deepEqual(broken, { damage: 26 + 10 + 60, shieldHp: 0 });
    assert.deepEqual(resolveBossShieldHit(1000, broken.shieldHp, 50), { damage: 50, shieldHp: 0 });
  });

  const shielded = {
    chapter: 3, name: BOSS_DEFS[3].name, hp: 500, maxHp: 1000, enraged: false,
    phase: 'shielded', shieldHp: 140,
  } as const;

  test.each([
    { mode: 'campaign', stageIndex: lastStage - 1, endlessWave: 0, waveIndex: 4 },
    { mode: 'endless', stageIndex: lastStage, endlessWave: 20, waveIndex: 0 },
  ])('$mode advancement clears the boss HUD', ({ stageIndex, endlessWave, waveIndex }) => {
    setState({ stageIndex, highestStageIndex: lastStage, endlessUnlocked: true, endlessWave, waveIndex });
    getState().setBossHud(shielded);
    assert.deepEqual(getState().bossHud, shielded);
    getState().advanceStage();
    assert.equal(getState().stageIndex, lastStage);
    assert.equal(getState().endlessWave, endlessWave ? 21 : 0);
    assert.isUndefined(getState().bossHud);
  });

  test.each([
    shielded,
    { ...shielded, chapter: 0, name: BOSS_DEFS[0].name, phase: 'charging', shieldHp: 0 } as const,
  ])('teleport clears $phase and the boss cut-in', hud => {
    setState({ stageIndex: hud.chapter * 4, highestStageIndex: lastStage, waveIndex: 4 });
    getState().encounterBoss(hud.chapter);
    getState().setBossHud(hud);
    assert.isDefined(getState().bossCutIn);
    getState().teleport(4);
    assert.equal(getState().stageIndex, 4);
    assert.isUndefined(getState().bossHud);
    assert.isUndefined(getState().bossCutIn);
  });
});

describe('relics and boss codex', () => {
  test.each(['abacus', 'bowl', 'tome', 'bond', 'horn', 'star'] as const)('%s charges only the chosen currency up to level five', id => {
    const { upgradeRelic } = getState();
    setState({ relicShards: 0, gems: 14 });
    assert.isFalse(upgradeRelic(id, 'shards'));
    assert.isFalse(upgradeRelic(id, 'gems'));
    assert.deepEqual([getState().relicLevels[id], getState().relicShards, getState().gems], [0, 0, 14]);
    setState({ relicShards: 5, gems: 30 });
    assert.isTrue(upgradeRelic(id, 'gems'));
    assert.equal(getState().relicLevels[id], 1);
    for (let level = 2; level <= 5; level++) assert.isTrue(upgradeRelic(id, 'shards'));
    assert.isFalse(upgradeRelic(id, 'shards'));
    assert.isFalse(upgradeRelic(id, 'gems'));
    const { relicLevels, relicShards, gems } = getState();
    assert.deepEqual([relicLevels[id], relicShards, gems], [5, 1, 15]);
  });

  test('abacus boosts gold and bowl raises both defense and stage repair', () => {
    const { talentLevels, relicLevels } = getState();
    const levels = { ...relicLevels, abacus: 2, bowl: 3 };
    assert.equal(goldMultiplier(talentLevels, levels), 1.24);
    assert.equal(maxBreach(talentLevels, levels), 26);
    setState({ relicLevels: levels, breachHp: 10, breachMaxHp: 26 });
    assert.equal(getState().addGoldAndKill(100), 124);
    getState().advanceStage();
    assert.equal(getState().breachHp, 21);
  });

  test('tome adds crit and cuts cooldown, bond boosts damage and horn boosts fire rate', () => {
    const { talentLevels, relicLevels } = getState();
    const levels = { ...relicLevels, tome: 5, bond: 4, horn: 2 };
    const baseDps = getState().getTotalDps();
    setState({ relicLevels: levels });
    assert.isAbove(getState().getTotalDps(), baseDps);
    assert.isTrue(getState().castSkill('missile'));
    assert.equal(getState().skillCooldowns.missile, Date.now() + 9600);
    const stats = combatStats(talentLevels, [], [], Date.now(), levels);
    assert.equal(stats.critChance, 0.15);
    assert.equal(skillCooldown(ACTIVE_SKILLS[0], 1, levels), 9.6);
    assert.equal(stats.damage, 1.4);
    assert.equal(stats.rate, 1.1);
  });

  test('horn extends the combo deadline and timer by 800 ms per level', () => {
    setState({ relicLevels: { ...getState().relicLevels, horn: 2 } });
    getState().addGoldAndKill(100);
    assert.equal(getState().comboExpiresAt, Date.now() + 6100);
    vi.advanceTimersByTime(6099);
    assert.equal(getState().comboCount, 1);
    vi.advanceTimersByTime(1);
    assert.equal(getState().comboCount, 0);
  });

  test('star boosts only bosses and elites', () => {
    const levels = { ...getState().relicLevels, star: 3 };
    for (const kind of ['boss', 'brute', 'shield']) assert.equal(targetDamage(100, kind, levels), 145, kind);
    assert.equal(targetDamage(100, 'walker', levels), 100);
  });

  test.each([
    { stageIndex: 8, endlessWave: 0, chapter: 2, id: 'ch3' },
    { stageIndex: lastStage, endlessWave: 10, chapter: 1, id: 'ch2' },
  ] as const)('$id grants a shard per defeat and one codex reward', ({ stageIndex, endlessWave, chapter, id }) => {
    setState({
      stageIndex, highestStageIndex: stageIndex, waveIndex: 4, endlessUnlocked: !!endlessWave,
      endlessWave, bestEndlessWave: Math.max(0, endlessWave - 1),
    });
    const { encounterBoss, addGoldAndKill, claimBossCodex } = getState();
    encounterBoss(chapter);
    assert.deepEqual(getState().encounteredBosses, [id]);
    addGoldAndKill(100);
    assert.isFalse(claimBossCodex(id));
    assert.equal(getState().relicShards, 0);
    addGoldAndKill(100, true, true);
    const { gems } = getState();
    assert.equal(getState().relicShards, 1);
    assert.isTrue(claimBossCodex(id));
    addGoldAndKill(100, true, true);
    assert.isFalse(claimBossCodex(id));
    assert.equal(getState().gems, gems + 8);
    assert.equal(getState().relicShards, 2);
    assert.deepEqual(getState().bossDefeatCounts, { ...newGame().bossDefeatCounts, [id]: 2 });
    assert.deepEqual(getState().claimedBossCodex, [id]);
    assert.isTrue(getState().upgradeRelic('bowl', 'shards'));
    assert.equal(getState().breachMaxHp, 22);
    assert.equal(getState().breachHp, 22);
    const saved = loadGame();
    assert.equal(saved.relicShards, 1);
    assert.equal(saved.relicLevels.bowl, 1);
    assert.deepEqual(saved.claimedBossCodex, [id]);
    assert.equal(saved.bossDefeatCounts[id], 2);
  });
});

describe('collection mastery', () => {
  const thresholds = [20, 40, 60, 80, 100];
  const total = UNIT_DEFS.length + FACILITY_DEFS.length + RELIC_DEFS.length + BOSS_DEFS.length
    + STORY_COMICS.length + ACHIEVEMENT_DEFS.length;
  const percentage = (count: number) => Math.floor(100 * count / total);

  test('an empty collection starts at zero; a fresh game has the starter and the unseen intro', () => {
    const empty = newGame();
    empty.highestStageIndex = -1;
    for (const { id } of UNIT_DEFS) empty.units[id] = unitAtLevel(id, 0);
    const mastery = getCollectionMastery(empty);
    assert.deepEqual([mastery.collected, mastery.total, mastery.percent, mastery.attackPercent], [0, total, 0, 0]);
    assert.isTrue(mastery.tiers.every(tier => !tier.claimed && !tier.claimable));
    const fresh = getCollectionMastery(getState());
    assert.deepEqual([fresh.collected, fresh.total, fresh.percent], [2, total, percentage(2)]);
    assert.deepEqual(getState().seenStoryIds, []);
  });

  test('counts distinct unlocks, first defeats and claimed achievements at the 20% boundary', () => {
    const progress = newGame();
    progress.units[UNIT_DEFS[1].id] = unitAtLevel(UNIT_DEFS[1].id, 10);
    progress.facilityLevels = { teslaGrid: 3, sentryTurret: 1, repairDrone: 1 };
    progress.relicLevels.star = 2;
    progress.bossDefeatCounts.ch1 = 5;
    progress.encounteredBosses = ['ch1', 'ch2'];
    progress.totalKills = 100;
    setState(progress);
    const before = getCollectionMastery(getState());
    assert.deepEqual([before.collected, before.percent, before.tiers[0].claimable], [8, percentage(8), false]);
    assert.isFalse(getState().claimMasteryTier(20));
    assert.isTrue(getState().claimAchievement('kills-100'));
    const ready = getCollectionMastery(getState());
    assert.deepEqual([ready.collected, ready.percent, ready.attackPercent], [9, percentage(9), 0]);
    assert.deepEqual(ready.tiers.filter(tier => tier.claimable).map(tier => tier.percent), [20]);
    const { gems, relicShards, claimMasteryTier } = getState();
    assert.isFalse(claimMasteryTier(40));
    assert.isFalse(claimMasteryTier(10));
    setState({ offline: { seconds: 120, gold: 10, gems: 0, estimatedKills: 1 } });
    assert.isFalse(claimMasteryTier(20));
    setState({ offline: null });
    assert.isTrue(claimMasteryTier(20));
    assert.isFalse(claimMasteryTier(20));
    assert.deepEqual([getState().gems, getState().relicShards], [gems + 10, relicShards]);
    assert.deepEqual(loadGame().claimedMasteryTiers, [20]);
    assert.equal(getCollectionMastery(getState()).attackPercent, 5);
  });

  test('the ending completes all entries and each tier pays its advertised reward only once', () => {
    const progress = newGame();
    for (const { id } of UNIT_DEFS) progress.units[id] = unitAtLevel(id, 1);
    for (const { id } of FACILITY_DEFS) progress.facilityLevels[id] = 1;
    for (const { id } of RELIC_DEFS) progress.relicLevels[id] = 1;
    for (const { id } of BOSS_DEFS) progress.bossDefeatCounts[id] = 1;
    progress.claimedAchievements = ACHIEVEMENT_DEFS.map(def => def.id);
    progress.highestStageIndex = lastStage;
    setState(progress);
    assert.equal(getCollectionMastery(getState()).collected, total - 1);
    assert.isFalse(getState().claimMasteryTier(100));
    setState({ endlessUnlocked: true });
    const full = getCollectionMastery(getState());
    assert.deepEqual([full.collected, full.total, full.percent, full.attackPercent], [total, total, 100, 0]);
    assert.deepEqual(full.tiers.map(tier => tier.percent), thresholds);
    const baseDps = getState().getTotalDps();
    for (const { percent, gems, shards, claimed, claimable } of full.tiers) {
      const before = getState();
      assert.deepEqual([claimed, claimable], [false, true]);
      assert.deepEqual([gems, shards], percent === 100 ? [25, 1] : [10, 0]);
      assert.isTrue(before.claimMasteryTier(percent));
      assert.isFalse(getState().claimMasteryTier(percent));
      assert.equal(getState().gems, before.gems + gems);
      assert.equal(getState().relicShards, before.relicShards + shards);
    }
    const paid = getCollectionMastery(getState());
    assert.isTrue(paid.tiers.every(tier => tier.claimed && !tier.claimable));
    assert.equal(paid.attackPercent, 25);
    assert.isAbove(getState().getTotalDps(), baseDps);
    const restored = importGame(exportGame(getState()));
    assert.ok(restored);
    assert.deepEqual(restored.claimedMasteryTiers, thresholds);
    assert.isTrue(getState().restoreProgress(restored));
    assert.isFalse(getState().claimMasteryTier(100));
  });

  test('claimed tiers add five attack points each and multiply achievement and mutator damage', () => {
    const mutator = DAILY_MUTATORS.find(entry => entry.id === 'forge-fury');
    assert.ok(mutator);
    for (const count of [0, 1, 2, 5]) {
      const stats = combatStats(getState().talentLevels, [], ['kills-100'], Date.now(), undefined, [],
        undefined, undefined, mutator, thresholds.slice(0, count));
      assert.closeTo(stats.damage, 1.03 * 1.22 * (1 + count * 0.05), 1e-10);
    }
  });

  test('legacy saves default both fields; invalid values are cleaned locally and rejected on import', () => {
    const legacy = JSON.parse(exportGame(newGame()));
    delete legacy.claimedMasteryTiers;
    delete legacy.eliteKills;
    const json = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY, json);
    for (const progress of [loadGame(), importGame(json)]) {
      assert.ok(progress);
      assert.deepEqual(progress.claimedMasteryTiers, []);
      assert.equal(progress.eliteKills, 0);
    }
    for (const [invalid, expectedTiers] of [
      [{ claimedMasteryTiers: [20, 20] }, [20]],
      [{ claimedMasteryTiers: [30] }, []],
      [{ claimedMasteryTiers: ['20'] }, []],
      [{ eliteKills: -1 }, []],
      [{ eliteKills: 1.5 }, []],
    ] as const) {
      const malformed = JSON.stringify({ ...legacy, ...invalid });
      localStorage.setItem(SAVE_KEY, malformed);
      assert.isNull(importGame(malformed));
      const cleaned = loadGame();
      assert.deepEqual(cleaned.claimedMasteryTiers, [...expectedTiers]);
      assert.equal(cleaned.eliteKills, 0);
    }
  });
});

describe('elite waves', () => {
  test('campaign uses indices 1 and 2; endless counts every second non-boss wave', () => {
    assert.deepEqual([0, 1, 2, 3, 4].filter(index => isEliteWave(index, 0)), [1, 2]);
    const waves = Array.from({ length: 15 }, (_, index) => index + 1);
    assert.deepEqual(waves.filter(wave => isEliteWave(0, wave)), [2, 4, 7, 9, 12, 14]);
  });

  test('elite kills count separately from bosses and guarantee one gem per wave', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.2);
    const { addGoldAndKill, setWaveProgress, gems, gold } = getState();
    const point = { x: 120, y: 300 };
    setWaveProgress(1, 3);
    assert.equal(addGoldAndKill(50, true, false, point, true), 50);
    assert.equal(getState().gold, gold + 50);
    assert.equal(getState().gems, gems + 1);
    setWaveProgress(1, 2);
    addGoldAndKill(50, true, false, point, true);
    assert.equal(getState().gems, gems + 1);
    setWaveProgress(2, 3);
    addGoldAndKill(50, true, false, point, true);
    const state = getState();
    assert.equal(state.gems, gems + 2);
    assert.deepEqual([state.eliteKills, state.totalKills, state.runKills, state.questKills], [3, 3, 3, 3]);
    assert.deepEqual([state.bossKills, state.runBossKills, state.relicShards], [0, 0, 0]);
    assert.equal(state.dailyBountyProgress.kills, 3);
    assert.equal(loadGame().eliteKills, 3);
    assert.equal(importGame(exportGame(state))?.eliteKills, 3);
  });

  test('only actual elite kills roll a weapon below 20% and beam it at the kill point', () => {
    const point = { x: 120, y: 300 };
    const beam = vi.fn();
    const { registerEngine, setWaveProgress, addGoldAndKill, gems } = getState();
    registerEngine({ onWeaponDrop: beam });
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.1999);
    setWaveProgress(1, 3);
    addGoldAndKill(10, false, false, point, true);
    addGoldAndKill(10, true, false, point);
    assert.equal(getState().eliteKills, 0);
    assert.equal(getState().gems, gems);
    random.mockReturnValue(0.2);
    addGoldAndKill(10, true, false, point, true);
    assert.lengthOf(getState().weaponInventory, 0);
    assert.equal(beam.mock.calls.length, 0);
    setWaveProgress(2, 3);
    random.mockReturnValue(0.1999);
    addGoldAndKill(10, true, false, point, true);
    assert.lengthOf(getState().weaponInventory, 1);
    assert.equal(getState().weaponInventory[0].rarity, 'rare');
    assert.deepEqual(beam.mock.calls, [[getState().weaponInventory[0], point]]);
  });
});

describe('combat rewards', () => {
  test('airdrop gold has a floor, automatic collection pays half, and diamond bounds are inclusive', () => {
    const { gold, gems, openDrop } = getState();
    const random = vi.spyOn(Math, 'random').mockReturnValue(0);
    openDrop(false);
    assert.equal(getState().gold, gold + 120);
    openDrop(true);
    assert.equal(getState().gold, gold + 180);
    random.mockReturnValueOnce(0.5).mockReturnValueOnce(0);
    openDrop(false);
    assert.equal(getState().gems, gems + 3);
    random.mockReturnValueOnce(0.5).mockReturnValueOnce(0.999);
    openDrop(false);
    assert.equal(getState().gems, gems + 9);
  });

  test('airdrop overdrive stacks with hero fire rate and ends at fifteen seconds', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    const rate = () => combatStats(getState().talentLevels, getState().activeBuffs).rate;
    getState().openDrop(false);
    assert.equal(rate(), 1.6);
    vi.advanceTimersByTime(14999);
    getState().castHeroBuff('laosi');
    assert.equal(rate(), 3.2);
    vi.advanceTimersByTime(1);
    assert.equal(rate(), 2);
  });

  test.each([[20, 110], [50, 125], [100, 150]])('the %i-kill threshold pays the new tier immediately', (kills, gold) => {
    setState({ comboCount: kills - 1, comboExpiresAt: Date.now() + 1000 });
    assert.equal(getState().addGoldAndKill(100), gold);
    assert.equal(getState().notices[0]?.event, kills === 20 ? undefined : `combo${kills}`);
  });

  test('combo thresholds apply to kills, expire and reset on restart', () => {
    assert.deepEqual([19, 20, 49, 50, 99, 100].map(comboBonus), [0, 10, 10, 25, 25, 50]);
    setState({ comboCount: 19, comboExpiresAt: Date.now() + 4500 });
    const { gold } = getState();
    assert.equal(getState().addGoldAndKill(100, true, true), 110);
    assert.equal(getState().gold, gold + 110);
    assert.equal(getState().bossKills, 1);
    assert.equal(getState().addGoldAndKill(100, false), 100);
    assert.equal(getState().totalKills, 1);
    assert.equal(getState().comboCount, 20);
    vi.advanceTimersByTime(4499);
    assert.equal(getState().comboCount, 20);
    vi.advanceTimersByTime(1);
    assert.equal(getState().comboCount, 0);
    assert.equal(getState().addGoldAndKill(100), 100);
    assert.equal(getState().comboCount, 1);
    getState().restartGame();
    assert.equal(getState().comboCount, 0);
  });

  test('gold talent stacks with one doubling effect, not two', () => {
    setState({ gold: 200 });
    getState().upgradeTalent('goldBonus');
    assert.equal(getState().addGoldAndKill(100), 115);
    getState().activateGoldBoost();
    assert.equal(getState().castHeroBuff('laopeng'), true);
    assert.equal(getState().addGoldAndKill(100), 230);
  });
});

describe('daily bounties', () => {
  const targets = { kills: 120, casts: 4, upgrades: 6, drops: 1 };

  test('sets the four daily targets and their exact gold and gem rewards', () => {
    assert.sameDeepMembers(BOUNTIES.map(({ id, target, gold, gems }) => ({ id, target, gold, gems })), [
      { id: 'kills', target: 120, gold: 80, gems: 5 },
      { id: 'casts', target: 4, gold: 0, gems: 6 },
      { id: 'upgrades', target: 6, gold: 120, gems: 5 },
      { id: 'drops', target: 1, gold: 0, gems: 8 },
    ]);
  });

  test('counts only actual kills, with a defeated boss also completing drops', () => {
    setState({ dailyBountyProgress: { ...freshBounties().dailyBountyProgress, kills: 118 } });
    vi.spyOn(Math, 'random').mockReturnValue(0);
    getState().addGoldAndKill(100, false, true);
    getState().openDrop(true);
    getState().addGoldAndKill(1);
    assert.deepEqual(getState().dailyBountyProgress, { kills: 119, casts: 0, upgrades: 0, drops: 0 });
    assert.isFalse(getState().claimBounty('kills'));
    getState().addGoldAndKill(1, true, true);
    assert.deepEqual(getState().dailyBountyProgress, { kills: 120, casts: 0, upgrades: 0, drops: 1 });
    assert.isTrue(canClaimBounty(getState(), 'kills'));
    assert.isTrue(canClaimBounty(getState(), 'drops'));
  });

  test.each([0, 0.5, 0.99])('manual drop roll %s completes the bounty without a boss kill', roll => {
    vi.spyOn(Math, 'random').mockReturnValue(roll);
    getState().openDrop(false);
    assert.deepEqual(getState().dailyBountyProgress, { kills: 0, casts: 0, upgrades: 0, drops: 1 });
    assert.isTrue(getState().claimBounty('drops'));
  });

  test('counts successful casts but not blocked attempts or immediate recasts', () => {
    setState({ chipOptions: ['weld', 'loot', 'diamond'] });
    assert.isFalse(getState().castSkill('missile'));
    assert.isFalse(getState().castHeroBuff('laosi'));
    assert.equal(getState().dailyBountyProgress.casts, 0);
    assert.isTrue(getState().pickChip('loot'));
    assert.isTrue(getState().castSkill('missile'));
    assert.isFalse(getState().castSkill('missile'));
    assert.equal(getState().dailyBountyProgress.casts, 1);
    assert.isTrue(getState().castHeroBuff('laosi'));
    assert.isFalse(getState().castHeroBuff('laosi'));
    assert.equal(getState().dailyBountyProgress.casts, 2);
    assert.isTrue(getState().castSkill('lightning'));
    assert.isFalse(getState().claimBounty('casts'));
    assert.isTrue(getState().castSkill('barrage'));
    assert.isTrue(getState().claimBounty('casts'));
  });

  test('counts purchased levels rather than clicks and caps progress at the target', () => {
    const rifleman = UNIT_DEFS.find(unit => unit.id === 'rifleman')!;
    const cost = [1, 2, 3].reduce((sum, level) => sum + unitUpgradeCost(rifleman, level), 0);
    setState({ gold: cost, buyMode: 10 });
    assert.isFalse(getState().upgradeUnit('rifleman'));
    assert.equal(getState().dailyBountyProgress.upgrades, 0);
    getState().setBuyMode('max');
    assert.isTrue(getState().upgradeUnit('rifleman'));
    assert.isFalse(getState().upgradeWall());
    assert.equal(getState().dailyBountyProgress.upgrades, 3);
    setState({ gold: 100000, buyMode: 10 });
    assert.isTrue(getState().upgradeWall());
    assert.equal(getState().dailyBountyProgress.upgrades, 4);
    assert.isTrue(getState().upgradeUnit('rifleman'));
    assert.equal(getState().dailyBountyProgress.upgrades, 6);
    assert.isTrue(getState().claimBounty('upgrades'));
  });

  test('pays each bounty once and unlocks the chest only after all four claims', () => {
    for (const { id } of BOUNTIES) {
      assert.isFalse(canClaimBounty(getState(), id));
      assert.isFalse(getState().claimBounty(id));
    }
    setState({ dailyBountyProgress: { ...targets } });
    for (const { id, gold, gems } of BOUNTIES) {
      assert.isFalse(canClaimBountyChest(getState()));
      assert.isFalse(getState().claimBountyChest());
      const before = getState();
      assert.isTrue(canClaimBounty(before, id));
      assert.isTrue(before.claimBounty(id));
      assert.isFalse(canClaimBounty(getState(), id));
      assert.isFalse(getState().claimBounty(id));
      assert.equal(getState().gold, before.gold + gold);
      assert.equal(getState().gems, before.gems + gems);
    }
    const { gems, relicShards } = getState();
    assert.isTrue(canClaimBountyChest(getState()));
    assert.isTrue(getState().claimBountyChest());
    assert.isFalse(canClaimBountyChest(getState()));
    assert.isFalse(getState().claimBountyChest());
    assert.equal(getState().gems, gems + 10);
    assert.equal(getState().relicShards, relicShards + 1);
    const restored = importGame(exportGame(getState()));
    assert.ok(restored);
    assert.isTrue(restored.claimedBountyChest);
    assert.sameMembers(restored.claimedBounties, BOUNTIES.map(def => def.id));
    assert.deepEqual(loadGame(), { ...restored, savedAt: Date.now() });
    assert.isTrue(getState().restoreProgress(restored));
    assert.isFalse(getState().claimBountyChest());
  });

  test('loads and imports pre-bounty saves without granting credit for lifetime kills', () => {
    const progress = { ...newGame(), totalKills: 500, gold: 987 };
    const legacy = JSON.parse(exportGame(progress));
    for (const key of Object.keys(freshBounties())) delete legacy[key];
    delete legacy.skipTitleSplash;
    const json = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY, json);
    assert.deepEqual(loadGame(), { ...progress, savedAt: Date.now() });
    assert.deepEqual(importGame(json), progress);
  });

  test('preserves same-day progress but resets only daily fields at local midnight on refresh, load and import', () => {
    vi.setSystemTime(new Date(2026, 0, 1, 23, 59, 59));
    const saved: ReturnType<typeof newGame> = {
      ...newGame(), totalKills: 150, skipTitleSplash: true,
      dailyBountyProgress: { kills: 120, casts: 3, upgrades: 6, drops: 0 }, claimedBounties: ['kills'],
      freeSpinUsed: true, paidSpinsToday: 2,
    };
    const json = exportGame(saved);
    assert.deepEqual(importGame(json), saved);
    assert.isTrue(getState().restoreProgress(saved));
    getState().refreshBounties();
    assert.deepEqual(getState().dailyBountyProgress, saved.dailyBountyProgress);
    assert.deepEqual(getState().claimedBounties, ['kills']);
    assert.isTrue(canClaimBounty(getState(), 'upgrades'));
    vi.advanceTimersByTime(1000);
    const today = { ...saved, ...freshBounties('2026-01-02'), ...freshSupplyWheel('2026-01-02'), dailyMarketDate: '2026-01-02' };
    assert.isFalse(canClaimBounty(getState(), 'upgrades'));
    assert.deepEqual(importGame(json), today);
    assert.deepEqual(loadGame(), { ...today, savedAt: Date.now() - 1000 });
    getState().refreshBounties();
    assert.deepInclude(getState(), freshBounties('2026-01-02'));
    assert.include(getState(), freshSupplyWheel('2026-01-02'));
    assert.isFalse(getState().claimBounty('upgrades'));
    assert.equal(getState().totalKills, 150);
  });

  test('credits the first event of a new day even before explicit refresh', () => {
    setState({ dailyBountyProgress: { ...targets },
      claimedBounties: BOUNTIES.map(def => def.id), claimedBountyChest: true });
    const json = exportGame(getState());
    vi.setSystemTime(new Date(2026, 0, 2, 0));
    assert.deepEqual(importGame(json), newGame());
    getState().addGoldAndKill(1);
    assert.equal(getState().dailyBountyDate, '2026-01-02');
    assert.deepEqual(getState().dailyBountyProgress, { kills: 1, casts: 0, upgrades: 0, drops: 0 });
    assert.isEmpty(getState().claimedBounties);
    assert.isFalse(getState().claimedBountyChest);
  });
});

describe('daily supply and achievements', () => {
  test('all achievements reject early claims, pay exactly once, and persist', () => {
    assert.equal(new Set(ACHIEVEMENT_DEFS.map(def => def.id)).size, ACHIEVEMENT_DEFS.length);
    for (const def of ACHIEVEMENT_DEFS) {
      const progress = (value: number) => {
        if (def.metric === 'unlockedUnitsCount') {
          setState({ units: Object.fromEntries(UNIT_DEFS.map(({ id }, index) => [id, unitAtLevel(id, Number(index < value))])) });
        } else if (def.metric === 'maxWeaponEnhance') {
          setState({ weaponInventory: [{ ...rollWeapon({ rng: () => 0 }), enhanceLevel: value }] });
        } else if (def.metric === 'facilityTotal') {
          setState({ facilityLevels: { teslaGrid: 4, sentryTurret: 3, repairDrone: value - 7 } });
        } else setState({ [def.metric]: value });
        assert.equal(achievementProgress(getState(), def), value);
      };
      const { gems, claimAchievement } = getState();
      progress(def.target - 1);
      assert.isFalse(claimAchievement(def.id));
      progress(def.target);
      assert.isTrue(claimAchievement(def.id));
      assert.isFalse(claimAchievement(def.id));
      assert.equal(getState().gems, gems + def.gems);
    }
    assert.deepEqual(loadGame().claimedAchievements, ACHIEVEMENT_DEFS.map(def => def.id));
  });

  test('Z29 credits legacy career records, equipped enhancements and combined facility levels without replaying old rewards', () => {
    const endgame = [
      ['elite-hunter', 15, 12], ['weapon-forger', 5, 15], ['trial-ace', 50_000, 15],
      ['ultimate-master', 10, 12], ['facility-engineer', 10, 12], ['prestige-veteran', 1, 20],
    ] as const;
    const claimedAchievements = ACHIEVEMENT_DEFS.slice(0, -endgame.length).map(def => def.id);
    const legacy = JSON.parse(exportGame({ ...newGame(), claimedAchievements, eliteKills: 15, totalKills: 10_000,
      bestTrialDamage: 50_000, ultimateCasts: 10, prestigeCount: 1,
      facilityLevels: { teslaGrid: 2, sentryTurret: 3, repairDrone: 5 },
      equippedWeapons: { laosi: { ...rollWeapon({ heroId: 'laosi', rng: () => 0 }), enhanceLevel: 5 } },
      weaponInventory: [{ ...rollWeapon({ rng: () => 0.3 }), enhanceLevel: 3 }],
    }));
    delete legacy.equippedWeapons.laosi.locked;
    const restored = importGame(JSON.stringify(legacy));
    assert.ok(restored);
    setState(restored);
    assert.isFalse(getState().claimAchievement('kills-100'));
    for (const [id, target, reward] of endgame) {
      const def = ACHIEVEMENT_DEFS.find(entry => entry.id === id);
      assert.ok(def);
      assert.equal(def.target, target);
      assert.equal(achievementProgress(getState(), def), target);
      const { gems, claimAchievement } = getState();
      assert.isTrue(claimAchievement(id));
      assert.isFalse(claimAchievement(id));
      assert.equal(getState().gems, gems + reward);
    }
    const saved = loadGame();
    assert.lengthOf(saved.claimedAchievements, ACHIEVEMENT_DEFS.length);
    assert.include(formatBattleReport(saved), `成就：${ACHIEVEMENT_DEFS.length}/${ACHIEVEMENT_DEFS.length}`);
    assert.deepEqual(getCollectionMastery(saved).pillars.find(pillar => pillar.name === '成就'),
      { name: '成就', collected: ACHIEVEMENT_DEFS.length, total: ACHIEVEMENT_DEFS.length });
  });

  test('trial ace requires one completed 50,000 damage trial, not cumulative or in-flight damage', () => {
    const { startDpsTrial, addTrialDamage, tickDpsTrial, exitDpsTrial, claimAchievement } = getState();
    for (const damage of [30_000, 25_000, 50_000]) {
      assert.isTrue(startDpsTrial());
      addTrialDamage(damage, 'rifleman');
      assert.isFalse(claimAchievement('trial-ace'));
      tickDpsTrial(DPS_TRIAL_DURATION_SEC);
      exitDpsTrial();
      assert.equal(claimAchievement('trial-ace'), damage === 50_000);
    }
  });

  test('allows one supply per local day and stops after day seven', () => {
    const { gold, gems } = getState();
    assert.equal(getState().claimSupply(), true);
    assert.equal(getState().claimSupply(), false);
    assert.equal(getState().lastSupplyDate, localDateKey());
    assert.equal(getState().claimedSupplyDays, 1);
    assert.equal(getState().gold, gold + DAILY_SUPPLY_DAYS[0].gold);
    assert.equal(getState().gems, gems + DAILY_SUPPLY_DAYS[0].gems);
    for (let day = 2; day <= 7; day++) {
      vi.setSystemTime(new Date(2026, 0, day));
      assert.isTrue(getState().claimSupply());
    }
    vi.setSystemTime(new Date(2026, 0, 8));
    assert.equal(getState().claimSupply(), false);
    assert.equal(getState().claimedSupplyDays, 7);
  });

  test('a qualifying kill grants a claimable permanent bonus exactly once', () => {
    setState({ totalKills: 99 });
    const { gems } = getState();
    const dps = getState().getTotalDps();
    assert.equal(getState().claimAchievement('kills-100'), false);
    getState().addGoldAndKill(1);
    assert.equal(getState().claimAchievement('kills-100'), true);
    assert.equal(getState().claimAchievement('kills-100'), false);
    assert.equal(getState().gems, gems + 5);
    assert.deepEqual(getState().claimedAchievements, ['kills-100']);
    assert.ok(getState().getTotalDps() > dps);
  });
});

describe('offline earnings', () => {
  test('requires one minute, scales by stage and caps at eight hours', () => {
    const earnings = (elapsed: number) => calculateOfflineEarnings(0, 100, 1, elapsed);
    assert.deepEqual(earnings(59999), { seconds: 0, gold: 0, gems: 0 });
    assert.deepEqual(earnings(60000), { seconds: 60, gold: 100, gems: 1 });
    assert.equal(earnings(1800000).gems, 2);
    assert.equal(earnings(28800000).seconds, 28800);
    assert.deepEqual(earnings(86400000), earnings(28800000));
  });

  test('pending earnings block other claims and cannot be paid twice', () => {
    setState({ totalKills: 100 });
    const { gold, gems } = getState();
    getState().resume(Date.now() - 120000);
    const { offline } = getState();
    assert.ok(offline && offline.gold > 0);
    assert.equal(getState().claimSupply(), false);
    assert.equal(getState().claimAchievement('kills-100'), false);
    getState().claimOffline();
    getState().claimOffline();
    assert.equal(getState().offline, null);
    assert.equal(getState().gold, gold + offline.gold);
    assert.equal(getState().gems, gems + offline.gems);
  });
});

describe('campaign and endless progression', () => {
  test('normal waves use the campaign chapter and only the fifth is a boss', () => {
    assert.equal(battleWave(0, 0, 0).count, 45);
    assert.equal(battleWave(3, 3, 0).chapter, 0);
    assert.equal(battleWave(4, 0, 0).chapter, 1);
    assert.isFalse(battleWave(lastStage, 3, 0).boss);
    assert.isTrue(battleWave(lastStage, 4, 0).boss);
  });

  test('endless scales every wave, spawns a boss every five waves and cycles chapters', () => {
    let previous = endlessWaveConfig(1);
    assert.isFalse(previous.boss);
    assert.equal(previous.chapter, 0);
    for (let wave = 2; wave <= 21; wave++) {
      const current = endlessWaveConfig(wave);
      assert.equal(current.boss, wave % 5 === 0);
      assert.equal(current.chapter, Math.floor((wave - 1) / 5) % 4);
      assert.isAbove(current.count, previous.count);
      assert.isAbove(current.hpScale, previous.hpScale);
      assert.isAbove(current.goldScale, previous.goldScale);
      assert.deepEqual(battleWave(lastStage, 0, wave), current);
      previous = current;
    }
  });

  test('only clearing the final stage unlocks endless, and teleport returns to campaign', () => {
    getState().teleport(1);
    assert.equal(getState().stageIndex, 0);
    setState({ stageIndex: lastStage - 1, highestStageIndex: lastStage - 1 });
    getState().advanceStage();
    assert.equal(getState().stageIndex, lastStage);
    assert.equal(getState().endlessUnlocked, false);
    getState().enterEndless();
    assert.equal(getState().endlessWave, 0);
    getState().advanceStage();
    assert.equal(getState().endlessUnlocked, true);
    getState().enterEndless();
    assert.equal(getState().endlessWave, 1);
    assert.equal(getState().bestEndlessWave, 0);
    getState().advanceStage();
    assert.equal(getState().endlessWave, 2);
    assert.equal(getState().bestEndlessWave, 1);
    getState().teleport(lastStage);
    assert.equal(getState().stageIndex, lastStage);
    assert.equal(getState().highestStageIndex, lastStage);
    assert.equal(getState().endlessWave, 0);
    assert.equal(getState().bestEndlessWave, 1);
  });

  test('replaying a completed milestone never pays its gem bonus again', () => {
    setState({ stageIndex: lastStage, highestStageIndex: lastStage, endlessUnlocked: true });
    const { gems } = getState();
    getState().enterEndless();
    getState().damageBreach(7);
    for (let wave = 1; wave <= 10; wave++) {
      getState().advanceStage();
      assert.equal(getState().endlessWave, wave + 1);
      assert.equal(getState().bestEndlessWave, wave);
      assert.equal(getState().gems, gems + (wave < 5 ? 0 : wave < 10 ? 10 : 20));
      assert.equal(getState().breachHp, wave < 5 ? 13 : wave < 10 ? 18 : 20);
    }
    getState().teleport(0);
    assert.equal(loadGame().bestEndlessWave, 10);
    getState().enterEndless();
    assert.equal(getState().endlessWave, 1);
    for (let wave = 1; wave <= 10; wave++) {
      getState().advanceStage();
      assert.equal(getState().endlessWave, wave + 1);
      assert.equal(getState().bestEndlessWave, 10);
      assert.equal(getState().gems, gems + 20, `replay of wave ${wave}`);
    }
    for (let wave = 11; wave <= 15; wave++) getState().advanceStage();
    assert.equal(getState().bestEndlessWave, 15);
    assert.equal(getState().gems, gems + 30);
  });
});

function roundTripProgress() {
  function assertClean(value: unknown, path: string) {
    if (value === null && /^(live|imported)\.buildLoadouts\.[012]$/.test(path)) return;
    assert.exists(value, path);
    if (typeof value === 'number') assert.isTrue(Number.isFinite(value), path);
    if (typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) assertClean(child, `${path}.${key}`);
    }
  }

  const state = getState();
  const progressKeys = Object.keys(newGame()) as (keyof Progress)[];
  for (const key of progressKeys) assertClean(state[key], `live.${key}`);
  state.save();
  const json = exportGame(state);
  assert.equal(localStorage.getItem(SAVE_KEY), json);
  const imported = importGame(json);
  assert.ok(imported);
  assertClean(imported, 'imported');
  for (const key of progressKeys) assert.deepEqual(imported[key], state[key], `saved ${key}`);
  assert.deepEqual(loadGame(), { ...imported, savedAt: Date.now() });
  assert.isTrue(state.restoreProgress(newGame()));
  assert.isTrue(state.restoreProgress(imported));
  assert.deepEqual(JSON.parse(exportGame(getState())), JSON.parse(json));
  return imported;
}

test('Z18 lifecycle: full squad and armory before 4-4, endless, prestige and save restoration', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.5);
  setState({ titleSplashOpen: true });
  const actions = getState();

  function readStory(id: typeof STORY_COMICS[number]['id']) {
    assert.isTrue(actions.openStory());
    assert.equal(getState().activeStoryId, id);
    assert.isTrue(actions.claimStoryReward(id));
    actions.closeStory();
  }

  actions.setSettings({ skipTitleSplash: true, muted: true, autoUpgradeEnabled: true });
  actions.startDefense();
  readStory('ch1');
  assert.isTrue(actions.claimSupply());
  assert.isTrue(actions.upgradeUnit('rifleman'));
  assert.isTrue(actions.upgradeUnit('shotgunner'));
  assert.isTrue(actions.castSkill('missile'));
  assert.isTrue(getState().tutorialDone);
  assert.isFalse(actions.executePrestige());
  actions.enterEndless();
  assert.equal(getState().endlessWave, 0);
  actions.activateGoldBoost();

  function clearStage(stage: number) {
    assert.equal(getState().stageIndex, stage);
    const opening = battleWave(stage, 0, 0);
    for (let kill = 0; kill < opening.count; kill++) actions.addGoldAndKill(Math.round(10 * opening.goldScale));
    if (stage === 0) {
      actions.claimQuest();
      assert.equal(getState().questKills, 0);
      assert.isTrue(actions.castUltimate());
      actions.addUnitDamage({ rifleman: 450, ultimate: 220 });
    }
    actions.setWaveProgress(1, 1);
    actions.addGoldAndKill(20, true, false, undefined, true);
    actions.setWaveProgress(4, 1);
    actions.encounterBoss(battleWave(stage, 4, 0).chapter);
    actions.addGoldAndKill(100, true, true);
    actions.advanceStage();
    const cleared = getState();
    assert.equal(cleared.stageIndex, Math.min(stage + 1, lastStage));
    assert.equal(cleared.highestStageIndex, cleared.stageIndex);
    assert.equal(cleared.endlessUnlocked, stage === lastStage);
    assert.equal(computePendingPrestigeMedals(cleared) > 0, cleared.stageIndex >= 7);
    assert.lengthOf(cleared.chipOptions, 3);
    const story = nextStory(cleared);
    if (stage === lastStage) assert.equal(story?.id, 'ending');
    if (story) readStory(story.id);
    if (stage === 0) roundTripProgress();
    assert.isTrue(actions.pickChip(cleared.chipOptions[0]));
    assert.lengthOf(getState().activeChips, stage + 1);
    return opening.count + 2;
  }

  let campaignKills = 0;
  for (let stage = 0; stage < lastStage - 1; stage++) campaignKills += clearStage(stage);
  const squadLevel = Math.max(...SYNERGIES.map(synergy => synergy.minLevel));
  for (const { id } of UNIT_DEFS) {
    for (let level = getState().units[id].level; level < squadLevel; level++) {
      assert.isTrue(actions.upgradeUnit(id), `${id} level ${level + 1}`);
    }
    assert.isTrue(getState().units[id].unlocked, id);
    assert.equal(getState().units[id].level, squadLevel, id);
  }
  assert.deepEqual(activeSynergies(getState().units), [...SYNERGIES]);
  for (const { id } of FACILITY_DEFS) {
    assert.isTrue(actions.upgradeFacility(id));
    assert.isTrue(actions.upgradeFacility(id));
    assert.equal(getState().facilityLevels[id], 2, id);
  }
  assert.isTrue(actions.upgradeWall());
  assert.isTrue(actions.runAutoUpgrade());
  actions.upgradeTalent('wallArmor');
  actions.upgradeSkill('missile');
  assert.isTrue(actions.claimBounty('drops'));
  assert.isTrue(actions.claimAchievement('boss-1'));
  assert.isTrue(actions.claimBossCodex(BOSS_DEFS[0].id));

  const drops = new Set(getState().weaponInventory.map(item => item.id));
  const forgeGems = getState().gems;
  assert.isTrue(actions.forgeWeapon());
  assert.equal(getState().gems, forgeGems - FORGE_COST);
  const forged = getState().weaponInventory.filter(item => !drops.has(item.id));
  assert.lengthOf(forged, 1);
  const [weapon] = forged;
  assert.isTrue(actions.equipWeapon(weapon.id));
  assert.deepEqual(getState().equippedWeapons[weapon.heroId], weapon);
  assert.isFalse(getState().weaponInventory.some(item => item.id === weapon.id));

  const beforeRelics = getState();
  const baseDps = actions.getTotalDps();
  for (const { id } of RELIC_DEFS) {
    assert.isTrue(actions.upgradeRelic(id, 'shards'), `forge ${id}`);
    assert.equal(getState().relicLevels[id], 1);
    assert.isTrue(actions.upgradeRelic(id, 'gems'), `upgrade ${id}`);
    assert.equal(getState().relicLevels[id], 2);
  }
  const armed = getState();
  assert.equal(armed.relicShards, beforeRelics.relicShards - RELIC_DEFS.length * RELIC_COST.shards);
  assert.equal(armed.gems, beforeRelics.gems - RELIC_DEFS.length * RELIC_COST.gems);
  assert.equal(armed.breachMaxHp, beforeRelics.breachMaxHp + 4);
  assert.equal(goldMultiplier(armed.talentLevels, armed.relicLevels), 1.24);
  assert.equal(targetDamage(100, 'boss', armed.relicLevels), 130);
  assert.isAbove(actions.getTotalDps(), baseDps);
  const stats = combatStats(armed.talentLevels, [], [], Date.now(), armed.relicLevels);
  assert.deepEqual([stats.damage, stats.rate, stats.critChance], [1.2, 1.1, 0.06]);

  const prepared = roundTripProgress();
  assert.isBelow(prepared.stageIndex, lastStage);
  assert.deepEqual(activeSynergies(prepared.units), [...SYNERGIES]);

  campaignKills += clearStage(lastStage - 1);
  campaignKills += clearStage(lastStage);
  assert.deepEqual(getState().claimedStoryRewards, STORY_COMICS.map(comic => comic.id));
  assert.equal(getState().bossKills, lastStage + 1);
  assert.equal(getState().eliteKills, lastStage + 1);

  const eligible = getCollectionMastery(getState()).tiers.filter(tier => tier.claimable).map(tier => tier.percent);
  assert.isAtLeast(eligible.length, 2);
  for (const percent of eligible) assert.isTrue(actions.claimMasteryTier(percent));
  assert.deepEqual(getState().claimedMasteryTiers, eligible);
  assert.equal(getCollectionMastery(getState()).attackPercent, eligible.length * 5);

  actions.enterEndless();
  assert.deepEqual(getState().activeChips, []);
  assert.equal(getState().runKills, 0);
  const startingGems = getState().gems;
  for (let wave = 1; wave <= 6; wave++) {
    assert.equal(getState().endlessWave, wave);
    actions.addGoldAndKill(50, true, wave === 5);
    actions.addUnitDamage({ teslaGrid: 20 });
    actions.advanceStage();
    if (wave === 3) assert.isTrue(actions.pickChip(getState().chipOptions[0]));
  }
  const veteran = roundTripProgress();
  assert.deepEqual(getState().dailyMutator, getDailyMutator(localDateKey()));
  assert.equal(veteran.gems, startingGems + 10);
  assert.equal(veteran.bestEndlessWave, 6);
  assert.equal(veteran.endlessWave, 7);
  assert.equal(veteran.totalKills, campaignKills + 6);
  assert.equal(veteran.ultimateCasts, 1);
  assert.deepEqual([veteran.runKills, veteran.runBossKills, veteran.runDamageLog.teslaGrid], [6, 1, 120]);
  assert.deepEqual(veteran.equippedWeapons[weapon.heroId], weapon);
  assert.deepEqual([veteran.talentLevels.wallArmor, veteran.skillLevels.missile], [1, 2]);
  assert.deepEqual(veteran.relicLevels, prepared.relicLevels);
  assert.deepEqual(veteran.facilityLevels, prepared.facilityLevels);
  assert.deepEqual(veteran.claimedMasteryTiers, eligible);
  assert.lengthOf(veteran.activeChips, 1);
  assert.lengthOf(veteran.chipOptions, 3);
  assert.isTrue(actions.pickChip(veteran.chipOptions[0]));
  const medals = computePendingPrestigeMedals(getState());
  assert.isAbove(medals, 0);
  assert.isTrue(actions.executePrestige());
  const fresh = newGame();
  const redeployed = roundTripProgress();
  assert.deepEqual(redeployed, {
    ...veteran, prestigeMedals: medals, prestigeCount: 1, prestigeNeedsClear: true,
    stageIndex: 0, endlessWave: 0, gold: 120, wallLevel: 1, units: fresh.units, facilityLevels: fresh.facilityLevels,
    activeChips: [], chipOptions: [], ultimateEnergy: 0, runKills: 0, runBossKills: 0, runDamageLog: {},
  });
  assert.isFalse(actions.claimSupply());
  assert.isFalse(actions.claimStoryReward('ending'));
  assert.isFalse(actions.claimMasteryTier(20));
  assert.isFalse(actions.executePrestige());
});

test('Z19–Z30 lifecycle: build a squad, clear the campaign, transfer endless progress and redeploy', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0);
  setState({ titleSplashOpen: true, gold: 1_000_000, gems: 500 });
  const actions = getState();
  actions.setSettings({ skipTitleSplash: true, muted: true, bgmTrackMode: 0, autoUpgradeEnabled: true });
  actions.startDefense();
  actions.setAutoPickChips(true);
  assert.isTrue(actions.claimSupply());
  assert.isTrue(actions.runAutoUpgrade());
  for (const { id, heroId } of UNIT_DEFS) {
    for (let level = getState().units[id].level; level < SPEC_UNLOCK_LEVEL; level++) {
      assert.isTrue(actions.upgradeUnit(id), id);
    }
    assert.isTrue(actions.selectHeroSpec(id, SPECIALIZATIONS[heroId][id === 'sniper' ? 1 : 0].id), id);
  }
  for (const { id } of FACILITY_DEFS) assert.isTrue(actions.upgradeFacility(id));
  for (const id of ['lightning', 'laosi'] as const) {
    for (let level = 1; level < 6; level++) actions.upgradeSkill(id);
  }
  const runes = getSkillRuneModifiers(getState().skillLevels, getState().heroBuffLevels);
  assert.deepEqual([runes.lightning.energy, runes.laosi.rate], [6, 1.2]);
  assert.isTrue(actions.castSkill('lightning'));
  assert.isTrue(actions.castHeroBuff('laosi'));
  assert.isTrue(getState().tutorialDone);

  assert.isTrue(actions.buyMarketOffer('shard'));
  assert.isTrue(actions.buyMarketOffer('exchange'));
  assert.isTrue(actions.buyMarketOffer('crate'));
  const [rifle] = getState().weaponInventory;
  assert.equal(rifle.rarity, 'epic');
  assert.isTrue(actions.enhanceWeapon(rifle.id));
  assert.isTrue(actions.reforgeWeapon(rifle.id, 'gem'));
  assert.isTrue(actions.toggleWeaponLock(rifle.id));
  assert.isTrue(actions.equipWeapon(rifle.id));
  assert.isTrue(actions.upgradeRelic('abacus', 'shards'));
  assert.isTrue(actions.forgeWeapon());
  const [spare] = getState().weaponInventory;
  assert.equal(spare.rarity, 'rare');
  actions.setAutoSalvageBelow('rare');
  assert.deepEqual(computeBuildBreakdown(getState()).resonances, [RESONANCE_DEFS[0]]);

  for (const { id } of BESTIARY) {
    actions.encounterMob(id);
    assert.isTrue(actions.claimBestiary(id));
  }
  for (const { id } of FIELD_EVENTS) assert.isTrue(actions.triggerFieldEvent(id));
  actions.addGoldAndKill('golden-raider');
  actions.damageBreach(getState().breachMaxHp - 5);
  const shieldUntil = getState().wallAegisUntil;
  assert.isAbove(shieldUntil, Date.now());
  actions.toggleBattlePause();
  vi.advanceTimersByTime(5000);
  assert.equal(actions.addGoldAndKill(100, true, true), 0);
  actions.toggleBattlePause();
  assert.equal(getState().wallAegisUntil, shieldUntil + 5000);

  for (let stage = 0; stage <= lastStage; stage++) {
    const story = nextStory(getState());
    if (story) {
      assert.isTrue(actions.openStory());
      assert.isTrue(actions.claimStoryReward(story.id));
      actions.closeStory();
    }
    for (let elite = 0; elite < 3; elite++) actions.addGoldAndKill(20, true, false, undefined, true);
    actions.setWaveProgress(4, 1);
    const { chapter } = battleWave(stage, 4, 0);
    actions.encounterBoss(chapter);
    actions.addGoldAndKill(100, true, true);
    if (!getState().claimedBossCodex.includes(BOSS_DEFS[chapter].id)) {
      assert.isTrue(actions.claimBossCodex(BOSS_DEFS[chapter].id));
    }
    actions.advanceStage();
  }
  assert.isTrue(actions.openStory());
  assert.isTrue(actions.claimStoryReward('ending'));
  actions.closeStory();
  assert.deepEqual(getState().claimedStoryRewards, STORY_COMICS.map(story => story.id));
  assert.deepEqual(getState().claimedBossCodex, BOSS_DEFS.map(boss => boss.id));
  assert.deepEqual(getState().weaponInventory, [spare]);
  assert.isTrue(actions.castUltimate());
  assert.isTrue(actions.claimBounty('drops'));
  assert.isTrue(actions.claimAchievement('boss-1'));
  assert.isTrue(actions.claimMasteryTier(20));
  assert.isTrue(actions.setThemeId('aurora-frost'));
  assert.isTrue(actions.equipTitle('slayer'));
  assert.isTrue(actions.startDpsTrial());
  actions.addTrialDamage(50_000, 'rifleman');
  actions.tickDpsTrial(DPS_TRIAL_DURATION_SEC);
  actions.exitDpsTrial();
  assert.isTrue(actions.claimAllPassTiers());
  const campaign = roundTripProgress();
  assert.deepEqual(campaign.claimedTrialMilestones, TRIAL_MILESTONES.slice(0, 2).map(tier => tier.id));
  assert.equal(campaign.passXp, MAX_PASS_XP);
  assert.deepEqual(campaign.claimedPassTiers, BATTLE_PASS_TIERS.map(reward => reward.tier));
  assert.deepEqual(campaign.weaponInventory.map(weapon => weapon.rarity), ['legendary', 'epic', 'rare', 'rare']);
  assert.include(campaign.equippedWeapons.laosi, { id: rifle.id, locked: true, enhanceLevel: 1 });
  assert.equal(campaign.fieldEventsTriggered, FIELD_EVENTS.length);
  assert.equal(campaign.ultimateCasts, 1);
  assert.equal(campaign.autoSalvageBelow, 'rare');

  actions.enterEndless();
  for (let wave = 1; wave <= 5; wave++) {
    actions.addGoldAndKill(10, true, wave === 5);
    actions.addUnitDamage({ rifleman: 100 });
    actions.advanceStage();
  }
  actions.toggleBattlePause();
  assert.isTrue(getState().battlePaused);
  const veteran = roundTripProgress();
  assert.isFalse(getState().battlePaused);
  assert.deepEqual(computeBuildBreakdown(getState()).mutator, getDailyMutator(localDateKey()));
  assert.deepEqual([veteran.bestEndlessWave, veteran.endlessWave, veteran.runKills, veteran.runBossKills], [5, 6, 5, 1]);
  assert.deepEqual(veteran.runDamageLog, { rifleman: 500 });
  assert.equal(veteran.aegisKills, 5);
  assert.lengthOf(veteran.activeChips, 1);
  assert.deepEqual(veteran.weaponInventory, campaign.weaponInventory);
  const medals = computePendingPrestigeMedals(veteran);
  assert.isAbove(medals, 0);
  assert.isTrue(actions.executePrestige());
  const fresh = newGame();
  const redeployed = roundTripProgress();
  assert.deepEqual(redeployed, {
    ...veteran, prestigeMedals: medals, prestigeCount: 1, prestigeNeedsClear: true,
    stageIndex: 0, endlessWave: 0, gold: 120, wallLevel: 1, units: fresh.units, facilityLevels: fresh.facilityLevels,
    activeChips: [], chipOptions: [], ultimateEnergy: 0, runKills: 0, runBossKills: 0, runDamageLog: {}, aegisKills: 0,
  });
  assert.isNull(getState().dailyMutator);
  assert.isFalse(actions.claimBestiary('golden'));
  assert.isFalse(actions.buyMarketOffer('crate'));
  assert.isFalse(actions.claimPassTier(20));
  assert.isFalse(actions.executePrestige());
});

describe('tactical prestige and wall evolution', () => {
  test('wall visual tiers use the intended architectural boundaries', () => {
    assert.deepEqual([1, 4, 5, 8, 9, 12].map(getWallVisualTier), [1, 1, 2, 2, 3, 3]);
  });

  test('requires the career unlock and fresh progress beyond 2-1; all three records affect medals', () => {
    const eligible = { highestStageIndex: 7, bestEndlessWave: 0, stageIndex: 5 };
    const base = computePendingPrestigeMedals(eligible);
    assert.equal(computePendingPrestigeMedals({ ...eligible, highestStageIndex: 6 }), 0);
    assert.equal(computePendingPrestigeMedals({ ...eligible, stageIndex: 4, bestEndlessWave: 90 }), 0);
    assert.isAtLeast(base, 1);
    const veteran = { ...eligible, highestStageIndex: lastStage };
    const veteranMedals = computePendingPrestigeMedals(veteran);
    assert.isAbove(veteranMedals, base);
    assert.isAbove(computePendingPrestigeMedals({ ...veteran, stageIndex: lastStage }), veteranMedals);
    assert.isAbove(computePendingPrestigeMedals({ ...veteran, bestEndlessWave: 60 }), veteranMedals);
    assert.isFalse(getState().executePrestige());
  });

  test('medals multiply live squad damage and kill gold exactly once', () => {
    assert.deepEqual(getPrestigeBonuses(0), { atkMult: 1, goldMult: 1 });
    assert.deepEqual(getPrestigeBonuses(3), { atkMult: 1.24, goldMult: 1.18 });
    const { gold, getTotalDps, addGoldAndKill, units } = getState();
    const rifle = UNIT_DEFS.find(def => def.id === 'rifleman')!;
    setState({ prestigeMedals: 5 });
    assert.equal(getTotalDps(), Math.round(Math.round(rifle.baseDamage * 1.4) * rifle.fireRate * units.rifleman.count));
    assert.equal(addGoldAndKill(100), 130);
    assert.equal(getState().gold, gold + 130);
  });

  test('redeployment pays once, restarts combat and preserves every other saved field', () => {
    const state = getState();
    const boss = BOSS_DEFS[0].id;
    const onRestart = vi.fn();
    state.registerEngine({ onRestart });
    setState({
      prestigeCount: 2, prestigeMedals: 7, gems: 987, relicShards: 42,
      equippedWeapons: { laosi: rollWeapon({ heroId: 'laosi', rng: () => 0.2 }) },
      weaponInventory: [rollWeapon({ heroId: 'yanxiong', rng: () => 0.9 })],
      relicLevels: { ...state.relicLevels, bond: 3, bowl: 2 },
      talentLevels: { ...state.talentLevels, goldBonus: 4, wallArmor: 3 },
      skillLevels: { ...state.skillLevels, missile: 3 }, heroBuffLevels: { ...state.heroBuffLevels, laosi: 2 },
      claimedAchievements: ['kills-100'], seenStoryIds: ['ch1', 'ch2'], claimedStoryRewards: ['ch1'],
      claimedMasteryTiers: [20], claimedSupplyDays: 3, lastSupplyDate: localDateKey(),
      dailyBountyProgress: { ...state.dailyBountyProgress, kills: 120 }, claimedBounties: ['kills'],
      bossDefeatCounts: { ...state.bossDefeatCounts, [boss]: 12 }, encounteredBosses: [boss], claimedBossCodex: [boss],
      highestStageIndex: lastStage, bestEndlessWave: 44, endlessUnlocked: true,
      totalKills: 321, bossKills: 12, eliteKills: 8, maxComboRecord: 77, ultimateCasts: 6, questKills: 7,
      goldBoostUntil: Date.now() + 60000, tutorialDone: true, gameSpeed: 3, graphicsQuality: 'smooth',
      muted: true, volume: 0.4, bgmEnabled: false, bgmVolume: 0.8, advisorEnabled: false,
      skipTitleSplash: true, autoUpgradeEnabled: true, autoCast: false, buyMode: 'max',
      stageIndex: lastStage, waveIndex: 3, endlessWave: 12, dailyMutator: getDailyMutator(localDateKey()),
      gold: 9999, wallLevel: 9, units: Object.fromEntries(UNIT_DEFS.map(({ id }) => [id, unitAtLevel(id, 3)])),
      facilityLevels: { teslaGrid: 4, sentryTurret: 3, repairDrone: 2 },
      activeChips: ['magazine', 'weld'], chipOptions: ['reload', 'loot', 'diamond'],
      ultimateEnergy: 88, breachHp: 1, runKills: 25, runBossKills: 2, runDamageLog: { rifleman: 400 },
    });
    const before = JSON.parse(exportGame(getState()));
    const pending = computePendingPrestigeMedals(getState());
    assert.isTrue(getState().executePrestige());
    assert.isFalse(getState().executePrestige());
    assert.equal(onRestart.mock.calls.length, 1);
    const next = getState();
    assert.equal(next.waveIndex, 0);
    assert.isNull(next.dailyMutator);
    assert.equal(next.buyMode, 'max');
    assert.equal(next.breachMaxHp, maxBreach(next.talentLevels, next.relicLevels));
    assert.equal(next.breachHp, next.breachMaxHp);
    assert.isTrue(next.units.rifleman.unlocked);
    assert.equal(next.units.rifleman.level, 1);
    for (const { id } of UNIT_DEFS.slice(1)) assert.isFalse(next.units[id].unlocked);
    const expected = {
      ...before, prestigeMedals: 7 + pending, prestigeCount: 3, prestigeNeedsClear: true, gold: 120, wallLevel: 1,
      units: newGame().units, stageIndex: 0, endlessWave: 0, activeChips: [], chipOptions: [],
      facilityLevels: { teslaGrid: 0, sentryTurret: 0, repairDrone: 0 }, ultimateEnergy: 0,
      runKills: 0, runBossKills: 0, runDamageLog: {},
    };
    assert.deepEqual(JSON.parse(exportGame(next)), expected);
    assert.deepEqual(loadGame(), expected);
    const { savedAt, ...progress } = expected;
    assert.deepEqual(importGame(exportGame(next)), progress);
  });

  test('travel and reload cannot cash in the same campaign or endless records again', () => {
    setState({ stageIndex: 7, highestStageIndex: lastStage, endlessUnlocked: true, bestEndlessWave: 12 });
    assert.isTrue(getState().executePrestige());
    const medals = getState().prestigeMedals;
    getState().teleport(7);
    assert.equal(computePendingPrestigeMedals(loadGame()), 0);
    assert.isFalse(getState().executePrestige());
    getState().enterEndless();
    assert.isFalse(getState().executePrestige());
    assert.equal(getState().prestigeMedals, medals);
    getState().teleport(4);
    getState().advanceStage();
    assert.isTrue(getState().executePrestige());
    assert.isAbove(getState().prestigeMedals, medals);
    assert.equal(getState().prestigeCount, 2);
  });

  test('legacy import and local load default both prestige fields to zero', () => {
    const legacy = JSON.parse(exportGame({ ...newGame(), gems: 123 }));
    delete legacy.prestigeMedals;
    delete legacy.prestigeCount;
    delete legacy.prestigeNeedsClear;
    const json = JSON.stringify(legacy);
    localStorage.setItem(SAVE_KEY, json);
    for (const result of [loadGame(), importGame(json)]) {
      assert.ok(result);
      assert.deepEqual([result.gems, result.prestigeMedals, result.prestigeCount], [123, 0, 0]);
    }
    assert.isNull(importGame(JSON.stringify({ ...legacy, prestigeMedals: -1 })));
    assert.isNull(importGame(JSON.stringify({ ...legacy, prestigeCount: 1.5 })));
  });

  test('one hour adds exactly two supply gems once without crediting estimated kills', () => {
    assert.equal(calculateOfflineEarnings(0, 100, 0, 3599999).gems, 2);
    assert.equal(calculateOfflineEarnings(0, 100, 0, 3600000).gems, 5);
    assert.equal(calculateOfflineEarnings(0, 100, 0, 86400000).gems, 19);
    const { gems, totalKills, resume, claimOffline } = getState();
    resume(Date.now() - 3600000);
    assert.isAbove(getState().offline!.estimatedKills, 0);
    claimOffline();
    claimOffline();
    assert.equal(getState().gems, gems + 5);
    assert.equal(getState().totalKills, totalKills);
  });
});

describe('Z40 elemental socketed gems', () => {
  test('defines 5 elemental gems with 5 ascending tiers and helper math', () => {
    assert.deepEqual(GEM_TYPES, ['ruby', 'sapphire', 'emerald', 'amethyst', 'topaz']);
    for (const type of GEM_TYPES) {
      const def = GEM_DEFS[type];
      assert.lengthOf(def.values, 5);
      for (let tier = 1 as 1 | 2 | 3 | 4; tier <= 4; tier = (tier + 1) as 1 | 2 | 3 | 4) {
        assert.isBelow(getGemBonusValue(type, tier), getGemBonusValue(type, (tier + 1) as 2 | 3 | 4 | 5));
      }
    }
    assert.deepEqual(getHeroGemBonuses({ laosi: { type: 'ruby', tier: 3 } }, 'laosi'),
      { damagePct: 20, fireRatePct: 0, critChancePct: 0, critDamagePct: 0 });
    assert.deepEqual(getHeroGemBonuses({ laosi: { type: 'ruby', tier: 3 } }, 'yanxiong'),
      { damagePct: 0, fireRatePct: 0, critChancePct: 0, critDamagePct: 0 });
    assert.equal(getGlobalGemGoldBonus({
      laosi: { type: 'topaz', tier: 2 },
      yanxiong: { type: 'topaz', tier: 4 },
      laopeng: { type: 'ruby', tier: 5 },
    }), 10 + 25);
  });

  test('socketing, swapping, and unsocketing return old gems safely without losing count', () => {
    const store = getState();
    assert.isFalse(store.socketGem('laosi', 'ruby', 1));
    assert.isFalse(store.unsocketGem('laosi'));
    store.grantGem('ruby', 1, 2);
    store.grantGem('sapphire', 2, 1);
    assert.isTrue(getState().socketGem('laosi', 'ruby', 1));
    assert.deepEqual(getState().equippedGems.laosi, { type: 'ruby', tier: 1 });
    assert.equal(getState().gemInventory[getGemKey('ruby', 1)], 1);
    assert.isTrue(getState().socketGem('laosi', 'sapphire', 2));
    assert.deepEqual(getState().equippedGems.laosi, { type: 'sapphire', tier: 2 });
    assert.equal(getState().gemInventory[getGemKey('ruby', 1)], 2);
    assert.isUndefined(getState().gemInventory[getGemKey('sapphire', 2)]);
    assert.isTrue(getState().unsocketGem('laosi'));
    assert.isUndefined(getState().equippedGems.laosi);
    assert.equal(getState().gemInventory[getGemKey('sapphire', 2)], 1);
  });

  test('combineGems, T5 cap, and cascading combineAllGems work accurately', () => {
    getState().grantGem('emerald', 1, 2);
    assert.isFalse(getState().combineGems('emerald', 1));
    getState().grantGem('emerald', 1, 1);
    assert.isTrue(getState().combineGems('emerald', 1));
    assert.isUndefined(getState().gemInventory[getGemKey('emerald', 1)]);
    assert.equal(getState().gemInventory[getGemKey('emerald', 2)], 1);

    getState().grantGem('emerald', 5, 6);
    assert.isFalse(getState().combineGems('emerald', 5));

    getState().grantGem('ruby', 1, 9);
    assert.equal(countCombinableGems(getState().gemInventory), 4);
    assert.equal(getState().combineAllGems(), 4);
    assert.isUndefined(getState().gemInventory[getGemKey('ruby', 1)]);
    assert.isUndefined(getState().gemInventory[getGemKey('ruby', 2)]);
    assert.equal(getState().gemInventory[getGemKey('ruby', 3)], 1);
    assert.equal(getState().combineAllGems(), 0);
  });

  test('craftRandomGem spends shards, and boss/elite kills drop T1 gems', () => {
    setState({ relicShards: 1 });
    assert.isFalse(getState().craftRandomGem());
    setState({ relicShards: GEM_CRAFT_SHARD_COST });
    const random = vi.spyOn(Math, 'random').mockReturnValue(0);
    assert.isTrue(getState().craftRandomGem());
    assert.equal(getState().relicShards, 0);
    assert.equal(getState().gemInventory[getGemKey('ruby', 1)], 1);

    random.mockReturnValue(0.25);
    getState().addGoldAndKill(50, true, true);
    assert.equal(getState().gemInventory[getGemKey('sapphire', 1)], 1);

    random.mockReturnValue(0.2);
    getState().addGoldAndKill(20, true, false, undefined, true);
    assert.isAtLeast(Object.values(getState().gemInventory).reduce((sum, n) => sum + n, 0), 3);
  });

  test('socketed gems modify hero combat stats, global gold multiplier, build breakdown, and save/import cleanly', () => {
    const baseDps = getState().getTotalDps();
    getState().grantGem('ruby', 5, 1);
    getState().grantGem('topaz', 3, 1);
    getState().socketGem('laosi', 'ruby', 5);
    getState().socketGem('yanxiong', 'topaz', 3);

    assert.isAbove(getState().getTotalDps(), baseDps);
    const { talentLevels, equippedGems } = getState();
    const stats = combatStats(talentLevels, [], [], Date.now(), undefined, [], undefined, {}, null, [], 0, {}, [], [], equippedGems);
    const laosiAtk = unitAttack(UNIT_DEFS[0], unitAtLevel('rifleman', 1), stats);
    assert.equal(laosiAtk.damage, Math.round(18 * 1.48));

    const breakdown = computeBuildBreakdown(getState());
    assert.equal(breakdown.gemGoldBonus, 16);
    assert.equal(getState().addGoldAndKill(100), 116);

    const exported = exportGame(getState());
    const imported = importGame(exported);
    assert.ok(imported);
    assert.deepEqual(imported!.equippedGems, equippedGems);

    const legacy = JSON.parse(exported);
    delete legacy.gemInventory;
    delete legacy.equippedGems;
    localStorage.setItem(SAVE_KEY, JSON.stringify(legacy));
    assert.deepEqual(loadGame().gemInventory, {});
    assert.deepEqual(loadGame().equippedGems, {});
    assert.deepEqual(importGame(JSON.stringify(legacy))?.equippedGems, {});
  });
});

describe('Z41 tactical formations & commander chronicle', () => {
  test('cycles 3 formations cleanly and applies assault/bastion combat trade-offs', () => {
    assert.lengthOf(FORMATION_DEFS, 3);
    assert.equal(getState().formationId, 'balanced');
    assert.equal(nextFormationId('balanced'), 'assault');
    assert.equal(nextFormationId('assault'), 'bastion');
    assert.equal(nextFormationId('bastion'), 'balanced');

    const { talentLevels } = getState();
    const balanced = combatStats(talentLevels, [], [], Date.now(), undefined, [], undefined, {}, null, [], 0, {}, [], [], {}, 'balanced');
    const assault = combatStats(talentLevels, [], [], Date.now(), undefined, [], undefined, {}, null, [], 0, {}, [], [], {}, 'assault');
    const bastion = combatStats(talentLevels, [], [], Date.now(), undefined, [], undefined, {}, null, [], 0, {}, [], [], {}, 'bastion');

    assert.closeTo(assault.damage / balanced.damage, 1.15, 1e-6);
    assert.closeTo(assault.critChance - balanced.critChance, 0.04, 1e-6);
    assert.closeTo(assault.knockback / balanced.knockback, 0.85, 1e-6);
    assert.closeTo(bastion.damage / balanced.damage, 0.9, 1e-6);
    assert.closeTo(bastion.rate / balanced.rate, 1.08, 1e-6);
    assert.closeTo(bastion.knockback / balanced.knockback, 1.25, 1e-6);

    getState().cycleFormation();
    assert.equal(getState().formationId, 'assault');
    assert.equal(computeBuildBreakdown(getState()).formation.id, 'assault');
    assert.equal(getFormationDef('assault').name, '狂攻阵型');

    const exported = exportGame(getState());
    assert.equal(importGame(exported)?.formationId, 'assault');
    const legacy = JSON.parse(exported);
    delete legacy.formationId;
    assert.equal(importGame(JSON.stringify(legacy))?.formationId, 'balanced');
  });

  test('chronicle deduplicates entries, caps at max, records T4+ gem synthesis, and derives career milestones', () => {
    let list = recordChronicleEntry([], { id: 'a', kind: 'chapter', title: '一章', detail: '突破', date: '2026-12-28' });
    list = recordChronicleEntry(list, { id: 'a', kind: 'chapter', title: '重复', detail: '忽略', date: '2026-12-28' });
    assert.lengthOf(list, 1);

    for (let i = 0; i < CHRONICLE_MAX_ENTRIES + 5; i++) {
      list = recordChronicleEntry(list, { id: `m-${i}`, kind: 'gem', title: `条目${i}`, detail: '', date: '2026-12-28' });
    }
    assert.lengthOf(list, CHRONICLE_MAX_ENTRIES);

    // Combining to T4 gem automatically logs a chronicle milestone
    getState().grantGem('ruby', 3, 3);
    assert.isTrue(getState().combineGems('ruby', 3));
    assert.isTrue(getState().chronicle.some(item => item.id === 'gem-ruby-4'));

    // Deriving career milestones works for existing progress without duplicating stored entries
    const derived = deriveCareerChronicle({
      chronicle: getState().chronicle,
      highestStageIndex: 12,
      endlessUnlocked: true,
      bestEndlessWave: 10,
      prestigeCount: 2,
      prestigeMedals: 14,
      bestTrialDamage: 80_000,
    });
    assert.isTrue(derived.some(item => item.id === 'chapter-1'));
    assert.isTrue(derived.some(item => item.id === 'endless-unlock'));
    assert.isTrue(derived.some(item => item.id === 'prestige-2'));
    assert.isTrue(derived.some(item => item.id === 'trial-50k'));

    // Round-trips cleanly in export/import and migrates legacy saves
    const exported = exportGame(getState());
    assert.deepEqual(importGame(exported)?.chronicle, getState().chronicle);
    const legacy = JSON.parse(exported);
    delete legacy.chronicle;
    assert.deepEqual(importGame(JSON.stringify(legacy))?.chronicle, []);
  });
});

describe('Z42 daily boss bounty & low-power mode', () => {
  test('daily boss bounty deterministically picks a boss, tracks target kills, pays rewards once, and integrates with claim-all', () => {
    const today = localDateKey();
    const bounty = getDailyBossBounty(today);
    assert.equal(bounty.date, today);
    assert.equal(getDailyBossBounty(today).bossId, bounty.bossId);
    assert.isFalse(canClaimBossBounty(getState(), today));
    assert.isFalse(getState().claimBossBounty());

    // Defeating today's target boss completes the bounty
    setState({ stageIndex: bounty.stageIndex, waveIndex: 4 });
    const gemsBefore = getState().gems;
    const shardsBefore = getState().relicShards;
    getState().addGoldAndKill(100, true, true);
    assert.equal(getState().bossBountyKills, 1);
    assert.isTrue(canClaimBossBounty(getState(), today));
    assert.isTrue(getState().claimBossBounty());
    assert.isFalse(getState().claimBossBounty());
    assert.equal(getState().gems, gemsBefore + BOSS_BOUNTY_REWARD.gems);
    assert.equal(getState().relicShards, shardsBefore + 1 + BOSS_BOUNTY_REWARD.shards);
    assert.isTrue(Object.keys(getState().gemInventory).some(k => k.endsWith(':2')));

    // Also works via claimAllActivityRewards
    setState({ bossBountyDate: today, bossBountyKills: 1, bossBountyClaimed: false });
    const summary = getState().claimAllActivityRewards();
    assert.isAtLeast(summary.claimedCount, 1);
    assert.isTrue(getState().bossBountyClaimed);
  });

  test('lowPowerMode toggles cleanly, persists, and migrates legacy saves to false', () => {
    assert.isFalse(getState().lowPowerMode);
    getState().setSettings({ lowPowerMode: true });
    assert.isTrue(getState().lowPowerMode);
    assert.isTrue(loadGame().lowPowerMode);

    const exported = exportGame(getState());
    assert.isTrue(importGame(exported)?.lowPowerMode);
    const legacy = JSON.parse(exported);
    delete legacy.lowPowerMode;
    delete legacy.bossBountyDate;
    delete legacy.bossBountyKills;
    delete legacy.bossBountyClaimed;
    const migrated = importGame(JSON.stringify(legacy));
    assert.ok(migrated);
    assert.isFalse(migrated!.lowPowerMode);
    assert.equal(migrated!.bossBountyKills, 0);
    assert.isFalse(migrated!.bossBountyClaimed);
  });
});

describe('Z43 gem resonance, peak DPS record & cheapest facility upgrade', () => {
  test('5-hero gem resonance activates tier 1 (+10% dmg) and tier 2 (+20% dmg, +5% crit) at total tier >= 15', () => {
    const empty = getGemResonance({});
    assert.equal(empty.tier, 0);
    assert.equal(empty.damageMult, 1);

    const tier1 = getGemResonance({
      laosi: { type: 'ruby', tier: 1 },
      yanxiong: { type: 'sapphire', tier: 1 },
      laopeng: { type: 'emerald', tier: 1 },
      xiaoshuo: { type: 'amethyst', tier: 1 },
      wangmengxin: { type: 'topaz', tier: 1 },
    });
    assert.equal(tier1.tier, 1);
    assert.equal(tier1.damageMult, 1.1);
    assert.equal(tier1.critChanceBonus, 0);

    const tier2Gems = {
      laosi: { type: 'ruby' as const, tier: 3 as const },
      yanxiong: { type: 'sapphire' as const, tier: 3 as const },
      laopeng: { type: 'emerald' as const, tier: 3 as const },
      xiaoshuo: { type: 'amethyst' as const, tier: 3 as const },
      wangmengxin: { type: 'topaz' as const, tier: 3 as const },
    };
    const tier2 = getGemResonance(tier2Gems);
    assert.equal(tier2.tier, 2);
    assert.equal(tier2.damageMult, 1.2);
    assert.equal(tier2.critChanceBonus, 0.05);

    const { talentLevels } = getState();
    const base = combatStats(talentLevels, [], [], Date.now(), undefined, [], undefined, {}, null, [], 0, {}, [], [], {});
    const boosted = combatStats(talentLevels, [], [], Date.now(), undefined, [], undefined, {}, null, [], 0, {}, [], [], tier2Gems);
    assert.closeTo(boosted.damage / base.damage, 1.2, 1e-6);
    assert.closeTo(boosted.critChance - base.critChance, 0.05, 1e-6);
  });

  test('recordLiveDps tracks monotonic peakDpsRecord and persists/migrates cleanly', () => {
    assert.equal(getState().peakDpsRecord, 0);
    getState().recordLiveDps(1250);
    assert.equal(getState().liveDps, 1250);
    assert.equal(getState().peakDpsRecord, 1250);
    getState().recordLiveDps(800);
    assert.equal(getState().liveDps, 800);
    assert.equal(getState().peakDpsRecord, 1250);
    assert.equal(loadGame().peakDpsRecord, 1250);

    const exported = exportGame(getState());
    assert.equal(importGame(exported)?.peakDpsRecord, 1250);
    const legacy = JSON.parse(exported);
    delete legacy.peakDpsRecord;
    assert.equal(importGame(JSON.stringify(legacy))?.peakDpsRecord, 0);
  });

  test('upgradeCheapestFacility upgrades the lowest-cost affordable facility', () => {
    setState({ gold: 0, facilityLevels: { teslaGrid: 0, sentryTurret: 0, repairDrone: 0 } });
    assert.isFalse(getState().upgradeCheapestFacility());
    setState({ gold: 5000 });
    assert.isTrue(getState().upgradeCheapestFacility());
    const totalLevels = Object.values(getState().facilityLevels).reduce((sum, n) => sum + n, 0);
    assert.equal(totalLevels, 1);
  });
});

describe('Z44 auto-socket gems & bulk high-rarity weapon lock', () => {
  test('planAutoSocketGems conserves every gem and prioritizes DPS vs gold mode accurately', () => {
    const inv = { 'ruby:4': 1, 'sapphire:3': 1, 'emerald:2': 2, 'topaz:1': 2, 'amethyst:1': 1 };
    const dpsPlan = planAutoSocketGems(inv, {}, 'dps');
    assert.equal(dpsPlan.changed, 5);
    assert.deepEqual(dpsPlan.equippedGems.laosi, { type: 'ruby', tier: 4 });
    assert.deepEqual(dpsPlan.equippedGems.yanxiong, { type: 'sapphire', tier: 3 });
    const dpsTotal = Object.keys(dpsPlan.equippedGems).length
      + Object.values(dpsPlan.gemInventory).reduce((s, n) => s + n, 0);
    assert.equal(dpsTotal, 7);

    const goldPlan = planAutoSocketGems(dpsPlan.gemInventory, dpsPlan.equippedGems, 'gold');
    assert.deepEqual(goldPlan.equippedGems.laosi, { type: 'topaz', tier: 1 });
    assert.deepEqual(goldPlan.equippedGems.yanxiong, { type: 'topaz', tier: 1 });
    assert.deepEqual(goldPlan.equippedGems.laopeng, { type: 'ruby', tier: 4 });
    const goldTotal = Object.keys(goldPlan.equippedGems).length
      + Object.values(goldPlan.gemInventory).reduce((s, n) => s + n, 0);
    assert.equal(goldTotal, 7);
  });

  test('autoSocketBestGems equips best gems in store and returns 0 when already optimal', () => {
    getState().grantGem('ruby', 3, 2);
    getState().grantGem('sapphire', 2, 3);
    assert.equal(getState().autoSocketBestGems('dps'), 5);
    assert.equal(getGemResonance(getState().equippedGems).tier, 1);
    assert.equal(getState().autoSocketBestGems('dps'), 0);
  });

  test('lockHighRarityWeapons protects epic/legendary gear from salvageUnusedWeapons', () => {
    const epic = rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'epic' });
    const rare = { ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' }), rarity: 'rare' as const };
    const legendary = { ...rollWeapon({ stageIndex: 15, endlessWave: 0, minRarity: 'legendary' }), rarity: 'legendary' as const };
    setState({ weaponInventory: [rare, epic, legendary] });
    assert.equal(getState().lockHighRarityWeapons(), 2);
    assert.equal(getState().lockHighRarityWeapons(), 0);
    assert.isTrue(getState().salvageUnusedWeapons());
    assert.lengthOf(getState().weaponInventory, 2);
    assert.isTrue(getState().weaponInventory.every(item => item.locked));
  });

  test('autoSocketBestGems respects offline lock and does nothing when bag is empty', () => {
    assert.equal(getState().autoSocketBestGems('dps'), 0);
    getState().grantGem('ruby', 2, 1);
    setState({ offline: { seconds: 120, gold: 100, gems: 1, estimatedKills: 5 } });
    assert.equal(getState().autoSocketBestGems('dps'), 0);
    assert.equal(getState().lockHighRarityWeapons(), 0);
  });
});

describe('Z45 formation radio banter & gold-mode gem auto-socket', () => {
  test('formation switch triggers distinct hero radio callout in toast', () => {
    getState().setFormation('assault');
    assert.include(getState().toast?.message ?? '', pickFormationBanter('assault').line);
    getState().setFormation('bastion');
    assert.include(getState().toast?.message ?? '', pickFormationBanter('bastion').line);
    getState().setFormation('balanced');
    assert.include(getState().toast?.message ?? '', pickFormationBanter('balanced').line);
  });

  test('autoSocketBestGems supports gold farming preset in store', () => {
    getState().grantGem('ruby', 4, 2);
    getState().grantGem('topaz', 2, 3);
    assert.equal(getState().autoSocketBestGems('gold'), 5);
    assert.equal(getGlobalGemGoldBonus(getState().equippedGems), 30);
    assert.include(getState().toast?.message ?? '', '刷金');
  });
});

describe('Z46 tactical build advisor', () => {
  test('surfaces up to 3 prioritized one-tap upgrade tips and clears them as actions execute', () => {
    const emptyTips = evaluateBuildTips({
      state: newGame(),
      claimableActivities: 0,
      hasCheapestFacility: false,
      hasCheapestTalent: false,
    });
    assert.isEmpty(emptyTips);

    getState().grantGem('ruby', 1, 3);
    const tips = evaluateBuildTips({
      state: getState(),
      claimableActivities: 2,
      hasCheapestFacility: true,
      hasCheapestTalent: true,
    });
    assert.lengthOf(tips, 3);
    assert.deepEqual(tips.map(t => t.id), ['claim-activity', 'combine-gems', 'socket-gems']);

    // Executing combine + socket removes those tips cleanly
    assert.equal(getState().combineAllGems(), 1);
    assert.equal(getState().autoSocketBestGems('dps'), 1);
    const afterTips = evaluateBuildTips({
      state: getState(),
      claimableActivities: 0,
      hasCheapestFacility: true,
      hasCheapestTalent: true,
    });
    assert.deepEqual(afterTips.map(t => t.id), ['upgrade-facility', 'upgrade-talent']);
  });
});

describe('Z47 last stand crisis passive', () => {
  test('activates strictly at <= 30% breach HP outside trial mode and boosts damage, fire rate, and knockback', () => {
    assert.isFalse(isLastStandActive(7, 20, false));
    assert.isTrue(isLastStandActive(6, 20, false));
    assert.isTrue(isLastStandActive(1, 20, false));
    assert.isFalse(isLastStandActive(0, 20, false));
    assert.isFalse(isLastStandActive(3, 20, true));

    const { talentLevels } = getState();
    const normal = combatStats(talentLevels, [], [], Date.now(), undefined, [], undefined, {}, null, [], 0, {}, [], [], {}, 'balanced', false);
    const crisis = combatStats(talentLevels, [], [], Date.now(), undefined, [], undefined, {}, null, [], 0, {}, [], [], {}, 'balanced', true);
    assert.closeTo(crisis.damage / normal.damage, LAST_STAND_BONUS.damageMult, 1e-6);
    assert.closeTo(crisis.rate / normal.rate, LAST_STAND_BONUS.rateMult, 1e-6);
    assert.closeTo(crisis.knockback / normal.knockback, LAST_STAND_BONUS.knockbackMult, 1e-6);

    setState({ breachHp: 5, breachMaxHp: 20 });
    const breakdown = computeBuildBreakdown(getState());
    assert.isTrue(breakdown.lastStand);
    assert.equal(breakdown.attackSources.lastStand, LAST_STAND_BONUS.damageMult);
  });
});

describe('Z48 weapon sorting & unsocket all gems', () => {
  test('sortWeapons orders by score, rarity, or enhance level without mutating input', () => {
    assert.lengthOf(WEAPON_SORT_MODES, 4);
    const base = rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' });
    const wRareHighEnh = { ...base, id: 'rare-hi', rarity: 'rare' as const, enhanceLevel: 8, affixes: [{ type: 'atkPct' as const, value: 10 }] };
    const wLegendLowEnh = { ...base, id: 'leg-lo', rarity: 'legendary' as const, enhanceLevel: 0, affixes: [{ type: 'atkPct' as const, value: 30 }] };
    const wEpicMid = { ...base, id: 'epic-mid', rarity: 'epic' as const, enhanceLevel: 4, affixes: [{ type: 'atkPct' as const, value: 20 }] };
    const input = [wRareHighEnh, wEpicMid, wLegendLowEnh];

    assert.equal(sortWeapons(input, 'rarity')[0].id, 'leg-lo');
    assert.equal(sortWeapons(input, 'enhance')[0].id, 'rare-hi');
    assert.equal(sortWeapons(input, 'score')[0].id, 'leg-lo');
    assert.deepEqual(input.map(w => w.id), ['rare-hi', 'epic-mid', 'leg-lo']);
  });

  test('unsocketAllGems returns all equipped gems to bag and enables immediate combining', () => {
    assert.equal(getState().unsocketAllGems(), 0);
    getState().grantGem('ruby', 1, 3);
    getState().socketGem('laosi', 'ruby', 1);
    getState().socketGem('yanxiong', 'ruby', 1);
    getState().socketGem('laopeng', 'ruby', 1);
    assert.equal(getState().unsocketAllGems(), 3);
    assert.deepEqual(getState().equippedGems, {});
    assert.equal(getState().gemInventory['ruby:1'], 3);
    assert.equal(getState().combineAllGems(), 1);
    assert.equal(getState().gemInventory['ruby:2'], 1);
  });
});

describe('Z49 one-tap gem optimize & cheapest skill upgrade', () => {
  test('optimizeAllGems pools equipped + bagged gems, combines them, and re-sockets optimally in one call', () => {
    getState().grantGem('ruby', 1, 3);
    getState().socketGem('laosi', 'ruby', 1);
    getState().socketGem('yanxiong', 'ruby', 1);
    // 2 equipped + 1 in bag = 3 T1 rubies -> should combine into 1 T2 ruby and socket onto laosi
    const res = getState().optimizeAllGems('dps');
    assert.equal(res.combined, 1);
    assert.equal(res.equipped, 1);
    assert.deepEqual(getState().equippedGems.laosi, { type: 'ruby', tier: 2 });
    assert.deepEqual(getState().gemInventory, {});
    // Running again when already optimal does nothing
    assert.deepEqual(getState().optimizeAllGems('dps'), { combined: 0, equipped: 0 });
  });

  test('upgradeCheapestSkill picks the lowest-cost affordable active skill or hero buff', () => {
    setState({ gems: 0 });
    assert.isFalse(getState().upgradeCheapestSkill());
    setState({ gems: 100 });
    const totalBefore = Object.values(getState().skillLevels).reduce((s, n) => s + n, 0)
      + Object.values(getState().heroBuffLevels).reduce((s, n) => s + n, 0);
    assert.isTrue(getState().upgradeCheapestSkill());
    const totalAfter = Object.values(getState().skillLevels).reduce((s, n) => s + n, 0)
      + Object.values(getState().heroBuffLevels).reduce((s, n) => s + n, 0);
    assert.equal(totalAfter, totalBefore + 1);
  });
});

describe('Z50 v4.0 full lifecycle end-to-end integration', () => {
  test('end-to-end v4.0 flow: gems resonance, formation, last stand, peak DPS, daily boss bounty, chronicle, sort & save round-trip', () => {
    const today = localDateKey();
    const bounty = getDailyBossBounty(today);

    // 1. Build gems to activate Tier-2 Radiant Ring Resonance (5 heroes, total tier >= 15)
    for (const type of GEM_TYPES) getState().grantGem(type, 3, 1);
    const opt = getState().optimizeAllGems('dps');
    assert.equal(opt.equipped, 5);
    assert.equal(getGemResonance(getState().equippedGems).tier, 2);

    // 2. Switch to Assault formation & trigger Last Stand crisis passive
    getState().setFormation('assault');
    setState({ breachHp: 4, breachMaxHp: 20, stageIndex: bounty.stageIndex, highestStageIndex: bounty.stageIndex, waveIndex: 4 });
    const breakdown = computeBuildBreakdown(getState());
    assert.equal(breakdown.formation.id, 'assault');
    assert.equal(breakdown.gemResonance.tier, 2);
    assert.isTrue(breakdown.lastStand);

    // 3. Record peak live DPS & defeat today's Boss Bounty target
    getState().recordLiveDps(88_888);
    assert.equal(getState().peakDpsRecord, 88_888);
    getState().addGoldAndKill(200, true, true);
    assert.isTrue(canClaimBossBounty(getState(), today));
    assert.isTrue(getState().claimBossBounty());

    // 4. Combine to T4 gem to record chronicle entry & verify lowPowerMode + skill/facility one-tap
    getState().grantGem('ruby', 3, 3);
    assert.isTrue(getState().combineGems('ruby', 3));
    assert.isTrue(getState().chronicle.some(item => item.id === 'gem-ruby-4'));
    getState().setSettings({ lowPowerMode: true });
    setState({ gold: 5000, gems: 100 });
    assert.isTrue(getState().upgradeCheapestFacility());
    assert.isTrue(getState().upgradeCheapestSkill());

    // 5. Full export -> import round-trip preserves every v4.0 field intact
    const exported = exportGame(getState());
    const restored = importGame(exported);
    assert.ok(restored);
    assert.equal(restored!.formationId, 'assault');
    assert.equal(restored!.peakDpsRecord, 88_888);
    assert.isTrue(restored!.bossBountyClaimed);
    assert.isTrue(restored!.lowPowerMode);
    assert.equal(getGemResonance(restored!.equippedGems).tier, 2);
    assert.isTrue(restored!.chronicle.some(item => item.id === 'gem-ruby-4'));
  });
});

describe('Z51 dynamic battlefield weather', () => {
  test('cycles 4 weather states across campaign stages & endless waves, stays clear in DPS trial, and applies combat/cooldown bonuses', () => {
    assert.lengthOf(WEATHER_DEFS, 4);
    assert.equal(getStageWeather(0, 0, false).id, 'clear');
    assert.equal(getStageWeather(1, 0, false).id, 'acid-rain');
    assert.equal(getStageWeather(2, 0, false).id, 'thunderstorm');
    assert.equal(getStageWeather(3, 0, false).id, 'frost-mist');
    assert.equal(getStageWeather(1, 0, true).id, 'clear');
    assert.equal(getStageWeather(0, 3, false).id, 'acid-rain');

    const { talentLevels } = getState();
    const clear = combatStats(talentLevels, [], [], Date.now(), undefined, [], undefined, {}, null, [], 0, {}, [], [], {}, 'balanced', false, WEATHER_DEFS[0]);
    const acid = combatStats(talentLevels, [], [], Date.now(), undefined, [], undefined, {}, null, [], 0, {}, [], [], {}, 'balanced', false, WEATHER_DEFS[1]);
    const frost = combatStats(talentLevels, [], [], Date.now(), undefined, [], undefined, {}, null, [], 0, {}, [], [], {}, 'balanced', false, WEATHER_DEFS[3]);

    assert.closeTo(acid.damage / clear.damage, 1.08, 1e-6);
    assert.closeTo(frost.knockback / clear.knockback, 1.15, 1e-6);

    setState({ stageIndex: 2, endlessWave: 0 });
    const stormBreakdown = computeBuildBreakdown(getState());
    assert.equal(stormBreakdown.weather.id, 'thunderstorm');
    assert.closeTo(stormBreakdown.skillCooldownReduction, 0.1, 1e-6);
  });
});

describe('Z52 endless wave milestones', () => {
  test('pays gems, shards, and tiered elemental gems once per milestone and integrates with claimAllActivityRewards', () => {
    assert.lengthOf(ENDLESS_MILESTONES, 5);
    assert.isFalse(getState().claimEndlessMilestone(5));

    setState({ highestStageIndex: 15, endlessUnlocked: true, bestEndlessWave: 12 });
    assert.deepEqual(getClaimableEndlessMilestones(12, []).map(m => m.wave), [5, 10]);

    const gemsBefore = getState().gems;
    const shardsBefore = getState().relicShards;
    assert.isTrue(getState().claimEndlessMilestone(5));
    assert.isFalse(getState().claimEndlessMilestone(5));
    assert.equal(getState().gems, gemsBefore + 10);
    assert.equal(getState().relicShards, shardsBefore + 1);
    assert.equal(getState().gemInventory['ruby:2'], 1);

    // Remaining wave-10 milestone collected via claimAllActivityRewards
    const summary = getState().claimAllActivityRewards();
    assert.isAtLeast(summary.claimedCount, 1);
    assert.include(getState().claimedEndlessMilestones, 10);
    assert.equal(getState().gemInventory['sapphire:2'], 1);

    // Export/import round-trip & legacy save compatibility
    const exported = exportGame(getState());
    assert.deepEqual(importGame(exported)?.claimedEndlessMilestones, [5, 10]);
    const legacy = JSON.parse(exported);
    delete legacy.claimedEndlessMilestones;
    assert.deepEqual(importGame(JSON.stringify(legacy))?.claimedEndlessMilestones, []);
  });
});

describe('Z53 cheapest relic forge & build advisor relic tip', () => {
  test('upgradeCheapestRelic upgrades the lowest-level relic using shards and integrates with advisor', () => {
    setState({ relicShards: 0 });
    assert.isFalse(getState().upgradeCheapestRelic());

    setState({ relicShards: 10 });
    const tips = evaluateBuildTips({
      state: getState(),
      claimableActivities: 0,
      hasCheapestFacility: false,
      hasCheapestTalent: false,
      hasCheapestRelic: true,
    });
    assert.deepEqual(tips.map(t => t.id), ['upgrade-relic']);

    assert.isTrue(getState().upgradeCheapestRelic());
    const totalRelicLevels = Object.values(getState().relicLevels).reduce((sum, lvl) => sum + lvl, 0);
    assert.equal(totalRelicLevels, 1);
  });
});

describe('Z54 tactical supply flare shop item', () => {
  test('flare spends 12 gems to grant gold, +3 wall HP, +25 ultimate energy, and a T1 elemental gem', () => {
    setState({ gems: 10, breachHp: 10, breachMaxHp: 20, ultimateEnergy: 40 });
    getState().buyItem('flare');
    assert.equal(getState().gems, 10);

    const goldBefore = getState().gold;
    setState({ gems: 20 });
    getState().buyItem('flare');
    assert.equal(getState().gems, 8);
    assert.isAbove(getState().gold, goldBefore);
    assert.equal(getState().breachHp, 13);
    assert.equal(getState().ultimateEnergy, 65);
    assert.equal(Object.values(getState().gemInventory).reduce((s, n) => s + n, 0), 1);
  });
});

describe('Z55 offline yield preview calculator', () => {
  test('previewOfflineYields returns accurate 1-hour and 8-hour gold & gem projections', () => {
    const preview = previewOfflineYields(1000, 4);
    assert.equal(preview.oneHour.seconds, 3600);
    assert.equal(preview.maxEightHours.seconds, MAX_OFFLINE_SECONDS);
    assert.isAbove(preview.maxEightHours.gold, preview.oneHour.gold * 7);
    assert.equal(preview.oneHour.gems, 5);
    assert.equal(preview.maxEightHours.gems, 19);
  });
});

describe('Z56 build snapshot share formatter', () => {
  test('formatBuildSnapshot produces clean Chinese summary with DPS, formation, and gem resonance', () => {
    for (const type of GEM_TYPES) getState().grantGem(type, 3, 1);
    getState().optimizeAllGems('dps');
    getState().setFormation('assault');
    getState().recordLiveDps(54_321);
    const text = formatBuildSnapshot(getState(), 12_345);
    assert.include(text, 'v8.0');
    assert.include(text, '12,345');
    assert.include(text, '54,321');
    assert.include(text, '狂攻阵型');
    assert.include(text, '璀璨星环共振');
  });
});

describe('Z57 cheapest unit quick upgrade', () => {
  test('upgradeCheapestUnit upgrades the lowest-cost unlocked hero and rejects when gold is insufficient', () => {
    setState({ gold: 0 });
    assert.isFalse(getState().upgradeCheapestUnit());
    const levelBefore = getState().units.rifleman.level;
    setState({ gold: 500 });
    assert.isTrue(getState().upgradeCheapestUnit());
    assert.equal(getState().units.rifleman.level, levelBefore + 1);
  });
});

describe('Z58 enhanceWeaponMax bulk weapon enhancement', () => {
  test('enhances weapon all the way up to affordable cap (+10 max) in one action', () => {
    const weapon = { ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'epic' }), enhanceLevel: 0 };
    setState({ equippedWeapons: { [weapon.heroId]: weapon }, gold: 0 });
    assert.equal(getState().enhanceWeaponMax(weapon.id), 0);

    setState({ gold: 10_000_000 });
    const gained = getState().enhanceWeaponMax(weapon.id);
    assert.equal(gained, 10);
    assert.equal(getState().equippedWeapons[weapon.heroId]?.enhanceLevel, 10);
    assert.equal(getState().enhanceWeaponMax(weapon.id), 0);
  });
});

describe('Z59 enhanceAllEquippedWeapons balanced bulk forging', () => {
  test('enhances all equipped weapons starting from cheapest until gold runs out or all hit +10', () => {
    const w1 = { ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' }), heroId: 'laosi' as const, enhanceLevel: 0 };
    const w2 = { ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'epic' }), heroId: 'yanxiong' as const, enhanceLevel: 0 };
    setState({ equippedWeapons: { laosi: w1, yanxiong: w2 }, gold: 0 });
    assert.equal(getState().enhanceAllEquippedWeapons(), 0);

    setState({ gold: 50_000_000 });
    const gained = getState().enhanceAllEquippedWeapons();
    assert.equal(gained, 20);
    assert.equal(getState().equippedWeapons.laosi?.enhanceLevel, 10);
    assert.equal(getState().equippedWeapons.yanxiong?.enhanceLevel, 10);
    assert.equal(getState().enhanceAllEquippedWeapons(), 0);
  });
});

describe('Z60 daily login streak bonus', () => {
  test('advances streak on consecutive days, resets after a gap, and scales gold bonus at 1/3/7 days', () => {
    assert.equal(getStreakGoldBonus(0), 0);
    assert.equal(getStreakGoldBonus(1), 2);
    assert.equal(getStreakGoldBonus(3), 5);
    assert.equal(getStreakGoldBonus(7), 10);
    assert.equal(getStreakGoldBonus(30), 10);

    const day1 = advanceDailyStreak('', 0, '2026-12-28');
    assert.deepEqual(day1, { streakDays: 1, lastStreakDate: '2026-12-28', incremented: true });
    const sameDay = advanceDailyStreak('2026-12-28', 1, '2026-12-28');
    assert.deepEqual(sameDay, { streakDays: 1, lastStreakDate: '2026-12-28', incremented: false });
    const day2 = advanceDailyStreak('2026-12-28', 1, '2026-12-29');
    assert.deepEqual(day2, { streakDays: 2, lastStreakDate: '2026-12-29', incremented: true });
    const skipped = advanceDailyStreak('2026-12-28', 5, '2026-12-30');
    assert.deepEqual(skipped, { streakDays: 1, lastStreakDate: '2026-12-30', incremented: true });
    assert.equal(previousDateKey('2026-03-01'), '2026-02-28');
  });

  test('checkInDailyStreak applies gold multiplier, breakdown display, and save migration', () => {
    assert.equal(getState().checkInDailyStreak(), 1);
    assert.equal(getState().streakDays, 1);
    setState({ streakDays: 7, lastStreakDate: localDateKey() });
    assert.equal(computeBuildBreakdown(getState()).streakGoldBonus, 10);
    assert.equal(getState().addGoldAndKill(100), 110);

    const exported = exportGame(getState());
    assert.equal(importGame(exported)?.streakDays, 7);
    const legacy = JSON.parse(exported);
    delete legacy.streakDays;
    delete legacy.lastStreakDate;
    assert.equal(importGame(JSON.stringify(legacy))?.streakDays, 0);
  });
});

describe('Z61 weapon rarity filter', () => {
  test('filterWeaponsByRarity filters legendary/epic/rare cleanly without mutating source list', () => {
    assert.lengthOf(WEAPON_RARITY_FILTERS, 5);
    const base = rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' });
    const list = [
      { ...base, id: 'r1', rarity: 'rare' as const },
      { ...base, id: 'e1', rarity: 'epic' as const },
      { ...base, id: 'l1', rarity: 'legendary' as const },
    ];
    assert.lengthOf(filterWeaponsByRarity(list, 'all'), 3);
    assert.deepEqual(filterWeaponsByRarity(list, 'legendary').map(w => w.id), ['l1']);
    assert.deepEqual(filterWeaponsByRarity(list, 'epic').map(w => w.id), ['e1']);
    assert.deepEqual(filterWeaponsByRarity(list, 'rare').map(w => w.id), ['r1']);
  });
});

describe('Z62 smartReforgeWeapon reforge-until-better', () => {
  test('stops early on first upgrade, preserves original weapon if none beat it, and spends exact tries', () => {
    const lowRoll = {
      ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'epic' }),
      rarity: 'epic' as const,
      affixes: [{ type: 'atkPct' as const, value: 1 }, { type: 'critChance' as const, value: 1 }],
    };
    setState({ equippedWeapons: { [lowRoll.heroId]: lowRoll }, relicShards: 10 });
    const res = getState().smartReforgeWeapon(lowRoll.id, 'shard', null, 5);
    assert.isTrue(res.improved);
    assert.equal(res.tries, 1);
    assert.equal(getState().relicShards, 9);
    assert.isAbove(weaponPowerScore(getState().equippedWeapons[lowRoll.heroId]!), weaponPowerScore(lowRoll));

    // When weapon is already maxed out impossibly high, preserves original affixes after cap tries
    const godRoll = {
      ...lowRoll,
      affixes: [{ type: 'atkPct' as const, value: 9999 }, { type: 'critChance' as const, value: 9999 }],
    };
    setState({ equippedWeapons: { [godRoll.heroId]: godRoll }, relicShards: 3 });
    const miss = getState().smartReforgeWeapon(godRoll.id, 'shard', null, 5);
    assert.isFalse(miss.improved);
    assert.equal(miss.tries, 3);
    assert.equal(getState().relicShards, 0);
    assert.deepEqual(getState().equippedWeapons[godRoll.heroId]?.affixes, godRoll.affixes);
  });
});

describe('Z63 forgeWeaponBatch 5x weapon forging', () => {
  test('forges 5 rare+ weapons in one action, spends 5x cost, records codex, and rejects insufficient gems', () => {
    setState({ gems: FORGE_COST * 4 });
    assert.equal(getState().forgeWeaponBatch(5), 0);

    setState({ gems: FORGE_COST * 5 });
    assert.equal(getState().forgeWeaponBatch(5), 5);
    assert.equal(getState().gems, 0);
    assert.lengthOf(getState().weaponInventory, 5);
    assert.isAtLeast(getState().discoveredWeaponKeys.length, 1);
    assert.include(getState().toast?.message ?? '', '5连锻造完成');
  });
});

describe('Z64 batch gem forging & idle farming preset', () => {
  test('craftGemBatch forges 5 T1 gems for 10 shards and applyIdleFarmingPreset enables full AFK suite', () => {
    setState({ relicShards: 9 });
    assert.equal(getState().craftGemBatch(5), 0);
    setState({ relicShards: 10 });
    assert.equal(getState().craftGemBatch(5), 5);
    assert.equal(getState().relicShards, 0);
    assert.equal(Object.values(getState().gemInventory).reduce((s, n) => s + n, 0), 5);

    setState({ autoCast: false, autoPickChips: false, autoUpgradeEnabled: false, lowPowerMode: false });
    getState().applyIdleFarmingPreset();
    assert.isTrue(getState().autoCast);
    assert.isTrue(getState().autoPickChips);
    assert.isTrue(getState().autoUpgradeEnabled);
    assert.isTrue(getState().lowPowerMode);
  });
});

describe('Z65 perfect defense clear streak', () => {
  test('tracks consecutive flawless campaign clears, awards a bonus gem every 3rd streak, and resets on damage', () => {
    assert.equal(nextPerfectStreak(2, true), 3);
    assert.equal(nextPerfectStreak(2, false), 0);
    assert.equal(perfectStreakGoldBonusPct(3), 30);
    assert.equal(perfectStreakGoldBonusPct(9), 50);
    assert.isTrue(isPerfectStreakMilestone(3));
    assert.isFalse(isPerfectStreakMilestone(2));

    setState({ breachHp: 20, breachMaxHp: 20, perfectClearStreak: 2 });
    const gemsBefore = Object.values(getState().gemInventory).reduce((s, n) => s + n, 0);
    getState().advanceStage();
    assert.equal(getState().perfectClearStreak, 3);
    assert.equal(Object.values(getState().gemInventory).reduce((s, n) => s + n, 0), gemsBefore + 1);

    // Clearing with damaged wall resets streak to 0
    setState({ breachHp: 15, breachMaxHp: 20 });
    getState().advanceStage();
    assert.equal(getState().perfectClearStreak, 0);

    // Export/import & legacy save compatibility
    setState({ perfectClearStreak: 4 });
    const exported = exportGame(getState());
    assert.equal(importGame(exported)?.perfectClearStreak, 4);
    const legacy = JSON.parse(exported);
    delete legacy.perfectClearStreak;
    assert.equal(importGame(JSON.stringify(legacy))?.perfectClearStreak, 0);
  });
});

describe('Z66 salvage yield preview & bag rarity summary', () => {
  test('previewUnusedSalvage excludes locked gear and matches exact gold/shard returns; previewBagSummary tallies rarities', () => {
    const base = rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' });
    const w1 = { ...base, id: 's1', rarity: 'rare' as const, locked: false };
    const w2 = { ...base, id: 's2', rarity: 'epic' as const, locked: true };
    const w3 = { ...base, id: 's3', rarity: 'legendary' as const, locked: false };
    const bag = [w1, w2, w3];

    const preview = previewUnusedSalvage(bag);
    assert.equal(preview.count, 2);
    assert.equal(preview.gold, salvageValue(w1).gold + salvageValue(w3).gold);
    assert.equal(preview.shards, salvageValue(w1).shards + salvageValue(w3).shards);

    const summary = previewBagSummary(bag);
    assert.deepEqual(summary, { legendary: 1, epic: 1, rare: 1, common: 0, locked: 1 });
  });
});

describe('Z67 squad power tier badge & upgradeWallMax', () => {
  test('evaluatePowerTier maps DPS across D..EX grades with monotonic progress', () => {
    assert.lengthOf(POWER_TIERS, 8);
    assert.equal(evaluatePowerTier(0).current.grade, 'D');
    assert.equal(evaluatePowerTier(250).current.grade, 'C');
    assert.equal(evaluatePowerTier(25_000).current.grade, 'S');
    const ex = evaluatePowerTier(2_000_000);
    assert.equal(ex.current.grade, 'EX');
    assert.isNull(ex.next);
    assert.equal(ex.progress, 1);
  });

  test('upgradeWallMax upgrades wall cleanly when gold is affordable', () => {
    setState({ gold: 0, wallLevel: 2 });
    assert.equal(getState().upgradeWallMax(), 0);
    setState({ gold: 500_000, buyMode: 'max' });
    const gained = getState().upgradeWallMax();
    assert.isAbove(gained, 0);
    assert.equal(getState().wallLevel, 2 + gained);
  });
});

describe('Z68 gem collection stats', () => {
  test('tallies total gems, highest tier, and equipped tier sum across bag and sockets', () => {
    assert.deepEqual(getGemCollectionStats({}, {}), { totalGems: 0, highestTier: 0, equippedTierTotal: 0 });
    const stats = getGemCollectionStats(
      { 'ruby:2': 3, 'topaz:4': 1 },
      { laosi: { type: 'ruby', tier: 5 }, yanxiong: { type: 'sapphire', tier: 3 } },
    );
    assert.deepEqual(stats, { totalGems: 6, highestTier: 5, equippedTierTotal: 8 });
  });
});

describe('Z69 unlockAllAffordableUnits & advisor unlock tip', () => {
  test('unlocks all affordable locked heroes in one action and surfaces advisor tip when gold suffices', () => {
    setState({ gold: 0 });
    assert.equal(getState().unlockAllAffordableUnits(), 0);

    setState({ gold: 100_000 });
    const tips = evaluateBuildTips({
      state: getState(),
      claimableActivities: 0,
      hasCheapestFacility: false,
      hasCheapestTalent: false,
      hasUnlockableUnits: true,
    });
    assert.equal(tips[0]?.id, 'unlock-units');

    const unlocked = getState().unlockAllAffordableUnits();
    assert.equal(unlocked, 4);
    assert.isTrue(UNIT_DEFS.every(def => getState().units[def.id].unlocked));
    assert.equal(getState().unlockAllAffordableUnits(), 0);
  });
});

describe('Z70 v5.0 one-tap full optimization lifecycle', () => {
  test('runFullOptimization executes claim-all, hero unlock, gem optimize, best equip, and bulk enhance in one call', () => {
    const epic = { ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'epic' }), heroId: 'laosi' as const, enhanceLevel: 0 };
    setState({
      gold: 1_000_000,
      weaponInventory: [epic],
      highestStageIndex: 15,
      endlessUnlocked: true,
      bestEndlessWave: 10,
    });
    getState().grantGem('ruby', 1, 3);

    const summary = getState().runFullOptimization();
    assert.isAtLeast(summary.activities, 2);
    assert.equal(summary.unlockedUnits, 4);
    assert.equal(summary.gemsCombined, 1);
    assert.equal(summary.weaponsEnhanced, 10);
    assert.equal(getState().equippedWeapons.laosi?.id, epic.id);
    assert.equal(getState().equippedWeapons.laosi?.enhanceLevel, 10);
    assert.isTrue(UNIT_DEFS.every(def => getState().units[def.id].unlocked));
  });
});

describe('Z71 weapon roll quality grade', () => {
  test('grades affix roll percentages into 普通/优良/极品/神品 accurately', () => {
    const base = rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'legendary' });
    const god = weaponRollQuality({ ...base, rarity: 'legendary', affixes: [{ type: 'atkPct', value: 999 }] });
    assert.equal(god.grade, '神品');
    assert.equal(god.percent, 100);

    const low = weaponRollQuality({ ...base, rarity: 'legendary', affixes: [{ type: 'atkPct', value: 1 }] });
    assert.equal(low.grade, '普通');
    assert.isBelow(low.percent, 60);

    const empty = weaponRollQuality({ ...base, affixes: [] });
    assert.equal(empty.percent, 0);
  });
});

describe('Z72 quality sort & lockGodRollWeapons', () => {
  test('sorts by roll quality descending and locks high-roll weapons across all rarities', () => {
    const base = rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' });
    const godRare = { ...base, id: 'god-rare', rarity: 'rare' as const, locked: false, affixes: [{ type: 'atkPct' as const, value: 999 }] };
    const lowLegend = { ...base, id: 'low-leg', rarity: 'legendary' as const, locked: false, affixes: [{ type: 'atkPct' as const, value: 1 }] };
    assert.equal(sortWeapons([lowLegend, godRare], 'quality')[0].id, 'god-rare');

    setState({ weaponInventory: [lowLegend, godRare] });
    assert.equal(getState().lockGodRollWeapons(85), 1);
    assert.isTrue(getState().weaponInventory.find(w => w.id === 'god-rare')?.locked);
    assert.isFalse(getState().weaponInventory.find(w => w.id === 'low-leg')?.locked);
  });
});

describe('Z73 bulk talent & skill max upgrades', () => {
  test('upgradeAllAffordableTalents and upgradeAllAffordableSkills upgrade sequentially until funds run out or maxed', () => {
    setState({ gold: 0, gems: 0 });
    assert.equal(getState().upgradeAllAffordableTalents(), 0);
    assert.equal(getState().upgradeAllAffordableSkills(), 0);

    setState({ gold: 100_000, gems: 200 });
    const talents = getState().upgradeAllAffordableTalents();
    assert.isAbove(talents, 5);

    setState({ gems: 200 });
    const skills = getState().upgradeAllAffordableSkills();
    assert.isAbove(skills, 5);
  });
});

describe('Z74 bulk facility upgrade & visual/audio settings reset', () => {
  test('upgradeAllAffordableFacilities upgrades all affordable facilities and resetVisualAudioSettings restores defaults', () => {
    setState({ gold: 0, facilityLevels: { teslaGrid: 0, sentryTurret: 0, repairDrone: 0 } });
    assert.equal(getState().upgradeAllAffordableFacilities(), 0);
    setState({ gold: 500_000 });
    const upgraded = getState().upgradeAllAffordableFacilities();
    assert.isAbove(upgraded, 3);

    setState({ graphicsQuality: 'smooth', lowPowerMode: true, damageNumberMode: 'off', muted: true, volume: 0.2, bgmEnabled: false, hapticsEnabled: false });
    getState().resetVisualAudioSettings();
    assert.equal(getState().graphicsQuality, 'high');
    assert.isFalse(getState().lowPowerMode);
    assert.equal(getState().damageNumberMode, 'full');
    assert.isFalse(getState().muted);
    assert.equal(getState().volume, 1);
    assert.isTrue(getState().bgmEnabled);
    assert.isTrue(getState().hapticsEnabled);
  });
});

describe('Z75 bulk relic shard forging', () => {
  test('upgradeAllAffordableRelics upgrades lowest-level relics evenly until shards run out', () => {
    setState({ relicShards: 0 });
    assert.equal(getState().upgradeAllAffordableRelics(), 0);

    setState({ relicShards: 18 });
    const gained = getState().upgradeAllAffordableRelics();
    assert.isAtLeast(gained, 3);
    const totalLevels = Object.values(getState().relicLevels).reduce((s, n) => s + n, 0);
    assert.equal(totalLevels, gained);
  });
});

describe('Z76 balanced bulk unit upgrades', () => {
  test('upgradeAllAffordableUnits levels up unlocked heroes evenly and respects maxSteps cap', () => {
    setState({ gold: 0 });
    assert.equal(getState().upgradeAllAffordableUnits(10), 0);

    setState({ gold: 10_000_000 });
    getState().unlockAllAffordableUnits();
    const steps = getState().upgradeAllAffordableUnits(12);
    assert.equal(steps, 12);
  });
});

describe('Z77 save backup filename helper', () => {
  test('buildSaveFilename formats clean dated JSON backup filename', () => {
    assert.equal(buildSaveFilename('2026-12-28'), '五雄末日高楼_存档_2026-12-28.json');
  });
});

describe('Z78 best-equip power delta preview', () => {
  test('previewBestEquipChanges counts upgradeable slots and sums net weapon power gain', () => {
    const base = rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' });
    const oldW = { ...base, id: 'old-1', heroId: 'laosi' as const, rarity: 'rare' as const, affixes: [{ type: 'atkPct' as const, value: 5 }] };
    const newW = { ...base, id: 'new-1', heroId: 'laosi' as const, rarity: 'legendary' as const, affixes: [{ type: 'atkPct' as const, value: 30 }] };
    const newW2 = { ...base, id: 'new-2', heroId: 'yanxiong' as const, rarity: 'epic' as const, affixes: [{ type: 'atkPct' as const, value: 20 }] };

    const preview = previewBestEquipChanges({ laosi: oldW }, [newW, newW2]);
    assert.equal(preview.count, 2);
    assert.equal(preview.totalDelta, (weaponPowerScore(newW) - weaponPowerScore(oldW)) + weaponPowerScore(newW2));
    assert.deepEqual(previewBestEquipChanges({ laosi: newW }, [oldW]), { count: 0, totalDelta: 0 });
  });
});

describe('Z79 ascendAllEquippedWeapons bulk rarity ascension', () => {
  test('ascends eligible equipped weapons from rare -> epic -> legendary until funds run out', () => {
    const rareW = { ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' }), heroId: 'laosi' as const, rarity: 'rare' as const };
    const epicW = { ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'epic' }), heroId: 'yanxiong' as const, rarity: 'epic' as const };
    setState({ equippedWeapons: { laosi: rareW, yanxiong: epicW }, gold: 0, relicShards: 0 });
    assert.equal(getState().ascendAllEquippedWeapons(), 0);

    setState({ gold: 10_000_000, relicShards: 100 });
    const count = getState().ascendAllEquippedWeapons();
    assert.equal(count, 3); // laosi: rare->epic->legendary (2) + yanxiong: epic->legendary (1)
    assert.equal(getState().equippedWeapons.laosi?.rarity, 'legendary');
    assert.equal(getState().equippedWeapons.yanxiong?.rarity, 'legendary');
    assert.equal(getState().ascendAllEquippedWeapons(), 0);
  });
});

describe('Z80 full 8-step optimization & unlockAllWeapons lifecycle', () => {
  test('unlockAllWeapons clears bag locks and runFullOptimization ascends + enhances equipped gear end-to-end', () => {
    const rareW = { ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' }), id: 'z80-w', heroId: 'laosi' as const, rarity: 'rare' as const, locked: true, enhanceLevel: 0 };
    setState({ weaponInventory: [rareW], gold: 5_000_000, relicShards: 50 });
    assert.equal(getState().unlockAllWeapons(), 1);
    assert.isFalse(getState().weaponInventory[0].locked);
    assert.equal(getState().unlockAllWeapons(), 0);

    getState().runFullOptimization();
    assert.equal(getState().equippedWeapons.laosi?.rarity, 'legendary');
    assert.equal(getState().equippedWeapons.laosi?.enhanceLevel, 10);
    assert.isTrue(UNIT_DEFS.every(def => getState().units[def.id].unlocked));
  });
});

describe('Z81 black market gold quick-sweep', () => {
  test('buyAllGoldMarketOffers buys gold-priced daily offers without spending gems', () => {
    setState({ gold: 0, gems: 100 });
    assert.equal(getState().buyAllGoldMarketOffers(), 0);
    assert.equal(getState().gems, 100);

    setState({ gold: 500_000, gems: 100 });
    const bought = getState().buyAllGoldMarketOffers();
    assert.equal(bought, 1);
    assert.isAbove(getState().gems, 100);
    assert.equal(getState().buyAllGoldMarketOffers(), 0);
  });
});

describe('Z82 daily free checklist tracker', () => {
  test('tracks all 4 daily free tasks and decreases pending count as each is completed', () => {
    const today = localDateKey();
    assert.lengthOf(getDailyChecklist(getState(), today), 4);
    assert.equal(countPendingDailyTasks(getState(), today), 4);

    getState().claimSupply();
    assert.equal(countPendingDailyTasks(getState(), today), 3);

    setState({ gold: 500_000 });
    getState().buyAllGoldMarketOffers();
    assert.equal(countPendingDailyTasks(getState(), today), 2);

    setState({ wheelDate: today, freeSpinUsed: true, bossBountyDate: today, bossBountyKills: 1, bossBountyClaimed: true });
    assert.equal(countPendingDailyTasks(getState(), today), 0);
  });
});

describe('Z83 runDailyRoutine one-tap free daily routine', () => {
  test('claims supply, spins free wheel, and buys gold market offers without spending gems', () => {
    setState({ gold: 500_000, gems: 50 });
    const res = getState().runDailyRoutine();
    assert.isAtLeast(res.activities, 1);
    assert.isTrue(res.spunFreeWheel);
    assert.equal(res.marketBought, 1);
    assert.isTrue(getState().freeSpinUsed);
    assert.isAtLeast(getState().gems, 50);

    // Running a second time on the same day is a safe no-op
    const second = getState().runDailyRoutine();
    assert.deepEqual(second, { activities: 0, spunFreeWheel: false, marketBought: 0 });
  });
});

describe('Z84 commander account score & recommended specs', () => {
  test('computeAccountScore increases with progression and applyRecommendedSpecs fills only unassigned Lv.15+ heroes', () => {
    const baseScore = computeAccountScore(newGame());
    assert.isAbove(baseScore, 0);

    setState({
      highestStageIndex: 12,
      bestEndlessWave: 15,
      prestigeMedals: 10,
      units: Object.fromEntries(UNIT_DEFS.map(def => [def.id, unitAtLevel(def.id, 15)])),
    });
    assert.isAbove(computeAccountScore(getState()), baseScore);

    assert.equal(getState().applyRecommendedSpecs(), 5);
    assert.equal(getState().applyRecommendedSpecs(), 0);
  });
});

describe('Z85 battle report account score & full optimization spec fill', () => {
  test('formatBattleReport includes commander account score and runFullOptimization auto-applies recommended specs', () => {
    setState({
      units: Object.fromEntries(UNIT_DEFS.map(def => [def.id, unitAtLevel(def.id, 15)])),
      heroSpecs: {},
    });
    const report = formatBattleReport(getState());
    assert.include(report, '综合评分');
    getState().runFullOptimization();
    assert.equal(Object.keys(getState().heroSpecs).length, 5);
  });
});

describe('Z86 gem combine preview', () => {
  test('previewGemCombineResult forecasts cascading multi-tier output without mutating inventory', () => {
    const bag = { 'ruby:1': 9, 'sapphire:1': 3 };
    const preview = previewGemCombineResult(bag);
    assert.equal(preview.totalCombines, 5);
    assert.deepEqual(preview.produced, [
      { type: 'ruby', tier: 3, count: 1 },
      { type: 'ruby', tier: 2, count: 3 },
      { type: 'sapphire', tier: 2, count: 1 },
    ]);
    assert.deepEqual(bag, { 'ruby:1': 9, 'sapphire:1': 3 });
  });
});

describe('Z87 account score scaling & poster rows stability', () => {
  test('buildPosterRows keeps 10 clean paired rows while computeAccountScore rewards gems & weapons', () => {
    const base = newGame();
    assert.lengthOf(buildPosterRows(base), 10);
    const s0 = computeAccountScore(base);
    for (const type of GEM_TYPES) getState().grantGem(type, 4, 1);
    getState().optimizeAllGems('dps');
    assert.isAbove(computeAccountScore(getState()), s0 + 2000);
  });
});

describe('Z88 high-FX combat preset & v5.0 power-tier snapshot', () => {
  test('applyHighFxCombatPreset restores full visual fidelity after idle preset', () => {
    getState().applyIdleFarmingPreset();
    assert.isTrue(getState().lowPowerMode);
    getState().applyHighFxCombatPreset();
    assert.isFalse(getState().lowPowerMode);
    assert.equal(getState().graphicsQuality, 'high');
    assert.equal(getState().damageNumberMode, 'full');
    assert.isTrue(getState().hapticsEnabled);
    assert.include(formatBuildSnapshot(getState(), 25_000), 'S级');
  });
});

describe('Z89 gem tier distribution summary', () => {
  test('counts gems across tiers 1 through 5 from both inventory and equipped slots', () => {
    const dist = getGemTierDistribution(
      { 'ruby:1': 4, 'sapphire:3': 2, 'topaz:5': 1 },
      { laosi: { type: 'ruby', tier: 5 }, yanxiong: { type: 'emerald', tier: 2 } },
    );
    assert.deepEqual(dist, { 1: 4, 2: 1, 3: 2, 4: 0, 5: 2 });
  });
});

describe('Z90 boss slayer momentum passive', () => {
  test('grants +4% team damage per boss slain in current run up to +20% cap and excludes trial mode', () => {
    assert.equal(bossMomentumBonusPct(0), 0);
    assert.equal(bossMomentumBonusPct(3), 12);
    assert.equal(bossMomentumBonusPct(5), 20);
    assert.equal(bossMomentumBonusPct(99), 20);
    assert.closeTo(bossMomentumMultiplier(5), 1.2, 1e-6);

    setState({ runBossKills: 4, trialActive: false });
    const bd = computeBuildBreakdown(getState());
    assert.equal(bd.bossMomentumPct, 16);
    assert.closeTo(bd.attackSources.bossMomentum, 1.16, 1e-6);

    setState({ runBossKills: 4, trialActive: true });
    assert.equal(computeBuildBreakdown(getState()).bossMomentumPct, 0);
  });
});

describe('Z91 battle report gem resonance highlight', () => {
  test('formatBattleReport includes active elemental gem resonance name when all 5 heroes are socketed', () => {
    for (const type of GEM_TYPES) getState().grantGem(type, 3, 1);
    getState().optimizeAllGems('dps');
    assert.include(formatBattleReport(getState()), '璀璨星环共振');
  });
});

describe('Z92 quick theme & wall skin cycling', () => {
  test('cycleTheme and cycleWallSkin rotate strictly among unlocked cosmetics', () => {
    assert.isFalse(getState().cycleTheme());
    assert.isFalse(getState().cycleWallSkin());

    setState({ highestStageIndex: 12, wallLevel: 10, bossKills: 10, prestigeCount: 1 });
    const firstTheme = getState().themeId;
    assert.isTrue(getState().cycleTheme());
    assert.notEqual(getState().themeId, firstTheme);

    const firstSkin = getState().wallSkinId;
    assert.isTrue(getState().cycleWallSkin());
    assert.notEqual(getState().wallSkinId, firstSkin);
  });
});

describe('Z93 prestige gain multiplier preview', () => {
  test('previewPrestigeGain computes exact before/after attack & gold multipliers and net relative boost', () => {
    const locked = previewPrestigeGain({ highestStageIndex: 3, bestEndlessWave: 0, stageIndex: 3, prestigeMedals: 0 });
    assert.equal(locked.pendingMedals, 0);
    assert.equal(locked.atkRelativeGainPct, 0);

    const ready = previewPrestigeGain({ highestStageIndex: 15, bestEndlessWave: 12, stageIndex: 12, prestigeMedals: 5 });
    assert.isAbove(ready.pendingMedals, 0);
    assert.isAbove(ready.nextAtkMult, ready.currentAtkMult);
    assert.isAbove(ready.nextGoldMult, ready.currentGoldMult);
    assert.isAbove(ready.atkRelativeGainPct, 0);
  });
});

describe('Z94 title collection progress & ascendable weapon filter', () => {
  test('getTitleCollectionProgress tracks unlocked titles and filterWeaponsByRarity supports ascendable', () => {
    const start = getTitleCollectionProgress(newGame());
    assert.equal(start.unlocked, 1);
    assert.equal(start.total, COMMANDER_TITLES.length);
    assert.ok(start.nextLocked);

    const base = rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' });
    const bag = [
      { ...base, id: 'r', rarity: 'rare' as const },
      { ...base, id: 'e', rarity: 'epic' as const },
      { ...base, id: 'l', rarity: 'legendary' as const },
    ];
    assert.deepEqual(filterWeaponsByRarity(bag, 'ascendable').map(w => w.id), ['r', 'e']);
  });
});

describe('Z95 account career grade badge', () => {
  test('evaluateAccountGrade maps career score across C..EX tiers cleanly', () => {
    assert.equal(evaluateAccountGrade(100).grade, 'C');
    assert.equal(evaluateAccountGrade(4_500).grade, 'S');
    assert.equal(evaluateAccountGrade(13_000).grade, 'SSS');
    assert.equal(evaluateAccountGrade(20_000).grade, 'EX');
  });
});

describe('Z96 cleanBagSafely smart bag cleanup', () => {
  test('protects epic/legendary and >=85% god-roll weapons while salvaging low-roll clutter', () => {
    const base = rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' });
    const junkRare = { ...base, id: 'junk-r', rarity: 'rare' as const, locked: false, affixes: [{ type: 'atkPct' as const, value: 1 }] };
    const godRare = { ...base, id: 'god-r', rarity: 'rare' as const, locked: false, affixes: [{ type: 'atkPct' as const, value: 999 }] };
    const epic = { ...base, id: 'epic-1', rarity: 'epic' as const, locked: false, affixes: [{ type: 'atkPct' as const, value: 10 }, { type: 'critChance' as const, value: 2 }] };
    setState({ weaponInventory: [junkRare, godRare, epic] });

    const res = getState().cleanBagSafely();
    assert.equal(res.locked, 2);
    assert.isTrue(res.salvaged);
    assert.deepEqual(getState().weaponInventory.map(w => w.id), ['god-r', 'epic-1']);
    assert.isTrue(getState().weaponInventory.every(w => w.locked));
  });
});

describe('Z97 overall game completion meter', () => {
  test('aggregates 6 core progression tracks into a clean 0..100% completion score', () => {
    const start = getOverallCompletion(newGame());
    assert.lengthOf(start.items, 6);
    assert.isAtLeast(start.percent, 0);
    assert.isBelow(start.percent, 20);

    for (const type of GEM_TYPES) getState().grantGem(type, 2, 1);
    getState().optimizeAllGems('dps');
    setState({ highestStageIndex: 15, relicLevels: { bond: 1, horn: 1, tome: 1, abacus: 1, bowl: 1, star: 1 } });
    const mid = getOverallCompletion(getState());
    assert.isAbove(mid.percent, start.percent + 40);
  });
});

describe('Z98 next-stage offline gold boost preview', () => {
  test('computes positive hourly gold increase before final stage and 0 at final stage', () => {
    assert.isAbove(previewNextStageOfflineBoost(1000, 0), 0);
    assert.equal(previewNextStageOfflineBoost(1000, 15), 0);
  });
});

describe('Z99 next endless milestone tracker and runDailyAndOptimize combo', () => {
  test('tracks next unclaimed endless milestone distance and executes daily + full optimization together', () => {
    const first = getNextEndlessMilestone(2, []);
    assert.ok(first);
    assert.equal(first!.milestone.wave, 5);
    assert.equal(first!.wavesRemaining, 3);
    const ready = getNextEndlessMilestone(6, []);
    assert.equal(ready!.wavesRemaining, 0);
    const done = getNextEndlessMilestone(30, ENDLESS_MILESTONES.map(m => m.wave));
    assert.isNull(done);

    setState({ gold: 50_000, gems: 100 });
    const gemsBefore = getState().gems;
    const res = getState().runDailyAndOptimize();
    assert.isAtLeast(res.daily.activities, 1);
    assert.isTrue(res.daily.spunFreeWheel);
    assert.isAtLeast(res.optimize.unlockedUnits, 1);
    assert.isAtLeast(getState().gems, gemsBefore);
  });
});

describe('Z100 v6.0 centennial full-stack endgame lifecycle', () => {
  test('verifies Z71-Z100 endgame loop: daily+optimize, safe bag cleanup, completion meter, boss momentum, and save round-trip', () => {
    for (const type of GEM_TYPES) getState().grantGem(type, 3, 1);
    setState({
      gold: 200_000,
      gems: 200,
      relicShards: 12,
      highestStageIndex: 15,
      stageIndex: 15,
      endlessUnlocked: true,
      bestEndlessWave: 12,
    });
    assert.equal(getState().forgeWeaponBatch(3), 3);

    const combo = getState().runDailyAndOptimize();
    assert.isTrue(combo.daily.spunFreeWheel);
    assert.isAtLeast(combo.optimize.unlockedUnits, 1);

    assert.equal(getState().forgeWeaponBatch(3), 3);
    const cleanup = getState().cleanBagSafely();
    assert.isAtLeast(cleanup.locked + (cleanup.salvaged ? 1 : 0), 1);

    const completion = getOverallCompletion(getState());
    assert.isAbove(completion.percent, 30);

    const nextMs = getNextEndlessMilestone(getState().bestEndlessWave, getState().claimedEndlessMilestones);
    assert.ok(nextMs);

    const snapshot = formatBuildSnapshot(getState(), 88_888);
    assert.include(snapshot, 'v8.0');

    const exported = exportGame(getState());
    const restored = importGame(exported);
    assert.ok(restored);
    assert.equal(restored!.highestStageIndex, 15);
    assert.equal(restored!.bestEndlessWave, 12);
  });
});

describe('Z101 per-hero theoretical DPS contribution breakdown', () => {
  test('ranks unlocked heroes by DPS descending and sums shares to 100%', () => {
    setState({ gold: 50_000 });
    getState().unlockAllAffordableUnits();
    const shares = computeHeroDpsShare(getState());
    assert.equal(shares.length, UNIT_DEFS.length);
    const totalShare = shares.reduce((sum, item) => sum + item.share, 0);
    assert.closeTo(totalShare, 1, 0.001);
    for (let i = 1; i < shares.length; i++) {
      assert.isAtLeast(shares[i - 1].dps, shares[i].dps);
    }
  });
});

describe('Z102 facility defense summary telemetry', () => {
  test('aggregates total facility levels, combined DPS and drone repair rate per minute', () => {
    const empty = getFacilitySummary({ teslaGrid: 0, sentryTurret: 0, repairDrone: 0 });
    assert.equal(empty.totalLevels, 0);
    assert.equal(empty.totalFacilityDps, 0);
    assert.equal(empty.repairPerMin, 0);

    const upgraded = getFacilitySummary({ teslaGrid: 5, sentryTurret: 4, repairDrone: 6 });
    assert.equal(upgraded.totalLevels, 15);
    assert.equal(upgraded.maxTotalLevels, 30);
    assert.equal(upgraded.totalFacilityDps, upgraded.teslaDps + upgraded.sentryDps);
    assert.isAbove(upgraded.totalFacilityDps, 100);
    assert.isAbove(upgraded.repairPerMin, 5);
  });
});

describe('Z103 relic armory collection summary', () => {
  test('aggregates unlocked relics, maxed count, total levels and completion percentage', () => {
    const empty = getRelicSummary({ abacus: 0, bowl: 0, tome: 0, bond: 0, horn: 0, star: 0 });
    assert.equal(empty.unlockedCount, 0);
    assert.equal(empty.totalLevels, 0);
    assert.equal(empty.completionPct, 0);

    const mid = getRelicSummary({ abacus: 5, bowl: 2, tome: 0, bond: 5, horn: 3, star: 0 });
    assert.equal(mid.unlockedCount, 4);
    assert.equal(mid.maxedCount, 2);
    assert.equal(mid.totalLevels, 15);
    assert.equal(mid.maxTotalLevels, 30);
    assert.equal(mid.completionPct, 50);
  });
});

describe('Z104 talent and skill tree progress summaries', () => {
  test('computes total levels, maxed counts and completion percentage for both talents and active skills', () => {
    const t0 = getTalentSummary(newGame().talentLevels);
    assert.equal(t0.totalLevels, 0);
    assert.equal(t0.maxTotalLevels, TALENT_DEFS.length * MAX_TALENT_LEVEL);

    const t1 = getTalentSummary({ critChance: 10, critDamage: 5, fireRate: 10, goldBonus: 0, wallArmor: 0, knockback: 5 });
    assert.equal(t1.totalLevels, 30);
    assert.equal(t1.maxedCount, 2);
    assert.equal(t1.completionPct, 50);

    const s0 = getSkillSummary(newGame().skillLevels);
    assert.equal(s0.totalLevels, ACTIVE_SKILLS.length);
    const s1 = getSkillSummary({ missile: 10, lightning: 5, barrage: 10 });
    assert.equal(s1.totalLevels, 25);
    assert.equal(s1.maxedCount, 2);
    assert.equal(s1.completionPct, Math.round((25 / (ACTIVE_SKILLS.length * MAX_SKILL_LEVEL)) * 100));
  });
});

describe('Z105 unified codex overview summary', () => {
  test('aggregates weapon codex, boss codex and bestiary discovery into one total progress meter', () => {
    const empty = getCodexOverview(newGame());
    assert.equal(empty.totalCollected, 0);
    assert.equal(empty.percent, 0);
    assert.equal(empty.totalEntries, empty.weapons.total + empty.bosses.total + empty.mobs.total);

    const mid = getCodexOverview({
      discoveredWeaponKeys: ['laosi:rare', 'laosi:epic', 'yanxiong:legendary'],
      claimedWeaponCodexTiers: [],
      bossDefeatCounts: { ch1: 2, ch2: 1, ch3: 0, ch4: 0 },
      encounteredMobs: ['walker', 'runner', 'brute'],
    });
    assert.equal(mid.weapons.done, 3);
    assert.equal(mid.bosses.done, 2);
    assert.equal(mid.mobs.done, 3);
    assert.equal(mid.totalCollected, 8);
    assert.equal(mid.percent, Math.round((8 / mid.totalEntries) * 100));
  });
});

describe('Z106 priority achievement sorting and remaining gem tracker', () => {
  test('places ready achievements first, then in-progress by completion ratio, then claimed at bottom', () => {
    const [a, b, c, d] = ACHIEVEMENT_DEFS;
    const sorted = sortAchievementsByPriority([
      { def: a, progress: a.target, claimed: true, ready: false },
      { def: b, progress: Math.floor(b.target * 0.2), claimed: false, ready: false },
      { def: c, progress: Math.floor(c.target * 0.8), claimed: false, ready: false },
      { def: d, progress: d.target, claimed: false, ready: true },
    ]);
    assert.deepEqual(sorted.map(x => x.def.id), [d.id, c.id, b.id, a.id]);

    const totalAll = remainingAchievementGems([]);
    assert.equal(remainingAchievementGems([a.id]), totalAll - a.gems);
    assert.equal(remainingAchievementGems(ACHIEVEMENT_DEFS.map(x => x.id)), 0);
  });
});

describe('Z107 honor challenge medals priority sort and bulk claim', () => {
  test('orders ready medals first and claims all eligible medals in one call', () => {
    setState({
      flawlessBossClears: 1,
      meteorsIntercepted: 2,
      bossBreaks: 3,
      speed3Clears: 1,
      claimedMedals: ['flawless-boss'],
    });
    const ordered = sortMedalsByPriority(getState());
    assert.include(['breaker-pro', 'speed-demon'], ordered[0].id);
    assert.equal(ordered[ordered.length - 1].id, 'flawless-boss');

    const gemsBefore = getState().gems;
    const claimed = getState().claimAllChallengeMedals();
    assert.equal(claimed, 2);
    assert.equal(getState().gems, gemsBefore + 25);
    assert.equal(getState().claimAllChallengeMedals(), 0);
  });
});

describe('Z108 battle pass remaining resource summary', () => {
  test('totals unclaimed gems, shards and weapon boxes accurately across pass tiers', () => {
    const fresh = getBattlePassSummary([]);
    assert.equal(fresh.claimedCount, 0);
    assert.equal(fresh.totalTiers, BATTLE_PASS_TIERS.length);
    assert.equal(fresh.remainingWeapons, 3);
    assert.isAbove(fresh.remainingGems, 100);
    assert.isAbove(fresh.remainingShards, 5);

    const partial = getBattlePassSummary([2, 3, 5]);
    assert.equal(partial.claimedCount, 3);
    assert.equal(partial.remainingGems, fresh.remainingGems - 6);
    assert.equal(partial.remainingShards, fresh.remainingShards - 1);
    assert.equal(partial.remainingWeapons, 2);

    const done = getBattlePassSummary(BATTLE_PASS_TIERS.map(t => t.tier));
    assert.equal(done.claimedCount, BATTLE_PASS_TIERS.length);
    assert.equal(done.remainingGems, 0);
    assert.equal(done.remainingShards, 0);
    assert.equal(done.remainingWeapons, 0);
  });
});

describe('Z109 DPS trial reachability forecast', () => {
  test('estimates 60s damage output, computes damage gap, and flags reachable next tier', () => {
    const low = estimateTrialTierProgress(50, 2_000, []);
    assert.equal(low.nextTier?.id, 'trial-10k');
    assert.equal(low.damageGap, 8_000);
    assert.equal(low.estimatedDamage, 50 * DPS_TRIAL_DURATION_SEC);
    assert.isFalse(low.likelyReachable);

    const ready = estimateTrialTierProgress(250, 2_000, []);
    assert.isTrue(ready.likelyReachable);

    const allDone = estimateTrialTierProgress(500_000, 30_000_000, TRIAL_MILESTONES.map(t => t.id));
    assert.isNull(allDone.nextTier);
    assert.isFalse(allDone.likelyReachable);
  });
});

describe('Z110 daily black market inventory summary', () => {
  test('tracks remaining offers, gold offer cost and gold sweep affordability', () => {
    const offers = getDailyMarketOffers('2026-06-01', 4);
    const goldOffer = offers.find(o => o.currency === 'gold')!;
    const low = getDailyMarketSummary('2026-06-01', 4, [], goldOffer.cost - 1);
    assert.equal(low.remainingCount, offers.length);
    assert.equal(low.goldOffersRemaining, 1);
    assert.equal(low.goldOffersTotalCost, goldOffer.cost);
    assert.equal(low.affordableGoldOffers, 0);

    const rich = getDailyMarketSummary('2026-06-01', 4, ['shard'], goldOffer.cost);
    assert.equal(rich.remainingCount, offers.length - 1);
    assert.equal(rich.affordableGoldOffers, 1);

    const soldOut = getDailyMarketSummary('2026-06-01', 4, offers.map(o => o.id), 99_999);
    assert.equal(soldOut.remainingCount, 0);
    assert.equal(soldOut.goldOffersRemaining, 0);
  });
});

describe('Z111 supply wheel transparent odds disclosure', () => {
  test('exposes exact prize probabilities summing to 100%', () => {
    const probs = SUPPLY_WHEEL_PRIZES.map(p => getPrizeProbabilityPct(p));
    assert.isTrue(probs.every(p => p > 0 && p < 100));
    assert.equal(probs.reduce((a, b) => a + b, 0), 100);
  });
});

describe('Z112 next squad synergy unlock tracker', () => {
  test('reports the next unactivated synergy, missing hero count, and returns null when all are active', () => {
    const start = getNextSynergyGoal(newGame().units);
    assert.ok(start);
    assert.equal(start!.synergy.id, 'suppression');
    assert.equal(start!.missingCount, 1);

    const allLv1 = Object.fromEntries(UNIT_DEFS.map(d => [d.id, unitAtLevel(d.id, 1)]));
    const eliteGoal = getNextSynergyGoal(allLv1);
    assert.ok(eliteGoal);
    assert.equal(eliteGoal!.synergy.id, 'elite');
    assert.equal(eliteGoal!.missingCount, 5);

    const allLv25 = Object.fromEntries(UNIT_DEFS.map(d => [d.id, unitAtLevel(d.id, 25)]));
    assert.isNull(getNextSynergyGoal(allLv25));
  });
});

describe('Z113 next weapon+relic resonance goal tracker', () => {
  test('prioritizes 1-piece-away resonances over 2-piece-away ones and returns null when all 5 are active', () => {
    const empty = getNextResonanceGoal({}, {});
    assert.ok(empty);
    assert.isTrue(empty!.needsWeapon && empty!.needsRelic);

    const almost = getNextResonanceGoal({}, { tome: 1 });
    assert.ok(almost);
    assert.equal(almost!.resonance.relicId, 'tome');
    assert.isTrue(almost!.needsWeapon);
    assert.isFalse(almost!.needsRelic);

    const allWeapons = Object.fromEntries(
      RESONANCE_DEFS.map(r => [r.heroId, { ...rollWeapon({ heroId: r.heroId, minRarity: 'epic' }), rarity: 'epic' as const }]),
    );
    const allRelics = Object.fromEntries(RESONANCE_DEFS.map(r => [r.relicId, 1]));
    assert.isNull(getNextResonanceGoal(allWeapons, allRelics));
  });
});

describe('Z114 cosmetic collection progress tracker', () => {
  test('counts unlocked themes and wall skins from start to 100% endgame collection', () => {
    const start = getCosmeticCollectionProgress(newGame());
    assert.equal(start.themesUnlocked, 1);
    assert.equal(start.skinsUnlocked, 1);
    assert.equal(start.totalUnlocked, 2);
    assert.isBelow(start.percent, 50);

    const full = getCosmeticCollectionProgress({
      ...newGame(),
      highestStageIndex: 15,
      wallLevel: 10,
      bossKills: 10,
      prestigeCount: 2,
      bestEndlessWave: 10,
      bestTrialDamage: 100_000,
    });
    assert.equal(full.themesUnlocked, full.themesTotal);
    assert.equal(full.skinsUnlocked, full.skinsTotal);
    assert.equal(full.percent, 100);
  });
});

describe('Z115 tactical chip loadout rarity summary', () => {
  test('counts total, unique, epic, rare and common active chips accurately', () => {
    const empty = getChipLoadoutSummary([]);
    assert.deepEqual(empty, { total: 0, unique: 0, epic: 0, rare: 0, common: 0 });

    const mix = getChipLoadoutSummary(['magazine', 'magazine', 'headshot', 'precision', 'slayer']);
    assert.deepEqual(mix, { total: 5, unique: 4, epic: 3, rare: 1, common: 1 });
  });
});

describe('Z116 story gallery summary and bulk gem reward claim', () => {
  test('counts unlocked/claimable comics and claims all available story gems in one tap', () => {
    setState({ highestStageIndex: 8, endlessUnlocked: false, claimedStoryRewards: ['ch1'] });
    const summary = getStoryGallerySummary(getState());
    assert.equal(summary.unlockedCount, 3);
    assert.equal(summary.claimedCount, 1);
    assert.equal(summary.claimableCount, 2);
    assert.equal(summary.claimableGems, 10);

    const gemsBefore = getState().gems;
    assert.equal(getState().claimAllStoryRewards(), 2);
    assert.equal(getState().gems, gemsBefore + 10);
    assert.equal(getState().claimAllStoryRewards(), 0);
  });
});

describe('Z117 campaign chapter clearance progress', () => {
  test('tracks cleared stages and mastered status across all 4 chapters', () => {
    assert.deepEqual(getChapterClearProgress(0, 0, false), { cleared: 0, total: 4, mastered: false });
    assert.deepEqual(getChapterClearProgress(0, 4, false), { cleared: 4, total: 4, mastered: true });
    assert.deepEqual(getChapterClearProgress(1, 6, false), { cleared: 2, total: 4, mastered: false });
    assert.deepEqual(getChapterClearProgress(3, 15, false), { cleared: 3, total: 4, mastered: false });
    assert.deepEqual(getChapterClearProgress(3, 15, true), { cleared: 4, total: 4, mastered: true });
  });
});

describe('Z118 Lv.15 hero specialization completion summary', () => {
  test('counts eligible, assigned and pending specializations and clears pending after applyRecommendedSpecs', () => {
    const start = getSpecCompletionSummary(newGame().units, {});
    assert.deepEqual(start, { eligibleCount: 0, assignedCount: 0, pendingCount: 0 });

    const lv15Units = {
      ...newGame().units,
      rifleman: unitAtLevel('rifleman', SPEC_UNLOCK_LEVEL),
      shotgunner: unitAtLevel('shotgunner', SPEC_UNLOCK_LEVEL),
    };
    setState({ units: lv15Units, heroSpecs: {} });
    assert.deepEqual(getSpecCompletionSummary(getState().units, getState().heroSpecs), {
      eligibleCount: 2,
      assignedCount: 0,
      pendingCount: 2,
    });

    assert.equal(getState().applyRecommendedSpecs(), 2);
    assert.deepEqual(getSpecCompletionSummary(getState().units, getState().heroSpecs), {
      eligibleCount: 2,
      assignedCount: 2,
      pendingCount: 0,
    });
  });
});

describe('Z119 equipped gear summary telemetry', () => {
  test('aggregates equipped slot count, total power, average enhancement and roll quality', () => {
    const empty = getEquippedGearSummary({});
    assert.equal(empty.equippedCount, 0);
    assert.equal(empty.totalSlots, 5);
    assert.equal(empty.totalPower, 0);

    const w1 = { ...rollWeapon({ heroId: 'laosi', minRarity: 'legendary', rng: () => 0.99 }), rarity: 'legendary' as const, enhanceLevel: 6 };
    const w2 = { ...rollWeapon({ heroId: 'yanxiong', minRarity: 'epic', rng: () => 0.5 }), rarity: 'epic' as const, enhanceLevel: 4 };
    const s = getEquippedGearSummary({ laosi: w1, yanxiong: w2 });
    assert.equal(s.equippedCount, 2);
    assert.equal(s.totalPower, weaponPowerScore(w1) + weaponPowerScore(w2));
    assert.equal(s.avgEnhance, 5);
    assert.equal(s.legendaryCount, 1);
    assert.isAbove(s.avgQualityPct, 0);
  });
});

describe('Z120 milestone: MVP snapshot & Z101-Z119 integrated telemetry check', () => {
  test('includes top MVP hero in build snapshot and validates all Z101-Z119 summary engines harmoniously', () => {
    setState({
      gold: 300_000,
      gems: 200,
      relicShards: 30,
      highestStageIndex: 15,
      stageIndex: 15,
      endlessUnlocked: true,
      flawlessBossClears: 1,
      speed3Clears: 1,
    });
    getState().forgeWeaponBatch(4);
    getState().runDailyAndOptimize();
    assert.isAtLeast(getState().claimAllChallengeMedals(), 2);
    assert.isAtLeast(getState().claimAllStoryRewards(), 1);

    const state = getState();
    const shares = computeHeroDpsShare(state);
    assert.isAtLeast(shares.length, 5);
    const snapshot = formatBuildSnapshot(state, state.getTotalDps());
    assert.include(snapshot, 'v8.0');
    assert.include(snapshot, '核心主力');
    assert.include(snapshot, shares[0].name);

    assert.isAbove(getFacilitySummary(state.facilityLevels).totalLevels, 0);
    assert.isAbove(getRelicSummary(state.relicLevels).totalLevels, 0);
    assert.isAtLeast(getTalentSummary(state.talentLevels).totalLevels, 0);
    assert.isAtLeast(getSkillSummary(state.skillLevels).totalLevels, 3);
    assert.isAbove(getCodexOverview(state).totalCollected, 0);
    assert.isTrue(getChapterClearProgress(3, state.highestStageIndex, state.endlessUnlocked).mastered);
    assert.isAbove(getEquippedGearSummary(state.equippedWeapons).equippedCount, 0);
    assert.isAbove(getCosmeticCollectionProgress(state).totalUnlocked, 2);
  });
});

describe('Z121 ultimate readiness & live AoE damage forecast', () => {
  test('computes percent, missing energy, readiness flag and estimated full-screen damage', () => {
    const mid = getUltimateReadiness(65, 1000, 3);
    assert.equal(mid.percent, 65);
    assert.isFalse(mid.ready);
    assert.equal(mid.missingEnergy, 35);
    assert.equal(mid.estimatedDamage, computeUltimateDamage(1000, 3));

    const full = getUltimateReadiness(120, 2000, 5);
    assert.equal(full.percent, 100);
    assert.isTrue(full.ready);
    assert.equal(full.missingEnergy, 0);
    assert.equal(full.estimatedDamage, computeUltimateDamage(2000, 5));
  });
});

describe('Z122 daily bounty remaining rewards summary', () => {
  test('totals unclaimed bounty + chest gems, gold and shards accurately for today', () => {
    const fresh = getDailyBountySummary(freshBounties());
    assert.equal(fresh.claimedCount, 0);
    assert.equal(fresh.totalCount, BOUNTIES.length);
    assert.equal(fresh.remainingGems, 34);
    assert.equal(fresh.remainingShards, 1);
    assert.equal(fresh.remainingGold, 200);

    const partial = getDailyBountySummary({
      ...freshBounties(),
      claimedBounties: ['kills', 'casts'],
    });
    assert.equal(partial.claimedCount, 2);
    assert.equal(partial.remainingGems, 23);
    assert.equal(partial.remainingGold, 120);

    const done = getDailyBountySummary({
      ...freshBounties(),
      claimedBounties: BOUNTIES.map(b => b.id),
      claimedBountyChest: true,
    });
    assert.equal(done.remainingGems, 0);
    assert.equal(done.remainingShards, 0);
    assert.equal(done.remainingGold, 0);
  });
});

describe('Z123 7-day supply remaining haul summary', () => {
  test('totals remaining gold and gems across unclaimed daily supply days', () => {
    const fresh = getSevenDaySupplySummary(0);
    assert.equal(fresh.claimedDays, 0);
    assert.equal(fresh.totalDays, 7);
    assert.equal(fresh.remainingGold, 6800);
    assert.equal(fresh.remainingGems, 71);
    assert.isFalse(fresh.completed);

    const mid = getSevenDaySupplySummary(3);
    assert.equal(mid.remainingGold, 5750);
    assert.equal(mid.remainingGems, 56);

    const done = getSevenDaySupplySummary(7);
    assert.equal(done.remainingGold, 0);
    assert.equal(done.remainingGems, 0);
    assert.isTrue(done.completed);
  });
});

describe('Z124 container tower wall upgrade summary', () => {
  test('forecasts multi-level affordable wall upgrades and reports maxed progress cleanly', () => {
    const poor = getWallUpgradeSummary(1, 0);
    assert.equal(poor.affordableLevels, 0);
    assert.isFalse(poor.maxed);

    const rich = getWallUpgradeSummary(1, 100_000);
    assert.isAtLeast(rich.affordableLevels, 3);
    assert.isAbove(rich.totalAffordableCost, 0);

    const maxed = getWallUpgradeSummary(MAX_WALL_LEVEL, 999_999);
    assert.isTrue(maxed.maxed);
    assert.equal(maxed.progressPct, 100);
    assert.equal(maxed.affordableLevels, 0);
  });
});

describe('Z125 breach wall health status tiering', () => {
  test('classifies wall HP ratio into healthy, warning and critical thresholds', () => {
    assert.deepEqual(getBreachHealthStatus(20, 20), { percent: 100, level: 'healthy', label: '稳固' });
    assert.deepEqual(getBreachHealthStatus(10, 20), { percent: 50, level: 'warning', label: '受损' });
    assert.deepEqual(getBreachHealthStatus(6, 20), { percent: 30, level: 'critical', label: '危急' });
    assert.deepEqual(getBreachHealthStatus(0, 20), { percent: 0, level: 'critical', label: '危急' });
  });
});

describe('Z126 daily login streak next-tier countdown', () => {
  test('computes days remaining to next gold bonus tier and returns null at 7+ days', () => {
    assert.deepEqual(getNextStreakTier(0), { targetDays: 1, bonusPct: 2, daysRemaining: 1 });
    assert.deepEqual(getNextStreakTier(1), { targetDays: 3, bonusPct: 5, daysRemaining: 2 });
    assert.deepEqual(getNextStreakTier(3), { targetDays: 7, bonusPct: 10, daysRemaining: 4 });
    assert.deepEqual(getNextStreakTier(6), { targetDays: 7, bonusPct: 10, daysRemaining: 1 });
    assert.isNull(getNextStreakTier(7));
    assert.isNull(getNextStreakTier(14));
  });
});

describe('Z127 flawless defense streak progress tracker', () => {
  test('computes current gold bonus, clears until next bonus gem, and total milestone gems earned', () => {
    assert.deepEqual(getPerfectStreakProgress(0), { streak: 0, goldBonusPct: 0, clearsUntilGem: 3, bonusGemsEarned: 0 });
    assert.deepEqual(getPerfectStreakProgress(2), { streak: 2, goldBonusPct: 20, clearsUntilGem: 1, bonusGemsEarned: 0 });
    assert.deepEqual(getPerfectStreakProgress(3), { streak: 3, goldBonusPct: 30, clearsUntilGem: 3, bonusGemsEarned: 1 });
    assert.deepEqual(getPerfectStreakProgress(6), { streak: 6, goldBonusPct: 50, clearsUntilGem: 3, bonusGemsEarned: 2 });
  });
});

describe('Z128 live kill combo next-tier countdown', () => {
  test('tracks kills needed for next combo gold tier (20/50/100) and returns null at 100+', () => {
    assert.deepEqual(getNextComboTier(12), { currentBonus: 0, nextTarget: 20, killsNeeded: 8, nextBonus: 10 });
    assert.deepEqual(getNextComboTier(35), { currentBonus: 10, nextTarget: 50, killsNeeded: 15, nextBonus: 25 });
    assert.deepEqual(getNextComboTier(80), { currentBonus: 25, nextTarget: 100, killsNeeded: 20, nextBonus: 50 });
    assert.isNull(getNextComboTier(100));
    assert.isNull(getNextComboTier(250));
  });
});

describe('Z129 stage wave progress & boss wave countdown', () => {
  test('tracks campaign 1..5 boss countdown and endless every-5-waves boss countdown', () => {
    const c1 = getStageWaveProgress(0, 0);
    assert.equal(c1.waveNumber, 1);
    assert.equal(c1.wavesUntilBoss, 4);
    assert.isFalse(c1.isBossWave);

    const cBoss = getStageWaveProgress(4, 0);
    assert.isTrue(cBoss.isBossWave);
    assert.equal(cBoss.wavesUntilBoss, 0);

    const e3 = getStageWaveProgress(0, 3);
    assert.equal(e3.wavesUntilBoss, 2);
    assert.isFalse(e3.isBossWave);

    const e5 = getStageWaveProgress(0, 5);
    assert.isTrue(e5.isBossWave);
    assert.equal(e5.wavesUntilBoss, 0);
  });
});

describe('Z130 in-battle kill quest progress bar helper', () => {
  test('computes clamped progress, remaining kills, percent and ready flag', () => {
    assert.deepEqual(getQuestProgress(0, 20), { current: 0, target: 20, remaining: 20, percent: 0, ready: false });
    assert.deepEqual(getQuestProgress(15, 20), { current: 15, target: 20, remaining: 5, percent: 75, ready: false });
    assert.deepEqual(getQuestProgress(25, 20), { current: 20, target: 20, remaining: 0, percent: 100, ready: true });
  });
});

describe('Z131 hero next trait unlock tracker', () => {
  test('returns next locked milestone trait and levels remaining, or null at Lv.50+', () => {
    const n1 = getNextUnitTrait('rifleman', 4);
    assert.ok(n1);
    assert.equal(n1!.trait.level, 10);
    assert.equal(n1!.levelsRemaining, 6);

    const n2 = getNextUnitTrait('rifleman', 10);
    assert.equal(n2!.trait.level, 25);
    assert.equal(n2!.levelsRemaining, 15);

    const n3 = getNextUnitTrait('rifleman', 49);
    assert.equal(n3!.trait.level, 50);
    assert.equal(n3!.levelsRemaining, 1);

    assert.isNull(getNextUnitTrait('rifleman', 50));
  });
});

describe('Z132 squad maturity summary telemetry', () => {
  test('aggregates unlocked count, total levels, total stars and awakened traits across all 5 heroes', () => {
    const start = getSquadMaturitySummary(newGame().units);
    assert.equal(start.unlockedCount, 1);
    assert.equal(start.totalUnits, 5);
    assert.equal(start.totalLevels, 1);
    assert.equal(start.awakenedTraits, 0);
    assert.equal(start.maxTraits, 15);

    const endgame = Object.fromEntries(UNIT_DEFS.map(d => [d.id, unitAtLevel(d.id, 50)]));
    const full = getSquadMaturitySummary(endgame);
    assert.equal(full.unlockedCount, 5);
    assert.equal(full.totalLevels, 250);
    assert.equal(full.awakenedTraits, 15);
    assert.isAbove(full.totalStars, 0);
  });
});

describe('Z133 next battlefield weather forecast', () => {
  test('forecasts next rotating weather in campaign and endless modes and stays clear in trial', () => {
    assert.equal(getNextStageWeather(0, 0).id, 'acid-rain');
    assert.equal(getNextStageWeather(1, 0).id, 'thunderstorm');
    assert.equal(getNextStageWeather(3, 0).id, 'clear');
    assert.equal(getNextStageWeather(0, 1).id, 'acid-rain');
    assert.equal(getNextStageWeather(0, 2).id, 'acid-rain');
    assert.equal(getNextStageWeather(0, 3).id, 'thunderstorm');
    assert.equal(getNextStageWeather(2, 0, true).id, 'clear');
  });
});

describe('Z134 commander rank promotion points countdown', () => {
  test('reports exact pointsToNextRank and 0 at maximum rank', () => {
    const start = getCommanderRank(newGame());
    assert.equal(start.nextRank, '前线班长');
    assert.equal(start.pointsToNextRank, 100);

    const mid = getCommanderRank({ ...newGame(), highestStageIndex: 1 });
    assert.equal(mid.pointsToNextRank, 20);

    const maxRank = getCommanderRank({
      ...newGame(),
      highestStageIndex: 15,
      bestEndlessWave: 30,
      bossKills: 30,
      totalKills: 10_000,
    });
    assert.isNull(maxRank.nextRank);
    assert.equal(maxRank.pointsToNextRank, 0);
  });
});

describe('Z135 collection mastery next-tier item gap tracker', () => {
  test('computes exact items needed for next unclaimed mastery tier and returns null when all claimed', () => {
    const startMastery = getCollectionMastery(newGame());
    const goal = getNextMasteryGoal(startMastery);
    assert.ok(goal);
    assert.equal(goal!.targetPercent, 20);
    assert.isAbove(goal!.itemsNeeded, 0);
    assert.isFalse(goal!.ready);

    const allClaimed = getCollectionMastery({ ...newGame(), claimedMasteryTiers: [20, 40, 60, 80, 100] });
    assert.isNull(getNextMasteryGoal(allClaimed));
  });
});

describe('Z136 weapon codex next-tier gap tracker', () => {
  test('computes missing weapon discoveries for next unclaimed codex tier and returns null when complete', () => {
    const start = getWeaponCodex({ discoveredWeaponKeys: ['laosi:rare', 'yanxiong:rare'], claimedWeaponCodexTiers: [] });
    const g1 = getNextWeaponCodexGoal(start);
    assert.ok(g1);
    assert.equal(g1!.targetCount, 5);
    assert.equal(g1!.missingCount, 3);
    assert.isFalse(g1!.ready);

    const ready = getWeaponCodex({
      discoveredWeaponKeys: ['laosi:rare', 'laosi:epic', 'laosi:legendary', 'yanxiong:rare', 'yanxiong:epic'],
      claimedWeaponCodexTiers: [],
    });
    const g2 = getNextWeaponCodexGoal(ready);
    assert.ok(g2);
    assert.equal(g2!.missingCount, 0);
    assert.isTrue(g2!.ready);

    const done = getWeaponCodex({ discoveredWeaponKeys: [], claimedWeaponCodexTiers: WEAPON_CODEX_TIERS.map(t => t.count) });
    assert.isNull(getNextWeaponCodexGoal(done));
  });
});

describe('Z137 elemental gem resonance next-tier goal tracker', () => {
  test('reports missing slots for tier 1, missing total tiers for tier 2, and null at tier 2', () => {
    const g0 = getNextGemResonanceGoal({ laosi: { type: 'ruby', tier: 1 }, yanxiong: { type: 'sapphire', tier: 1 } });
    assert.ok(g0);
    assert.equal(g0!.nextTier, 1);
    assert.equal(g0!.missingSlots, 3);

    const g1 = getNextGemResonanceGoal({
      laosi: { type: 'ruby', tier: 2 },
      yanxiong: { type: 'sapphire', tier: 2 },
      laopeng: { type: 'emerald', tier: 2 },
      xiaoshuo: { type: 'amethyst', tier: 2 },
      wangmengxin: { type: 'topaz', tier: 2 },
    });
    assert.ok(g1);
    assert.equal(g1!.nextTier, 2);
    assert.equal(g1!.missingTiers, 5);

    const g2 = getNextGemResonanceGoal({
      laosi: { type: 'ruby', tier: 3 },
      yanxiong: { type: 'sapphire', tier: 3 },
      laopeng: { type: 'emerald', tier: 3 },
      xiaoshuo: { type: 'amethyst', tier: 3 },
      wangmengxin: { type: 'topaz', tier: 3 },
    });
    assert.isNull(g2);
  });
});

describe('Z138 build loadout slots summary', () => {
  test('counts saved and empty loadout slots cleanly up to LOADOUT_SLOTS', () => {
    assert.deepEqual(getLoadoutSlotsSummary([null, null, null]), { savedCount: 0, totalSlots: LOADOUT_SLOTS, emptyCount: 3 });
    const sample = { name: '推图', heroSpecs: {}, weaponIds: {}, savedAt: 100 };
    assert.deepEqual(getLoadoutSlotsSummary([sample, null, sample]), { savedCount: 2, totalSlots: LOADOUT_SLOTS, emptyCount: 1 });
    assert.deepEqual(getLoadoutSlotsSummary([sample, sample, sample]), { savedCount: 3, totalSlots: LOADOUT_SLOTS, emptyCount: 0 });
  });
});

describe('Z139 500th-test milestone: battle report completion & Z121-Z139 integrated suite', () => {
  test('includes overall game completion in battle report and validates Z121-Z139 helpers harmoniously', () => {
    for (const type of GEM_TYPES) getState().grantGem(type, 3, 1);
    setState({
      gold: 250_000,
      gems: 150,
      relicShards: 10,
      highestStageIndex: 15,
      stageIndex: 15,
      endlessUnlocked: true,
      bestEndlessWave: 15,
      streakDays: 5,
      perfectClearStreak: 4,
    });
    getState().runDailyAndOptimize();
    getState().saveBuildLoadout(0);

    const state = getState();
    const report = formatBattleReport(state);
    assert.include(report, '综合完成度：');
    assert.include(report, '璀璨星环共振');

    assert.isAbove(getUltimateReadiness(100, state.getTotalDps(), 5).estimatedDamage, 220);
    assert.equal(getDailyBountySummary(state).totalCount, BOUNTIES.length);
    assert.equal(getSevenDaySupplySummary(state.claimedSupplyDays).totalDays, 7);
    assert.isAtLeast(getWallUpgradeSummary(state.wallLevel, state.gold).progressPct, 1);
    assert.equal(getBreachHealthStatus(state.breachHp, state.breachMaxHp).level, 'healthy');
    assert.equal(getNextStreakTier(state.streakDays)?.daysRemaining, 2);
    assert.equal(getPerfectStreakProgress(state.perfectClearStreak).clearsUntilGem, 2);
    assert.equal(getNextComboTier(45)?.killsNeeded, 5);
    assert.isTrue(getStageWaveProgress(4, 0).isBossWave);
    assert.isTrue(getQuestProgress(20, 20).ready);
    assert.isAtLeast(getSquadMaturitySummary(state.units).unlockedCount, 5);
    assert.equal(getNextStageWeather(0, 0).id, 'acid-rain');
    assert.isAtLeast(getCommanderRank(state).pointsToNextRank, 0);
    assert.isNull(getNextGemResonanceGoal(state.equippedGems));
    assert.equal(getLoadoutSlotsSummary(state.buildLoadouts).savedCount, 1);
  });
});

describe('Z140 optimizeAndRetry one-tap power-up rematch', () => {
  test('runs full optimization before clearing gameOver and restarting the stage', () => {
    setState({ gold: 100_000, gameOver: true, breachHp: 0, waveIndex: 3 });
    getState().optimizeAndRetry();
    const after = getState();
    assert.isFalse(after.gameOver);
    assert.equal(after.waveIndex, 0);
    assert.equal(after.breachHp, after.breachMaxHp);
    assert.isAtLeast(Object.values(after.units).filter(u => u.unlocked).length, 2);
  });
});

describe('Z141 Endless Hall of Fame statistics summary', () => {
  test('computes average wave, best wave, total hall kills and most frequent MVP hero', () => {
    assert.deepEqual(getEndlessHallStats([]), {
      runsCount: 0, avgWave: 0, bestWave: 0, totalHallKills: 0, topMvpHeroId: null,
    });
    const stats = getEndlessHallStats([
      { wave: 18, kills: 1200, mvpHeroId: 'laosi' },
      { wave: 14, kills: 900, mvpHeroId: 'yanxiong' },
      { wave: 10, kills: 600, mvpHeroId: 'laosi' },
    ]);
    assert.equal(stats.runsCount, 3);
    assert.equal(stats.avgWave, 14);
    assert.equal(stats.bestWave, 18);
    assert.equal(stats.totalHallKills, 2700);
    assert.equal(stats.topMvpHeroId, 'laosi');
  });
});

describe('Z142 pending reward badge counter formatter', () => {
  test('formats 0 as empty string, 1..9 verbatim, and 10+ as 9+', () => {
    assert.equal(formatRewardBadge(0), '');
    assert.equal(formatRewardBadge(-3), '');
    assert.equal(formatRewardBadge(1), '1');
    assert.equal(formatRewardBadge(9), '9');
    assert.equal(formatRewardBadge(10), '9+');
    assert.equal(formatRewardBadge(42), '9+');
  });
});

describe('Z143 castAllReadySkills one-tap full burst', () => {
  test('casts all off-cooldown hero buffs, active skills and charged ultimate in optimal order', () => {
    setState({ titleSplashOpen: false, ultimateEnergy: ULTIMATE_MAX_ENERGY });
    const cast = getState().castAllReadySkills();
    assert.equal(cast, HERO_BUFF_SKILLS.length + ACTIVE_SKILLS.length + 1);
    assert.equal(getState().castAllReadySkills(), 0);
  });
});

describe('Z144 countReadySkills live burst counter', () => {
  test('counts ready active skills, hero buffs and ultimate energy accurately', () => {
    const allReady = countReadySkills({}, {}, 100, 1000);
    assert.deepEqual(allReady, {
      readyActive: ACTIVE_SKILLS.length,
      readyBuffs: HERO_BUFF_SKILLS.length,
      ultimateReady: true,
      totalReady: ACTIVE_SKILLS.length + HERO_BUFF_SKILLS.length + 1,
    });

    const partial = countReadySkills({ missile: 5000, lightning: 500 }, { laosi: 9000 }, 50, 1000);
    assert.equal(partial.readyActive, ACTIVE_SKILLS.length - 1);
    assert.equal(partial.readyBuffs, HERO_BUFF_SKILLS.length - 1);
    assert.isFalse(partial.ultimateReady);
    assert.equal(partial.totalReady, partial.readyActive + partial.readyBuffs);
  });
});

describe('Z145 prestige next-medal sprint hint', () => {
  test('returns null before unlock and computes exact stages or endless waves needed for +1 extra medal', () => {
    assert.isNull(getNextPrestigeMedalHint({ highestStageIndex: 3, stageIndex: 3, bestEndlessWave: 0 }));

    const hint = getNextPrestigeMedalHint({ highestStageIndex: 10, stageIndex: 6, bestEndlessWave: 0 });
    assert.ok(hint);
    assert.equal(hint!.nextTotalMedals, computePendingPrestigeMedals({ highestStageIndex: 10, stageIndex: 6, bestEndlessWave: 0 }) + 1);
    assert.isAbove(hint!.stagesNeeded!, 0);
    assert.isAbove(hint!.endlessWavesNeeded!, 0);
  });
});

describe('Z146 next skill rune unlock cost estimator', () => {
  test('computes levels remaining and exact gem cost to next Lv.3/Lv.6 rune and returns null at Lv.6+', () => {
    const r1 = getNextSkillRune('missile', 1);
    assert.ok(r1);
    assert.equal(r1!.rune.level, 3);
    assert.equal(r1!.levelsRemaining, 2);
    assert.equal(r1!.gemsNeeded, 14);

    const r2 = getNextSkillRune('missile', 3);
    assert.ok(r2);
    assert.equal(r2!.rune.level, 6);
    assert.equal(r2!.levelsRemaining, 3);
    assert.equal(r2!.gemsNeeded, 36);

    assert.isNull(getNextSkillRune('missile', 6));
  });
});

describe('Z147 tactical formation situational recommender', () => {
  test('recommends assault in trial/healthy boss wave, bastion when wall <= 50%, and balanced otherwise', () => {
    assert.equal(recommendFormation({ breachHp: 20, breachMaxHp: 20, isBossWave: false, trialActive: true }).id, 'assault');
    assert.equal(recommendFormation({ breachHp: 10, breachMaxHp: 20, isBossWave: true }).id, 'bastion');
    assert.equal(recommendFormation({ breachHp: 18, breachMaxHp: 20, isBossWave: true }).id, 'assault');
    assert.equal(recommendFormation({ breachHp: 18, breachMaxHp: 20, isBossWave: false }).id, 'balanced');
  });
});

describe('Z148 squad targeting situational recommender', () => {
  test('recommends boss-elite on boss waves, ranged-flyer in Chapter 4, and front otherwise', () => {
    assert.equal(recommendTargetPriority({ isBossWave: true, stageIndex: 0 }).id, 'boss-elite');
    assert.equal(recommendTargetPriority({ isBossWave: false, stageIndex: 13 }).id, 'ranged-flyer');
    assert.equal(recommendTargetPriority({ isBossWave: false, stageIndex: 5 }).id, 'front');
    assert.equal(recommendTargetPriority({ isBossWave: true, stageIndex: 13, endlessWave: 5 }).id, 'boss-elite');
  });
});

describe('Z149 applyRecommendedTactics one-tap smart posture', () => {
  test('snaps both formation and target priority to situational optimal choices', () => {
    setState({ waveIndex: 4, stageIndex: 0, breachHp: 20, breachMaxHp: 20, formationId: 'balanced', targetPriority: 'front' });
    const res1 = getState().applyRecommendedTactics();
    assert.deepEqual(res1, { formationChanged: true, targetChanged: true });
    assert.equal(getState().formationId, 'assault');
    assert.equal(getState().targetPriority, 'boss-elite');

    setState({ breachHp: 6, breachMaxHp: 20, waveIndex: 1, stageIndex: 13 });
    const res2 = getState().applyRecommendedTactics();
    assert.deepEqual(res2, { formationChanged: true, targetChanged: true });
    assert.equal(getState().formationId, 'bastion');
    assert.equal(getState().targetPriority, 'ranged-flyer');
  });
});

describe('Z150 v7.0 Legendary Commander milestone integration suite', () => {
  test('verifies v7.0 branding alongside Z140-Z149 tactical combat & QoL stack end-to-end', () => {
    setState({
      titleSplashOpen: false,
      gold: 200_000,
      gems: 150,
      highestStageIndex: 13,
      stageIndex: 13,
      waveIndex: 4,
      breachHp: 20,
      breachMaxHp: 20,
      ultimateEnergy: ULTIMATE_MAX_ENERGY,
    });

    const tactics = getState().applyRecommendedTactics();
    assert.isTrue(tactics.formationChanged || tactics.targetChanged);
    assert.equal(getState().formationId, 'assault');
    assert.equal(getState().targetPriority, 'boss-elite');

    const readyBefore = countReadySkills(getState().skillCooldowns, getState().heroCooldowns, getState().ultimateEnergy, getState().getCombatTime());
    assert.isAbove(readyBefore.totalReady, 0);
    assert.equal(getState().castAllReadySkills(), readyBefore.totalReady);

    const snapshot = formatBuildSnapshot(getState(), getState().getTotalDps());
    assert.include(snapshot, 'v8.0');
    assert.include(snapshot, '核心主力');

    assert.isNotNull(getNextPrestigeMedalHint(getState()));
    assert.isNotNull(getNextSkillRune('missile', 1));
    assert.equal(formatRewardBadge(12), '9+');
  });
});

describe('Z151 jukebox active BGM track label', () => {
  test('resolves active chapter track in auto mode and locked track name otherwise', () => {
    assert.equal(getBgmModeLabel(1, 'auto'), '跟随章节 · 老城夜幕');
    assert.equal(getBgmModeLabel(4, 'auto'), '跟随章节 · 极寒水坝');
    assert.equal(getBgmModeLabel(1, 2), '锁定曲目 · 熔炉重工');
    assert.equal(getBgmModeLabel(99, 'auto'), '跟随章节 · 极寒水坝');
  });
});

describe('Z152 daily endless mutator counter-strategy tips', () => {
  test('provides a unique non-empty Chinese counter-strategy for every daily mutator', () => {
    const tips = DAILY_MUTATORS.map(m => getMutatorCounterTip(m));
    assert.isTrue(tips.every(t => t.length >= 12));
    assert.equal(new Set(tips).size, DAILY_MUTATORS.length);
  });
});

describe('Z153 claimOfflineAndOptimize welcome-back combo', () => {
  test('claims offline gold & gems and immediately runs daily routine + full optimization without spending gems', () => {
    setState({ offline: { seconds: 7200, gold: 80_000, gems: 15, estimatedKills: 600 }, gold: 0, gems: 50 });
    getState().claimOfflineAndOptimize();
    const after = getState();
    assert.isNull(after.offline);
    assert.isAtLeast(after.gems, 65);
    assert.isAtLeast(Object.values(after.units).filter(u => u.unlocked).length, 2);
  });
});

describe('Z154 offline vault fill progress bar helper', () => {
  test('computes percent, capped status and remaining seconds against 8-hour cap', () => {
    assert.deepEqual(getOfflineCapProgress(0), { percent: 0, capped: false, remainingToCapSec: MAX_OFFLINE_SECONDS });
    assert.deepEqual(getOfflineCapProgress(MAX_OFFLINE_SECONDS / 4), {
      percent: 25,
      capped: false,
      remainingToCapSec: (MAX_OFFLINE_SECONDS * 3) / 4,
    });
    assert.deepEqual(getOfflineCapProgress(MAX_OFFLINE_SECONDS + 500), {
      percent: 100,
      capped: true,
      remainingToCapSec: 0,
    });
  });
});

describe('Z155 chronicle milestone category counters', () => {
  test('tallies milestone counts accurately across all 6 chronicle kinds', () => {
    const entries = [
      { id: 'c1', kind: 'chapter' as const, title: 'Ch1', detail: '', date: '2026-01-01' },
      { id: 'c2', kind: 'chapter' as const, title: 'Ch2', detail: '', date: '2026-01-02' },
      { id: 'g1', kind: 'gem' as const, title: 'T4 Gem', detail: '', date: '2026-01-03' },
      { id: 'e1', kind: 'endless' as const, title: 'W10', detail: '', date: '2026-01-04' },
    ];
    assert.deepEqual(getChronicleKindCounts(entries), {
      chapter: 2,
      legendary: 0,
      endless: 1,
      prestige: 0,
      gem: 1,
      trial: 0,
    });
  });
});

describe('Z156 claimAllCodexRewards one-tap codex collector', () => {
  test('claims all eligible weapon codex, boss codex and bestiary rewards in one tap', () => {
    setState({
      discoveredWeaponKeys: ['laosi:rare', 'laosi:epic', 'laosi:legendary', 'yanxiong:rare', 'yanxiong:epic'],
      bossDefeatCounts: { ch1: 1, ch2: 1, ch3: 0, ch4: 0 },
      encounteredMobs: ['walker', 'runner'],
      gems: 0,
    });
    const claimed = getState().claimAllCodexRewards();
    assert.equal(claimed, 5);
    assert.isAbove(getState().gems, 0);
    assert.equal(getState().claimAllCodexRewards(), 0);
  });
});

describe('Z157 claimAllAchievements one-tap collector', () => {
  test('claims every eligible achievement in one tap and returns 0 when none remain', () => {
    setState({ totalKills: 600, bossKills: 3, gems: 0, claimedAchievements: [] });
    const count = getState().claimAllAchievements();
    assert.isAtLeast(count, 2);
    assert.isAbove(getState().gems, 0);
    assert.equal(getState().claimAllAchievements(), 0);
  });
});

describe('Z158 claimAllDailyBounties one-tap collector', () => {
  test('claims all completed daily bounties and automatically unlocks + claims the bounty chest', () => {
    setState({
      ...freshBounties(),
      dailyBountyProgress: { kills: 120, casts: 4, upgrades: 6, drops: 1 },
      gems: 0,
      relicShards: 0,
    });
    const claimed = getState().claimAllDailyBounties();
    assert.equal(claimed, 5);
    assert.equal(getState().gems, 34);
    assert.equal(getState().relicShards, 1);
    assert.equal(getState().claimAllDailyBounties(), 0);
  });
});

describe('Z159 claimAllMasteryTiers one-tap collector', () => {
  test('claims every unlocked collection mastery tier in one tap and grants gems', () => {
    setState({
      units: Object.fromEntries(UNIT_DEFS.map(d => [d.id, unitAtLevel(d.id, 1)])),
      facilityLevels: { teslaGrid: 1, sentryTurret: 1, repairDrone: 1 },
      relicLevels: { abacus: 1, bowl: 1, tome: 1, bond: 1, horn: 1, star: 1 },
      bossDefeatCounts: { ch1: 1, ch2: 1, ch3: 1, ch4: 1 },
      highestStageIndex: 15,
      endlessUnlocked: true,
      claimedMasteryTiers: [],
      gems: 0,
    });
    const claimed = getState().claimAllMasteryTiers();
    assert.isAtLeast(claimed, 2);
    assert.isAbove(getState().gems, 0);
    assert.equal(getState().claimAllMasteryTiers(), 0);
  });
});

describe('Z160 claimAllEndlessMilestones one-tap collector', () => {
  test('claims every reached endless wave milestone in one tap and grants gems, shards and gems', () => {
    setState({ endlessUnlocked: true, bestEndlessWave: 15, claimedEndlessMilestones: [], gems: 0, relicShards: 0 });
    const count = getState().claimAllEndlessMilestones();
    assert.equal(count, 3);
    assert.equal(getState().gems, 10 + 18 + 28);
    assert.equal(getState().relicShards, 1 + 2 + 3);
    assert.equal(getState().claimAllEndlessMilestones(), 0);
  });
});

describe('Z161 daily boss bounty status & stages-until-unlock tracker', () => {
  test('distinguishes locked (with exact stage gap), hunt, ready, and claimed states cleanly', () => {
    const today = '2026-06-01';
    const target = getDailyBossBounty(today);
    const locked = getDailyBossBountyStatus({ bossBountyDate: '', bossBountyKills: 0, bossBountyClaimed: false, highestStageIndex: 0 }, today);
    assert.equal(locked.status, 'locked');
    assert.equal(locked.stagesUntilUnlock, target.stageIndex);

    const hunt = getDailyBossBountyStatus({ bossBountyDate: '', bossBountyKills: 0, bossBountyClaimed: false, highestStageIndex: target.stageIndex }, today);
    assert.equal(hunt.status, 'hunt');
    assert.equal(hunt.stagesUntilUnlock, 0);

    const ready = getDailyBossBountyStatus({ bossBountyDate: today, bossBountyKills: 1, bossBountyClaimed: false, highestStageIndex: target.stageIndex }, today);
    assert.equal(ready.status, 'ready');

    const claimed = getDailyBossBountyStatus({ bossBountyDate: today, bossBountyKills: 1, bossBountyClaimed: true, highestStageIndex: target.stageIndex }, today);
    assert.equal(claimed.status, 'claimed');
  });
});

describe('Z162 forge affordability calculator', () => {
  test('computes affordable counts for weapon boxes, gem crafts and relic forges', () => {
    assert.deepEqual(getForgeAffordability(0, 0), {
      weaponBoxes: 0,
      gemCrafts: 0,
      relicShardForges: 0,
      relicGemForges: 0,
    });
    const aff = getForgeAffordability(FORGE_COST * 5 + 3, 7);
    assert.equal(aff.weaponBoxes, 5);
    assert.equal(aff.gemCrafts, 3);
    assert.equal(aff.relicShardForges, 7);
    assert.equal(aff.relicGemForges, Math.floor((FORGE_COST * 5 + 3) / 15));
  });
});

describe('Z163 weapon bag capacity threshold tracker', () => {
  test('flags nearFull at >=80% capacity and full at 100% with exact free slot count', () => {
    const low = getBagCapacityStatus(5, 30);
    assert.equal(low.freeSlots, 25);
    assert.isFalse(low.nearFull);
    assert.isFalse(low.full);

    const warn = getBagCapacityStatus(24, 30);
    assert.equal(warn.freeSlots, 6);
    assert.equal(warn.percent, 80);
    assert.isTrue(warn.nearFull);
    assert.isFalse(warn.full);

    const full = getBagCapacityStatus(30, 30);
    assert.equal(full.freeSlots, 0);
    assert.isTrue(full.nearFull);
    assert.isTrue(full.full);
  });
});

describe('Z164 tactical supply flare live gold yield helper', () => {
  test('scales supply flare gold yield smoothly with DPS and stage index', () => {
    const low = getState().gold;
    setState({ gems: 50, stageIndex: 0 });
    const g0 = flareGold(getState());
    getState().buyItem('flare');
    assert.equal(getState().gold, low + g0);

    setState({ stageIndex: 12 });
    const g12 = flareGold(getState());
    assert.isAbove(g12, g0);
  });
});

describe('Z165 live damage meter descending ranking', () => {
  test('ranks damage sources highest-first while preserving original order on ties', () => {
    const sources = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
    const ranked = rankDamageSources(sources, { a: 500, b: 1800, c: 500, d: 0 });
    assert.deepEqual(ranked.map(s => s.id), ['b', 'a', 'c', 'd']);
  });
});

describe('Z166 boss 50% enrage threshold tracker', () => {
  test('tracks HP percentage, enraged flag, and percent remaining until 50% enrage line', () => {
    assert.deepEqual(getBossEnrageProgress(1000, 1000), { hpPercent: 100, enraged: false, percentUntilEnrage: 50 });
    assert.deepEqual(getBossEnrageProgress(620, 1000), { hpPercent: 62, enraged: false, percentUntilEnrage: 12 });
    assert.deepEqual(getBossEnrageProgress(500, 1000), { hpPercent: 50, enraged: true, percentUntilEnrage: 0 });
    assert.deepEqual(getBossEnrageProgress(200, 1000), { hpPercent: 20, enraged: true, percentUntilEnrage: 0 });
  });
});

describe('Z167 boss momentum stack progress tracker', () => {
  test('tracks current stacks, bonus percent, kills to max and maxed flag', () => {
    assert.deepEqual(getBossMomentumProgress(0), { stacks: 0, maxStacks: 5, bonusPct: 0, maxBonusPct: 20, maxed: false, killsToMax: 5 });
    assert.deepEqual(getBossMomentumProgress(3), { stacks: 3, maxStacks: 5, bonusPct: 12, maxBonusPct: 20, maxed: false, killsToMax: 2 });
    assert.deepEqual(getBossMomentumProgress(7), { stacks: 5, maxStacks: 5, bonusPct: 20, maxBonusPct: 20, maxed: true, killsToMax: 0 });
  });
});

describe('Z168 game speed cycle helper & labels', () => {
  test('cycles 1 -> 2 -> 3 -> 1 and maps each speed to its Chinese label', () => {
    assert.equal(nextGameSpeed(1), 2);
    assert.equal(nextGameSpeed(2), 3);
    assert.equal(nextGameSpeed(3), 1);
    assert.equal(GAME_SPEED_LABELS[1], '标准');
    assert.equal(GAME_SPEED_LABELS[2], '疾行');
    assert.equal(GAME_SPEED_LABELS[3], '极速');
  });
});

describe('Z169 claimAllEverything universal reward collector', () => {
  test('sweeps activity rewards, challenge medals and story comics in one call with accurate gem/shard delta', () => {
    setState({
      highestStageIndex: 8,
      flawlessBossClears: 1,
      speed3Clears: 1,
      totalKills: 200,
      gems: 10,
      relicShards: 0,
    });
    const res = getState().claimAllEverything();
    assert.isAtLeast(res.totalClaimed, 5);
    assert.isAbove(res.gemsEarned, 20);
    assert.equal(getState().gems, 10 + res.gemsEarned);
    assert.equal(getState().claimAllEverything().totalClaimed, 0);
  });
});

describe('Z170 milestone: save health telemetry & Z151-Z169 integrated check', () => {
  test('verifies save round-trip health summary alongside Z151-Z169 QoL helpers', () => {
    setState({
      highestStageIndex: 15,
      stageIndex: 15,
      endlessUnlocked: true,
      bestEndlessWave: 15,
      gold: 150_000,
      gems: 120,
      relicShards: 12,
      flawlessBossClears: 1,
      totalKills: 300,
    });
    getState().runDailyAndOptimize();
    getState().claimAllEverything();

    const health = getSaveHealthSummary(getState());
    assert.isTrue(health.valid);
    assert.isAbove(health.bytes, 100);
    assert.isAbove(Number(health.sizeKb), 0);

    assert.equal(getBgmModeLabel(4, 'auto'), '跟随章节 · 极寒水坝');
    assert.isAbove(getMutatorCounterTip(DAILY_MUTATORS[0]).length, 10);
    assert.equal(getOfflineCapProgress(MAX_OFFLINE_SECONDS).percent, 100);
    assert.isAbove(flareGold(getState()), 0);
    assert.equal(getBossEnrageProgress(500, 1000).enraged, true);
    assert.equal(getBossMomentumProgress(5).maxed, true);
    assert.equal(nextGameSpeed(3), 1);
  });
});

describe('Z171 next commander title progress tracker', () => {
  test('reports exact current/target progress for next locked title and returns null when all unlocked', () => {
    const t1 = getNextTitleProgress({ totalKills: 250, bossKills: 0, maxComboRecord: 0, bestTrialDamage: 0, bestEndlessWave: 0, prestigeCount: 0 });
    assert.ok(t1);
    assert.equal(t1!.title.id, 'reaper');
    assert.equal(t1!.percent, 50);

    const t2 = getNextTitleProgress({ totalKills: 500, bossKills: 3, maxComboRecord: 0, bestTrialDamage: 0, bestEndlessWave: 0, prestigeCount: 0 });
    assert.equal(t2!.title.id, 'slayer');
    assert.equal(t2!.percent, 60);

    const allDone = getNextTitleProgress({ totalKills: 500, bossKills: 5, maxComboRecord: 50, bestTrialDamage: 50_000, bestEndlessWave: 5, prestigeCount: 1 });
    assert.isNull(allDone);
  });
});

describe('Z172 overall 16-stage campaign progress summary', () => {
  test('tracks cleared stages, completion percent and completed flag across all 16 stages', () => {
    assert.deepEqual(getCampaignProgressSummary(0, false), { clearedStages: 0, totalStages: 16, percent: 0, completed: false });
    assert.deepEqual(getCampaignProgressSummary(8, false), { clearedStages: 8, totalStages: 16, percent: 50, completed: false });
    assert.deepEqual(getCampaignProgressSummary(15, false), { clearedStages: 15, totalStages: 16, percent: 94, completed: false });
    assert.deepEqual(getCampaignProgressSummary(15, true), { clearedStages: 16, totalStages: 16, percent: 100, completed: true });
  });
});

describe('Z173 supply wheel daily spin status helper', () => {
  test('tracks free spin availability, remaining paid spins and next spin cost cleanly', () => {
    assert.deepEqual(getSupplyWheelStatus({ wheelDate: '2026-01-01', freeSpinUsed: true, paidSpinsToday: 5 }, '2026-01-02'), {
      freeAvailable: true,
      paidRemaining: WHEEL_MAX_PAID_SPINS,
      totalRemaining: WHEEL_MAX_PAID_SPINS + 1,
      nextCost: 0,
    });
    assert.deepEqual(getSupplyWheelStatus({ wheelDate: '2026-01-02', freeSpinUsed: true, paidSpinsToday: 2 }, '2026-01-02'), {
      freeAvailable: false,
      paidRemaining: WHEEL_MAX_PAID_SPINS - 2,
      totalRemaining: WHEEL_MAX_PAID_SPINS - 2,
      nextCost: WHEEL_PAID_COST,
    });
    assert.deepEqual(getSupplyWheelStatus({ wheelDate: '2026-01-02', freeSpinUsed: true, paidSpinsToday: WHEEL_MAX_PAID_SPINS }, '2026-01-02'), {
      freeAvailable: false,
      paidRemaining: 0,
      totalRemaining: 0,
      nextCost: null,
    });
  });
});

describe('Z174 smart build archetype match counter', () => {
  test('counts matched Lv.15+ specs against boss-slayer and gold-farm presets', () => {
    const lv15Units = Object.fromEntries(UNIT_DEFS.map(d => [d.id, unitAtLevel(d.id, 15)]));
    assert.deepEqual(getArchetypeMatchCount(lv15Units, {}, 'boss-slayer'), { matched: 0, eligible: 5, fullyMatched: false });

    setState({ units: lv15Units, heroSpecs: {} });
    getState().applySmartArchetype('boss-slayer');
    assert.deepEqual(getArchetypeMatchCount(getState().units, getState().heroSpecs, 'boss-slayer'), {
      matched: 5,
      eligible: 5,
      fullyMatched: true,
    });
    assert.deepEqual(getArchetypeMatchCount(getState().units, getState().heroSpecs, 'gold-farm'), {
      matched: 0,
      eligible: 5,
      fullyMatched: false,
    });
  });
});

describe('Z175 auto-salvage filter policy descriptions', () => {
  test('returns distinct non-empty Chinese policy descriptions for off, common and rare filters', () => {
    const off = getAutoSalvageDescription('off');
    const common = getAutoSalvageDescription('common');
    const rare = getAutoSalvageDescription('rare');
    assert.equal(new Set([off, common, rare]).size, 3);
    assert.include(off, '关闭');
    assert.include(common, '普通');
    assert.include(rare, '稀有');
  });
});

describe('Z176 bestiary remaining gem summary', () => {
  test('counts seen, claimed, claimable mobs and remaining bestiary gems accurately', () => {
    const fresh = getBestiarySummary([], []);
    assert.equal(fresh.seenCount, 0);
    assert.equal(fresh.totalCount, BESTIARY.length);
    assert.equal(fresh.remainingGems, BESTIARY.length * BESTIARY_REWARD);

    const mid = getBestiarySummary(['walker', 'runner', 'brute'], ['walker']);
    assert.equal(mid.seenCount, 3);
    assert.equal(mid.claimedCount, 1);
    assert.equal(mid.claimableCount, 2);
    assert.equal(mid.remainingGems, (BESTIARY.length - 1) * BESTIARY_REWARD);
  });
});

describe('Z177 boss codex summary telemetry', () => {
  test('counts defeated boss species, total boss defeats, claimed rewards and remaining gems', () => {
    const empty = getBossCodexSummary({ ch1: 0, ch2: 0, ch3: 0, ch4: 0 }, []);
    assert.equal(empty.defeatedTypes, 0);
    assert.equal(empty.totalDefeats, 0);
    assert.equal(empty.remainingGems, BOSS_DEFS.length * CODEX_REWARD);

    const mid = getBossCodexSummary({ ch1: 4, ch2: 2, ch3: 0, ch4: 1 }, ['ch1']);
    assert.equal(mid.defeatedTypes, 3);
    assert.equal(mid.totalDefeats, 7);
    assert.equal(mid.claimedCount, 1);
    assert.equal(mid.remainingGems, 3 * CODEX_REWARD);
  });
});

describe('Z178 double-gold boost remaining timer formatter', () => {
  test('formats remaining seconds cleanly and reports inactive when expired', () => {
    assert.deepEqual(getGoldBoostRemaining(1000, 2000), { active: false, secondsLeft: 0, label: '未激活' });
    assert.deepEqual(getGoldBoostRemaining(46_000, 1000), { active: true, secondsLeft: 45, label: '45秒' });
    assert.deepEqual(getGoldBoostRemaining(126_000, 1000), { active: true, secondsLeft: 125, label: '2分05秒' });
  });
});

describe('Z179 emergency wall repair need preview', () => {
  test('reports exact missing HP, health percentage, and full status', () => {
    assert.deepEqual(getWallRepairNeed(20, 20), {
      missingHp: 0,
      hpPct: 100,
      full: true,
      label: '防线满血 (20/20) · 无需维修',
    });
    assert.deepEqual(getWallRepairNeed(9, 20), {
      missingHp: 11,
      hpPct: 45,
      full: false,
      label: '当前 9/20 (45%) · 立即修复 +11 点',
    });
  });
});

describe('Z180 milestone: active buffs summary and Z171-Z180 telemetry integration', () => {
  test('summarizes live hero buffs, hidden overflow count, gold boost, and integrates Z171-Z179 helpers', () => {
    const now = 10_000;
    const empty = getActiveBuffsSummary([], 5_000, now);
    assert.equal(empty.totalBuffCount, 0);
    assert.equal(empty.hiddenHeroBuffCount, 0);
    assert.equal(empty.label, '当前无生效增益');

    const stacked = getActiveBuffsSummary(
      [
        { id: 'laosi', heroId: 'laosi', expiresAt: now + 8_000 },
        { id: 'chengge', heroId: 'chengge', expiresAt: now + 12_000 },
        { id: 'laopeng', heroId: 'laopeng', expiresAt: now + 15_000 },
        { id: 'overdrive', expiresAt: now + 20_000 },
        { id: 'expired', heroId: 'qiaoge', expiresAt: now - 1_000 },
      ],
      now + 60_000,
      now,
    );
    assert.equal(stacked.heroBuffCount, 3);
    assert.equal(stacked.hiddenHeroBuffCount, 1);
    assert.equal(stacked.totalBuffCount, 5);
    assert.equal(stacked.longestSecondsLeft, 60);
    assert.include(stacked.label, '5 项增益生效中');

    // Cross-check Z171-Z179 telemetry coherence
    assert.isTrue(getCampaignProgressSummary(15, true).completed);
    assert.isTrue(getSupplyWheelStatus({ wheelDate: '', freeSpinUsed: false, paidSpinsToday: 0 }, '2026-12-28').freeAvailable);
    assert.isFalse(getWallRepairNeed(10, 20).full);
    assert.isTrue(getGoldBoostRemaining(now + 60_000, now).active);
    assert.include(getAutoSalvageDescription('rare'), '稀有');
  });
});

describe('Z181 gem craft affordability preview', () => {
  test('computes single/5-pull craft counts and shard shortages accurately', () => {
    assert.deepEqual(getGemCraftAffordability(0), {
      singleCount: 0,
      batch5Count: 0,
      shardsToSingle: GEM_CRAFT_SHARD_COST,
      shardsToBatch5: GEM_CRAFT_SHARD_COST * 5,
    });
    assert.deepEqual(getGemCraftAffordability(5), {
      singleCount: 2,
      batch5Count: 0,
      shardsToSingle: 0,
      shardsToBatch5: 5,
    });
    assert.deepEqual(getGemCraftAffordability(23), {
      singleCount: 11,
      batch5Count: 2,
      shardsToSingle: 0,
      shardsToBatch5: 0,
    });
  });
});

describe('Z182 DPS trial milestones remaining rewards summary', () => {
  test('aggregates claimed count, remaining gems/shards and allCleared flag accurately', () => {
    const fresh = getTrialMilestonesSummary([]);
    assert.equal(fresh.claimedCount, 0);
    assert.equal(fresh.totalCount, TRIAL_MILESTONES.length);
    assert.equal(fresh.remainingGems, 116);
    assert.equal(fresh.remainingShards, 6);
    assert.isFalse(fresh.allCleared);

    const mid = getTrialMilestonesSummary(['trial-10k', 'trial-50k']);
    assert.equal(mid.claimedCount, 2);
    assert.equal(mid.remainingGems, 96);
    assert.equal(mid.remainingShards, 6);
    assert.isFalse(mid.allCleared);

    const done = getTrialMilestonesSummary(TRIAL_MILESTONES.map(t => t.id));
    assert.equal(done.claimedCount, TRIAL_MILESTONES.length);
    assert.equal(done.remainingGems, 0);
    assert.equal(done.remainingShards, 0);
    assert.isTrue(done.allCleared);
  });
});

describe('Z183 power tier DPS gap calculator', () => {
  test('computes exact DPS gap, progress percentage and max-tier status', () => {
    const start = getPowerTierGap(100);
    assert.equal(start.current.grade, 'D');
    assert.equal(start.next?.grade, 'C');
    assert.equal(start.dpsNeeded, 150);
    assert.equal(start.progressPct, 40);
    assert.isFalse(start.isMax);

    const maxed = getPowerTierGap(1_500_000);
    assert.equal(maxed.current.grade, 'EX');
    assert.isNull(maxed.next);
    assert.equal(maxed.dpsNeeded, 0);
    assert.equal(maxed.progressPct, 100);
    assert.isTrue(maxed.isMax);
  });
});

describe('Z184 daily checklist progress summary', () => {
  test('computes completion count, percentage and allDone flag across daily tasks', () => {
    const today = localDateKey();
    const initial = getDailyChecklistProgress(getState(), today);
    assert.equal(initial.doneCount, 0);
    assert.equal(initial.totalCount, 4);
    assert.equal(initial.percent, 0);
    assert.isFalse(initial.allDone);

    getState().claimSupply();
    setState({ wheelDate: today, freeSpinUsed: true });
    const half = getDailyChecklistProgress(getState(), today);
    assert.equal(half.doneCount, 2);
    assert.equal(half.percent, 50);
    assert.isFalse(half.allDone);

    setState({ gold: 500_000 });
    getState().buyAllGoldMarketOffers();
    setState({ bossBountyDate: today, bossBountyKills: 1, bossBountyClaimed: true });
    const finished = getDailyChecklistProgress(getState(), today);
    assert.equal(finished.doneCount, 4);
    assert.equal(finished.percent, 100);
    assert.isTrue(finished.allDone);
  });
});

describe('Z185 account grade next-tier goal calculator', () => {
  test('computes points needed and progress percentage to next grade and caps cleanly at EX', () => {
    const mid = getNextAccountGradeGoal(1_400);
    assert.equal(mid.current.grade, 'B');
    assert.equal(mid.next?.grade, 'A');
    assert.equal(mid.pointsNeeded, 600);
    assert.equal(mid.progressPct, 50);

    const maxed = getNextAccountGradeGoal(22_000);
    assert.equal(maxed.current.grade, 'EX');
    assert.isNull(maxed.next);
    assert.equal(maxed.pointsNeeded, 0);
    assert.equal(maxed.progressPct, 100);
  });
});

describe('Z186 lowest completion pillar recommendation', () => {
  test('identifies the lowest unfinished pillar and returns null when all pillars are 100%', () => {
    const low = getLowestCompletionItem([
      { label: '防区通关', done: 8, total: 16 },
      { label: '荣誉勋章', done: 1, total: 6 },
      { label: '宝石插槽', done: 5, total: 5 },
    ]);
    assert.isNotNull(low);
    assert.equal(low!.item.label, '荣誉勋章');
    assert.equal(low!.remaining, 5);
    assert.equal(low!.percent, 17);

    assert.isNull(getLowestCompletionItem([
      { label: '防区通关', done: 16, total: 16 },
      { label: '宝石插槽', done: 5, total: 5 },
    ]));
  });
});

describe('Z187 weapon rarity filter counts', () => {
  test('counts all, legendary, epic, rare and ascendable weapons accurately', () => {
    const base = rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' });
    const list = [
      { ...base, id: 'c1', rarity: 'common' as const },
      { ...base, id: 'r1', rarity: 'rare' as const },
      { ...base, id: 'r2', rarity: 'rare' as const },
      { ...base, id: 'e1', rarity: 'epic' as const },
      { ...base, id: 'l1', rarity: 'legendary' as const },
    ];
    assert.deepEqual(getWeaponFilterCounts(list), {
      all: 5,
      legendary: 1,
      epic: 1,
      rare: 2,
      ascendable: 3,
    });
  });
});

describe('Z188 previewEnhanceAllEquipped greedy forecast', () => {
  test('matches real enhanceAllEquippedWeapons upgrade count and total gold spent', () => {
    const w1 = { ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' }), id: 'eq1', heroId: 'laosi' as const, rarity: 'rare' as const, enhanceLevel: 0 };
    const w2 = { ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'epic' }), id: 'eq2', heroId: 'yanxiong' as const, rarity: 'epic' as const, enhanceLevel: 0 };
    const startGold = 3_000;
    const preview = previewEnhanceAllEquipped({ laosi: w1, yanxiong: w2 }, startGold);
    assert.isAbove(preview.upgrades, 0);
    assert.isAtMost(preview.goldCost, startGold);

    setState({ equippedWeapons: { laosi: w1, yanxiong: w2 }, gold: startGold });
    const actualUpgrades = getState().enhanceAllEquippedWeapons();
    assert.equal(actualUpgrades, preview.upgrades);
    assert.equal(startGold - getState().gold, preview.goldCost);
  });
});

describe('Z189 previewAscendAllEquipped multi-tier forecast', () => {
  test('matches real ascendAllEquippedWeapons count, gold cost and shard cost', () => {
    const rareW = { ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' }), id: 'asc1', heroId: 'laosi' as const, rarity: 'rare' as const };
    const epicW = { ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'epic' }), id: 'asc2', heroId: 'yanxiong' as const, rarity: 'epic' as const };
    const startGold = 50_000;
    const startShards = 20;
    const preview = previewAscendAllEquipped({ laosi: rareW, yanxiong: epicW }, startGold, startShards);
    assert.equal(preview.count, 3); // rare->epic->legendary + epic->legendary

    setState({ equippedWeapons: { laosi: rareW, yanxiong: epicW }, gold: startGold, relicShards: startShards });
    const actual = getState().ascendAllEquippedWeapons();
    assert.equal(actual, preview.count);
    assert.equal(startGold - getState().gold, preview.goldCost);
    assert.equal(startShards - getState().relicShards, preview.shardCost);
  });
});

describe('Z190 milestone: previewCleanBagSafely and Z181-Z190 integrated check', () => {
  test('accurately predicts locked/salvaged counts and integrates Z181-Z189 helpers cleanly', () => {
    const epicW = { ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'epic' }), id: 'cb1', rarity: 'epic' as const, locked: false };
    const lowCommon = {
      ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'common' }),
      id: 'cb2',
      rarity: 'common' as const,
      locked: false,
      affixes: [{ type: 'atkPct' as const, value: 1 }],
    };
    const alreadyLocked = { ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' }), id: 'cb3', rarity: 'rare' as const, locked: true };

    const preview = previewCleanBagSafely([epicW, lowCommon, alreadyLocked]);
    assert.equal(preview.toLock, 1);
    assert.equal(preview.toSalvage, 1);
    assert.isAbove(preview.gold, 0);

    setState({ weaponInventory: [epicW, lowCommon, alreadyLocked], gold: 0, relicShards: 0 });
    const res = getState().cleanBagSafely();
    assert.equal(res.locked, preview.toLock);
    assert.isTrue(res.salvaged);
    assert.equal(getState().gold, preview.gold);
    assert.equal(getState().relicShards, preview.shards);

    // Cross-check Z181-Z189 helpers
    assert.equal(getGemCraftAffordability(10).batch5Count, 1);
    assert.equal(getTrialMilestonesSummary([]).totalCount, TRIAL_MILESTONES.length);
    assert.equal(getPowerTierGap(0).current.grade, 'D');
    assert.equal(getNextAccountGradeGoal(0).current.grade, 'C');
    assert.equal(getWeaponFilterCounts([epicW, lowCommon]).all, 2);
  });
});

describe('Z191 previewUpgradeAllRelics batch forecast', () => {
  test('matches real upgradeAllAffordableRelics upgrade count and shard cost, capping at max levels', () => {
    const startLevels = { abacus: 4, bowl: 5, tome: 5, bond: 5, horn: 5, star: 4 };
    assert.deepEqual(previewUpgradeAllRelics(startLevels, 10), { upgrades: 2, shardCost: 2 });

    setState({ relicLevels: startLevels, relicShards: 10 });
    const actual = getState().upgradeAllAffordableRelics();
    assert.equal(actual, 2);
    assert.equal(getState().relicShards, 8);
  });
});

describe('Z192 previewUpgradeAllFacilities batch forecast', () => {
  test('matches real upgradeAllAffordableFacilities count and total gold spent', () => {
    const startLevels = { teslaGrid: 0, sentryTurret: 0, repairDrone: 0 };
    const startGold = 2_000;
    const preview = previewUpgradeAllFacilities(startLevels, startGold);
    assert.isAbove(preview.upgrades, 0);
    assert.isAtMost(preview.goldCost, startGold);

    setState({ facilityLevels: startLevels, gold: startGold });
    const actual = getState().upgradeAllAffordableFacilities();
    assert.equal(actual, preview.upgrades);
    assert.equal(startGold - getState().gold, preview.goldCost);
  });
});

describe('Z193 previewUpgradeAllTalents batch forecast', () => {
  test('matches real upgradeAllAffordableTalents count, gold cost and gem cost', () => {
    const startLevels = { attack: 0, fireRate: 0, critChance: 0, critDamage: 0, goldBonus: 0, wallArmor: 0, knockback: 0 };
    const startGold = 2_000;
    const startGems = 30;
    const preview = previewUpgradeAllTalents(startLevels, startGold, startGems);
    assert.isAbove(preview.upgrades, 0);
    assert.isAtMost(preview.goldCost, startGold);
    assert.isAtMost(preview.gemCost, startGems);

    setState({ talentLevels: startLevels, gold: startGold, gems: startGems });
    const actual = getState().upgradeAllAffordableTalents();
    assert.equal(actual, preview.upgrades);
    assert.equal(startGold - getState().gold, preview.goldCost);
    assert.equal(startGems - getState().gems, preview.gemCost);
  });
});

describe('Z194 previewUpgradeAllUnits balanced batch forecast', () => {
  test('matches real upgradeAllAffordableUnits count and gold cost within step cap', () => {
    const startGold = 800;
    const preview = previewUpgradeAllUnits(getState().units, startGold, 50);
    assert.isAbove(preview.upgrades, 0);
    assert.isAtMost(preview.goldCost, startGold);

    setState({ gold: startGold });
    const actual = getState().upgradeAllAffordableUnits(50);
    assert.equal(actual, preview.upgrades);
    assert.equal(startGold - getState().gold, preview.goldCost);
  });
});

describe('Z195 previewUpgradeAllSkills batch forecast', () => {
  test('matches real upgradeAllAffordableSkills count and total gem cost', () => {
    const startGems = 60;
    const preview = previewUpgradeAllSkills(getState().skillLevels, getState().heroBuffLevels, startGems);
    assert.isAbove(preview.upgrades, 0);
    assert.isAtMost(preview.gemCost, startGems);

    setState({ gems: startGems });
    const actual = getState().upgradeAllAffordableSkills();
    assert.equal(actual, preview.upgrades);
    assert.equal(startGems - getState().gems, preview.gemCost);
  });
});

describe('Z196 describeNextAutoUpgradeGoal quartermaster preview', () => {
  test('prioritizes damaged wall below 70% and computes exact gold shortfall otherwise', () => {
    const damaged = describeNextAutoUpgradeGoal({ ...getState(), gold: 0, breachHp: 5, breachMaxHp: 20 });
    assert.isNotNull(damaged);
    assert.include(damaged!.label, '抢修加固高楼');
    assert.isFalse(damaged!.affordable);
    assert.equal(damaged!.goldNeeded, damaged!.cost);

    const healthy = describeNextAutoUpgradeGoal({ ...getState(), gold: 10, breachHp: 20, breachMaxHp: 20 });
    assert.isNotNull(healthy);
    assert.equal(healthy!.goldNeeded, Math.max(0, healthy!.cost - 10));
  });
});

describe('Z197 build readiness summary headline', () => {
  test('reports ready when no tips remain and surfaces priority action when tips exist', () => {
    const ready = getBuildReadinessSummary([]);
    assert.isTrue(ready.ready);
    assert.equal(ready.count, 0);
    assert.include(ready.headline, '战备已拉满');

    const pending = getBuildReadinessSummary([
      { id: 'claim-activity', icon: '🎁', title: '待领奖励', detail: '领奖', actionLabel: '一键全领' },
      { id: 'upgrade-talent', icon: '⭐', title: '强化天赋', detail: '升天赋', actionLabel: '强化天赋' },
    ]);
    assert.isFalse(pending.ready);
    assert.equal(pending.count, 2);
    assert.include(pending.headline, '2项');
    assert.include(pending.headline, '一键全领');
  });
});

describe('Z198 previewUnlockAllUnits recruit forecast', () => {
  test('matches real unlockAllAffordableUnits recruit count and total gold spent', () => {
    const startGold = 5_000;
    const preview = previewUnlockAllUnits(getState().units, startGold);
    assert.isAbove(preview.count, 0);
    assert.lengthOf(preview.names, preview.count);
    assert.isAtMost(preview.goldCost, startGold);

    setState({ gold: startGold });
    const actual = getState().unlockAllAffordableUnits();
    assert.equal(actual, preview.count);
    assert.equal(startGold - getState().gold, preview.goldCost);
  });
});

describe('Z199 career highlight badge selector', () => {
  test('picks highest-prestige highlight badge from endless, campaign, boss kills, and combo', () => {
    assert.include(getCareerHighlightBadge({ bestEndlessWave: 35, highestStageIndex: 15, bossKills: 40, maxComboRecord: 99 }), '无尽第35波主宰');
    assert.include(getCareerHighlightBadge({ bestEndlessWave: 12, highestStageIndex: 15, bossKills: 40, maxComboRecord: 99 }), '无尽第12波悍将');
    assert.include(getCareerHighlightBadge({ bestEndlessWave: 0, highestStageIndex: 15, bossKills: 40, maxComboRecord: 99 }), '16关末日全制霸');
    assert.include(getCareerHighlightBadge({ bestEndlessWave: 0, highestStageIndex: 3, bossKills: 25, maxComboRecord: 99 }), '首领猎手');
    assert.include(getCareerHighlightBadge({ bestEndlessWave: 0, highestStageIndex: 3, bossKills: 5, maxComboRecord: 60 }), '60连杀狂潮');
    assert.include(getCareerHighlightBadge({ bestEndlessWave: 0, highestStageIndex: 0, bossKills: 0, maxComboRecord: 0 }), '末日防线新锐');
  });
});

describe('Z200 v8.0 bicentennial milestone: Z191-Z199 full-stack batch-preview and telemetry integration', () => {
  test('verifies all batch previews match real store executions and round-trips cleanly through save export/import', () => {
    setState({
      gold: 8_000,
      gems: 80,
      relicShards: 12,
      highestStageIndex: 15,
      endlessUnlocked: true,
      bestEndlessWave: 32,
      totalKills: 200,
      bossKills: 45,
      maxComboRecord: 88,
    });
    const st = getState();

    // 1. Recruit preview -> real execution
    const recruitPrev = previewUnlockAllUnits(st.units, st.gold);
    assert.isAbove(recruitPrev.count, 0);
    assert.equal(st.unlockAllAffordableUnits(), recruitPrev.count);

    // 2. Unit batch upgrade preview -> real execution
    const unitPrev = previewUpgradeAllUnits(getState().units, getState().gold, 50);
    assert.isAbove(unitPrev.upgrades, 0);
    assert.equal(getState().upgradeAllAffordableUnits(50), unitPrev.upgrades);

    // 3. Relic batch forge preview -> real execution
    const relicPrev = previewUpgradeAllRelics(getState().relicLevels, getState().relicShards);
    assert.isAbove(relicPrev.upgrades, 0);
    assert.equal(getState().upgradeAllAffordableRelics(), relicPrev.upgrades);

    // 4. Facility batch upgrade preview -> real execution
    setState({ gold: 3_000 });
    const facPrev = previewUpgradeAllFacilities(getState().facilityLevels, getState().gold);
    assert.isAbove(facPrev.upgrades, 0);
    assert.equal(getState().upgradeAllAffordableFacilities(), facPrev.upgrades);

    // 5. Talent & skill batch previews -> real executions
    setState({ gold: 2_000, gems: 80 });
    const talPrev = previewUpgradeAllTalents(getState().talentLevels, getState().gold, getState().gems);
    assert.isAbove(talPrev.upgrades, 0);
    assert.equal(getState().upgradeAllAffordableTalents(), talPrev.upgrades);

    setState({ gems: 50 });
    const skPrev = previewUpgradeAllSkills(getState().skillLevels, getState().heroBuffLevels, getState().gems);
    assert.isAbove(skPrev.upgrades, 0);
    assert.equal(getState().upgradeAllAffordableSkills(), skPrev.upgrades);

    // 6. Quartermaster goal, readiness summary & career highlight coherence
    assert.isNotNull(describeNextAutoUpgradeGoal(getState()));
    assert.isTrue(getBuildReadinessSummary([]).ready);
    assert.include(getCareerHighlightBadge(getState()), '无尽第32波主宰');

    // 7. Save export/import round-trip integrity
    const imported = importGame(exportGame(getState()));
    assert.isNotNull(imported);
    assert.equal(imported!.bestEndlessWave, 32);
    assert.equal(imported!.highestStageIndex, 15);
  });
});

describe('Z201 boss phase counterplay cue', () => {
  test('surfaces tactical counter cues for charging, roaring, meteor, shielded and weakened phases', () => {
    assert.isNull(getBossPhaseCounterCue(0, 'idle', 0));
    assert.include(getBossPhaseCounterCue(0, 'charging', 0) ?? '', '打断');
    assert.include(getBossPhaseCounterCue(1, 'roaring', 0) ?? '', '减半回血');
    assert.include(getBossPhaseCounterCue(2, 'meteor', 0) ?? '', '陨石');
    assert.include(getBossPhaseCounterCue(3, 'shielded', 500) ?? '', '破盾');
    assert.include(getBossPhaseCounterCue(0, 'weakened', 0) ?? '', '爆发窗口');
  });
});

describe('Z202 specialization role tags', () => {
  test('provides a distinct Chinese tactical role tag for all 10 hero specialization branches', () => {
    const tags = Object.values(SPECIALIZATIONS).flat().map(branch => getSpecRoleTag(branch.id));
    assert.equal(tags.length, 10);
    assert.equal(new Set(tags).size, 10);
    assert.equal(getSpecRoleTag('unknown-spec'), '✨ 觉醒专精');
  });
});

describe('Z203 endless wave threat tier rating', () => {
  test('maps endless waves cleanly across 5 escalating threat tiers', () => {
    assert.equal(getEndlessThreatTier(1).tier, 1);
    assert.equal(getEndlessThreatTier(6).tier, 2);
    assert.equal(getEndlessThreatTier(15).tier, 3);
    assert.equal(getEndlessThreatTier(25).tier, 4);
    assert.equal(getEndlessThreatTier(40).tier, 5);
    assert.equal(getEndlessThreatTier(40).label, '神话深渊');
  });
});

describe('Z204 top stacked tactical chip summary', () => {
  test('returns null when empty and breaks stack ties by higher chip rarity', () => {
    assert.isNull(getTopStackedChip([]));
    const stacked = getTopStackedChip(['precision', 'magazine', 'magazine', 'headshot']);
    assert.isNotNull(stacked);
    assert.equal(stacked!.chip.id, 'magazine');
    assert.equal(stacked!.count, 2);

    const tied = getTopStackedChip(['precision', 'slayer']); // rare vs epic both x1
    assert.isNotNull(tied);
    assert.equal(tied!.chip.rarity, 'epic');
  });
});

describe('Z205 defeat debrief highlight summary', () => {
  test('selects contextual battle highlight across endless, boss slayer, MVP carry and rally states', () => {
    assert.include(getDefeatHighlight({ runKills: 50, runBossKills: 1, endlessWave: 25, mvp: null }), '无尽第 25 波');
    assert.include(getDefeatHighlight({ runKills: 50, runBossKills: 3, endlessWave: 0, mvp: null }), '连斩 3 头首领');
    assert.include(getDefeatHighlight({ runKills: 50, runBossKills: 0, endlessWave: 0, mvp: { name: '老司', share: 72 } }), '老司 独揽 72%');
    assert.include(getDefeatHighlight({ runKills: 150, runBossKills: 0, endlessWave: 0, mvp: null }), '斩杀 150 只丧尸');
    assert.include(getDefeatHighlight({ runKills: 10, runBossKills: 0, endlessWave: 0, mvp: null }), '再战必胜');
  });
});

describe('Z206 last-stand rooftop hero banter', () => {
  test('gives every hero a distinct lastStand line separate from regular, boss, and combo lines', () => {
    for (const heroId of ['laosi', 'yanxiong', 'laopeng', 'wangmengxin', 'xiaoshuo'] as const) {
      const regular = HERO_BANTER[heroId];
      const boss = pickHeroBanter(heroId, () => 0, 'boss');
      const combo = pickHeroBanter(heroId, () => 0, 'combo');
      const lastStand = pickHeroBanter(heroId, () => 0, 'lastStand');
      assert.isAbove(lastStand.length, 4);
      assert.equal(new Set([...regular, boss, combo, lastStand]).size, regular.length + 3);
    }
  });
});

describe('Z207 tutorial progress and gem reward hint', () => {
  test('surfaces step index, total steps and gem reward across steps 1..3 and completion', () => {
    const s1 = getTutorialProgress({ tutorialDone: false, units: { rifleman: { level: 1, unlocked: true }, shotgunner: { level: 0, unlocked: false } } });
    assert.equal(s1.step, 1);
    assert.equal(s1.completedSteps, 0);
    assert.equal(s1.rewardGems, TUTORIAL_REWARD_GEMS);
    assert.include(s1.label, '1/3');
    assert.include(s1.label, `${TUTORIAL_REWARD_GEMS}💎`);

    const s3 = getTutorialProgress({ tutorialDone: false, units: { rifleman: { level: 2, unlocked: true }, shotgunner: { level: 1, unlocked: true } } });
    assert.equal(s3.step, 3);
    assert.equal(s3.completedSteps, 2);
    assert.include(s3.label, '3/3');

    const done = getTutorialProgress({ tutorialDone: true, units: { rifleman: { level: 2, unlocked: true }, shotgunner: { level: 1, unlocked: true } } });
    assert.isNull(done.step);
    assert.equal(done.completedSteps, 3);
    assert.equal(done.rewardGems, 0);
  });
});

describe('Z208 endless hall live record-breaker detector', () => {
  test('detects when active endless run surpasses top hall wave or ties wave with higher kills', () => {
    const hall: EndlessHallEntry[] = [
      { wave: 18, date: '2026-12-28', mvpHeroId: 'laosi', mutatorName: '狂暴尸潮', kills: 420 },
    ];
    assert.isFalse(isNewEndlessHallRecord([], 10, 100));
    assert.isFalse(isNewEndlessHallRecord(hall, 17, 999));
    assert.isFalse(isNewEndlessHallRecord(hall, 18, 420));
    assert.isTrue(isNewEndlessHallRecord(hall, 18, 421));
    assert.isTrue(isNewEndlessHallRecord(hall, 19, 10));
  });
});

describe('Z209 field event descriptions', () => {
  test('returns distinct non-empty Chinese tactical descriptions for all field events', () => {
    const descs = FIELD_EVENTS.map(ev => getFieldEventDescription(ev.id));
    assert.equal(descs.length, FIELD_EVENTS.length);
    assert.equal(new Set(descs).size, FIELD_EVENTS.length);
    assert.include(getFieldEventDescription('ammo-overclock'), '射速 +35%');
  });
});

describe('Z210 milestone: best-value unit upgrade recommender and Z201-Z210 integrated check', () => {
  test('picks highest DPS-per-gold unlocked hero upgrade and integrates Z201-Z209 helpers cleanly', () => {
    const units = {
      rifleman: unitAtLevel('rifleman', 30),
      shotgunner: unitAtLevel('shotgunner', 1),
      frostmage: unitAtLevel('frostmage', 0),
      rocket: unitAtLevel('rocket', 0),
      sniper: unitAtLevel('sniper', 0),
    };
    const best = getBestValueUnitUpgrade(units);
    assert.isNotNull(best);
    assert.equal(best!.unitId, 'shotgunner');
    assert.isAbove(best!.dpsGain, 0);
    assert.isAbove(best!.dpsPerGold, 0);

    // Cross-check Z201-Z209 helpers
    assert.isNotNull(getBossPhaseCounterCue(0, 'charging', 0));
    assert.include(getSpecRoleTag('pierce'), '穿透');
    assert.equal(getEndlessThreatTier(25).tier, 4);
    assert.equal(getTopStackedChip(['magazine', 'magazine'])?.count, 2);
    assert.include(getDefeatHighlight({ runKills: 120, runBossKills: 0, endlessWave: 0, mvp: null }), '120');
    assert.isAbove(pickHeroBanter('laosi', () => 0, 'lastStand').length, 4);
    assert.equal(getTutorialProgress({ tutorialDone: true, units }).completedSteps, 3);
    assert.isTrue(isNewEndlessHallRecord([{ wave: 5, date: '2026-12-28', mvpHeroId: 'laosi', mutatorName: '测试', kills: 50 }], 6, 10));
    assert.include(getFieldEventDescription('allied-airstrike'), '轰炸');
  });
});

describe('Z211 facility next-level upgrade delta preview', () => {
  test('surfaces exact stat gains including tesla target breakpoint and drone Lv.6 repair jump', () => {
    assert.isNull(getFacilityUpgradeDelta('teslaGrid', MAX_FACILITY_LEVEL));
    assert.include(getFacilityUpgradeDelta('teslaGrid', 0) ?? '', '解锁');
    assert.include(getFacilityUpgradeDelta('teslaGrid', 2) ?? '', '目标 +1');
    assert.include(getFacilityUpgradeDelta('sentryTurret', 1) ?? '', '射速 +0.35/s');
    assert.include(getFacilityUpgradeDelta('repairDrone', 5) ?? '', '1→2 HP');
  });
});

describe('Z212 daily mutator focus tag', () => {
  test('provides a distinct Chinese focus tag for every daily endless mutator', () => {
    const tags = DAILY_MUTATORS.map(m => getMutatorFocusTag(m));
    assert.equal(tags.length, DAILY_MUTATORS.length);
    assert.equal(new Set(tags).size, DAILY_MUTATORS.length);
    assert.equal(getMutatorFocusTag({ id: 'gold-rush' }), '💰 刷金红利日');
  });
});

describe('Z213 challenge medals remaining gems and crit potential summary', () => {
  test('aggregates claimed count, crit progress and remaining gems accurately', () => {
    const empty = getChallengeMedalsSummary([]);
    assert.equal(empty.claimedCount, 0);
    assert.equal(empty.totalCount, CHALLENGE_MEDALS.length);
    assert.equal(empty.currentCritPct, 0);
    assert.equal(empty.maxCritPct, 16);
    assert.equal(empty.remainingGems, 55);
    assert.isFalse(empty.allClaimed);

    const done = getChallengeMedalsSummary(CHALLENGE_MEDALS.map(m => m.id));
    assert.equal(done.claimedCount, 4);
    assert.equal(done.currentCritPct, 16);
    assert.equal(done.remainingGems, 0);
    assert.isTrue(done.allClaimed);
  });
});

describe('Z214 previewEnhanceWeaponMax single-weapon forecast', () => {
  test('matches real enhanceWeaponMax upgrade count, target level and gold spent', () => {
    const w = { ...rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' }), id: 'emax1', heroId: 'laosi' as const, rarity: 'rare' as const, enhanceLevel: 0 };
    const startGold = 2_000;
    const preview = previewEnhanceWeaponMax(w, startGold);
    assert.isAbove(preview.upgrades, 0);
    assert.equal(preview.targetLevel, preview.upgrades);
    assert.isAtMost(preview.goldCost, startGold);

    setState({ equippedWeapons: { laosi: w }, gold: startGold });
    const actual = getState().enhanceWeaponMax(w.id);
    assert.equal(actual, preview.upgrades);
    assert.equal(getState().equippedWeapons.laosi?.enhanceLevel, preview.targetLevel);
    assert.equal(startGold - getState().gold, preview.goldCost);
  });
});

describe('Z215 daily streak status label formatter', () => {
  test('formats streak days, gold bonus and next-tier countdown cleanly across all tiers', () => {
    assert.include(getStreakStatusLabel(0), '尚未开启');
    assert.equal(getStreakStatusLabel(2), '2 天 (+2%金 · 差1天升+5%)');
    assert.equal(getStreakStatusLabel(5), '5 天 (+5%金 · 差2天升+10%)');
    assert.equal(getStreakStatusLabel(9), '9 天 (+10%金 · 满档)');
  });
});

describe('Z216 prestige unlock & readiness countdown status', () => {
  test('reports exact stages remaining to unlock and stages remaining in current run', () => {
    const locked = getPrestigeUnlockStatus({ highestStageIndex: 4, stageIndex: 4, bestEndlessWave: 0 });
    assert.isFalse(locked.unlocked);
    assert.equal(locked.stagesToUnlock, 3);
    assert.include(locked.label, '还差 3 关解锁');

    const needRun = getPrestigeUnlockStatus({ highestStageIndex: 8, stageIndex: 2, bestEndlessWave: 0 });
    assert.isTrue(needRun.unlocked);
    assert.isFalse(needRun.ready);
    assert.equal(needRun.stagesToReady, 3);
    assert.include(needRun.label, '再推 3 关');

    const ready = getPrestigeUnlockStatus({ highestStageIndex: 8, stageIndex: 6, bestEndlessWave: 0, prestigeCount: 2 });
    assert.isTrue(ready.ready);
    assert.include(ready.label, '2 次');
  });
});

describe('Z217 battle pass max-level XP gap calculator', () => {
  test('computes remaining XP and equivalent clears/trials accurately', () => {
    const start = getPassMaxLevelGap(0);
    assert.equal(start.xpToMax, MAX_PASS_XP);
    assert.isFalse(start.isMax);
    assert.isAbove(start.clearsEquivalent, 0);
    assert.isAbove(start.trialsEquivalent, 0);

    const mid = getPassMaxLevelGap(MAX_PASS_XP - 60);
    assert.equal(mid.xpToMax, 60);
    assert.equal(mid.trialsEquivalent, 2);
    assert.equal(mid.clearsEquivalent, 2);

    const max = getPassMaxLevelGap(MAX_PASS_XP + 500);
    assert.deepEqual(max, { xpToMax: 0, clearsEquivalent: 0, trialsEquivalent: 0, isMax: true });
  });
});

describe('Z218 ultimate charge steps estimator', () => {
  test('computes normal kills, elite kills and skill casts needed to reach 100 energy', () => {
    assert.deepEqual(estimateUltimateChargeSteps(100), { normalKills: 0, eliteKills: 0, skillCasts: 0 });
    assert.deepEqual(estimateUltimateChargeSteps(80), { normalKills: 10, eliteKills: 3, skillCasts: 2 });
    assert.deepEqual(estimateUltimateChargeSteps(0), { normalKills: 50, eliteKills: 13, skillCasts: 10 });
  });
});

describe('Z219 next cosmetic unlock hint', () => {
  test('points to the next locked theme or wall skin and returns null once all cosmetics are unlocked', () => {
    const first = getNextCosmeticUnlockHint(newGame());
    assert.isNotNull(first);
    assert.equal(first!.kind, 'theme');
    assert.equal(first!.name, '血月末日');

    const allDone = getNextCosmeticUnlockHint({
      ...newGame(),
      highestStageIndex: 15,
      totalKills: 500,
      bestTrialDamage: 60_000,
      wallLevel: 10,
      bossKills: 10,
      prestigeCount: 2,
      bestEndlessWave: 10,
    });
    assert.isNull(allDone);
  });
});

describe('Z220 milestone: weapon reforge advice and Z211-Z220 integrated check', () => {
  test('classifies weapon reforge advice by roll quality and integrates Z211-Z219 helpers cleanly', () => {
    const base = rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'rare' });
    const lowW = { ...base, rarity: 'rare' as const, affixes: [{ type: 'atkPct' as const, value: 1 }, { type: 'fireRatePct' as const, value: 1 }] };
    assert.include(getWeaponReforgeAdvice(lowW), '洗至更强');

    const godW = { ...base, rarity: 'common' as const, affixes: [{ type: 'atkPct' as const, value: 22 }] };
    assert.include(getWeaponReforgeAdvice(godW), '锁定保留');

    // Cross-check Z211-Z219 helpers
    assert.include(getFacilityUpgradeDelta('repairDrone', 5) ?? '', '1→2 HP');
    assert.equal(getMutatorFocusTag({ id: 'gold-rush' }), '💰 刷金红利日');
    assert.equal(getChallengeMedalsSummary([]).remainingGems, 55);
    assert.equal(previewEnhanceWeaponMax({ ...lowW, enhanceLevel: MAX_WEAPON_ENHANCE }, 999_999).upgrades, 0);
    assert.include(getStreakStatusLabel(7), '满档');
    assert.isFalse(getPrestigeUnlockStatus({ highestStageIndex: 2, stageIndex: 2, bestEndlessWave: 0 }).unlocked);
    assert.equal(getPassMaxLevelGap(MAX_PASS_XP).isMax, true);
    assert.equal(estimateUltimateChargeSteps(90).skillCasts, 1);
    assert.isNotNull(getNextCosmeticUnlockHint(newGame()));
  });
});

describe('Z221 synergy button tooltip formatter', () => {
  test('surfaces next synergy shortfall and full-activation crown cleanly', () => {
    const startTip = formatSynergyTooltip(newGame().units);
    assert.include(startTip, '0/4');
    assert.include(startTip, '火力压制');

    const fullUnits = Object.fromEntries(UNIT_DEFS.map(d => [d.id, unitAtLevel(d.id, 25)]));
    assert.include(formatSynergyTooltip(fullUnits), '全激活 (4/4)');
  });
});

describe('Z222 resonance strip next-activation hint', () => {
  test('surfaces one-piece-away missing requirement and full-activation crown', () => {
    const emptyHint = formatResonanceStripHint({}, {});
    assert.include(emptyHint, '0/5');
    assert.include(emptyHint, '差史诗+专属武器与对应传奇遗物');

    const oneAway = formatResonanceStripHint({}, { abacus: 1 });
    assert.include(oneAway, '差史诗+专属武器');
    assert.notInclude(oneAway, '与对应传奇遗物');
  });
});

describe('Z223 endless milestones remaining reward pool summary', () => {
  test('aggregates claimed count, remaining gems and remaining shards accurately', () => {
    const fresh = getEndlessMilestonesSummary([]);
    assert.equal(fresh.claimedCount, 0);
    assert.equal(fresh.totalCount, ENDLESS_MILESTONES.length);
    assert.equal(fresh.remainingGems, 156);
    assert.equal(fresh.remainingShards, 16);
    assert.isFalse(fresh.allClaimed);

    const done = getEndlessMilestonesSummary(ENDLESS_MILESTONES.map(m => m.wave));
    assert.equal(done.remainingGems, 0);
    assert.equal(done.remainingShards, 0);
    assert.isTrue(done.allClaimed);
  });
});

describe('Z224 daily bounty chest countdown', () => {
  test('tracks remaining bounties, ready state and claimed state accurately', () => {
    const today = localDateKey();
    const fresh = getBountyChestCountdown(freshBounties(today));
    assert.equal(fresh.remainingBounties, BOUNTIES.length);
    assert.isFalse(fresh.ready);
    assert.include(fresh.label, `再领 ${BOUNTIES.length} 项`);

    const ready = getBountyChestCountdown({
      ...freshBounties(today),
      claimedBounties: BOUNTIES.map(b => b.id),
    });
    assert.equal(ready.remainingBounties, 0);
    assert.isTrue(ready.ready);
    assert.include(ready.label, '立即开箱');

    const claimed = getBountyChestCountdown({
      ...freshBounties(today),
      claimedBounties: BOUNTIES.map(b => b.id),
      claimedBountyChest: true,
    });
    assert.isTrue(claimed.claimed);
    assert.include(claimed.label, '已开启');
  });
});

describe('Z225 black market offer value tags', () => {
  test('provides distinct Chinese value badges for every daily market offer', () => {
    const offers = getDailyMarketOffers('2026-12-28', 0);
    const tags = offers.map(o => getMarketOfferTag(o.id));
    assert.equal(tags.length, offers.length);
    assert.equal(new Set(tags).size, offers.length);
    assert.equal(getMarketOfferTag('exchange'), '必买换钻');
  });
});

describe('Z226 battlefield weather tactical tips', () => {
  test('provides distinct Chinese tactical tips for all 4 weather conditions', () => {
    const tips = WEATHER_DEFS.map(w => getWeatherTacticalTip(w.id));
    assert.equal(tips.length, WEATHER_DEFS.length);
    assert.equal(new Set(tips).size, WEATHER_DEFS.length);
    assert.include(getWeatherTacticalTip('thunderstorm'), '冷却 -10%');
  });
});

describe('Z227 collection mastery reward pool summary', () => {
  test('aggregates current/max attack bonus and remaining gems/shards across mastery tiers', () => {
    const empty = getMasteryRewardPoolSummary([]);
    assert.equal(empty.claimedCount, 0);
    assert.equal(empty.totalTiers, 5);
    assert.equal(empty.currentAttackPercent, 0);
    assert.equal(empty.maxAttackPercent, 25);
    assert.equal(empty.remainingGems, 65);
    assert.equal(empty.remainingShards, 1);

    const full = getMasteryRewardPoolSummary([20, 40, 60, 80, 100]);
    assert.equal(full.currentAttackPercent, 25);
    assert.equal(full.remainingGems, 0);
    assert.equal(full.remainingShards, 0);
  });
});

describe('Z228 weapon codex reward pool summary', () => {
  test('aggregates current/max crit percent and remaining gems/shards across codex tiers', () => {
    const empty = getWeaponCodexRewardPool([]);
    assert.equal(empty.claimedTiers, 0);
    assert.equal(empty.totalTiers, 4);
    assert.equal(empty.currentCritPct, 0);
    assert.equal(empty.maxCritPct, 8);
    assert.equal(empty.remainingGems, 75);
    assert.equal(empty.remainingShards, 2);

    const done = getWeaponCodexRewardPool(WEAPON_CODEX_TIERS.map(t => t.count));
    assert.equal(done.currentCritPct, 8);
    assert.equal(done.remainingGems, 0);
    assert.equal(done.remainingShards, 0);
  });
});

describe('Z229 codex overview next-action hint', () => {
  test('picks the pillar with fewest missing entries and celebrates 100% completion', () => {
    const partial = getCodexNextActionHint({
      totalCollected: 20, totalEntries: 31, percent: 65,
      weapons: { done: 10, total: 20 }, bosses: { done: 3, total: 4 }, mobs: { done: 7, total: 7 },
    });
    assert.include(partial, '首领图鉴');
    assert.include(partial, '还差 1 项');

    const full = getCodexNextActionHint({
      totalCollected: 31, totalEntries: 31, percent: 100,
      weapons: { done: 20, total: 20 }, bosses: { done: 4, total: 4 }, mobs: { done: 7, total: 7 },
    });
    assert.include(full, '100% 全收录');
  });
});

describe('Z230 milestone: v8.0 build snapshot sync and Z221-Z230 integrated check', () => {
  test('verifies v8.0 build snapshot branding and Z221-Z229 telemetry coherence', () => {
    const snapshot = formatBuildSnapshot(getState(), 123_456);
    assert.include(snapshot, 'v8.0');
    assert.include(snapshot, '123,456');

    assert.include(formatSynergyTooltip(newGame().units), '火力压制');
    assert.include(formatResonanceStripHint({}, {}), '0/5');
    assert.equal(getEndlessMilestonesSummary([]).remainingGems, 156);
    assert.equal(getBountyChestCountdown(freshBounties(localDateKey())).remainingBounties, BOUNTIES.length);
    assert.equal(getMarketOfferTag('shard'), '6折特惠');
    assert.include(getWeatherTacticalTip('acid-rain'), '+8%');
    assert.equal(getMasteryRewardPoolSummary([]).maxAttackPercent, 25);
    assert.equal(getWeaponCodexRewardPool([]).maxCritPct, 8);
    assert.include(getCodexNextActionHint(getCodexOverview(newGame())), '最易补齐');
  });
});

describe('Z231 empty gem slots counter', () => {
  test('counts unfilled hero gem sockets accurately from 5 down to 0', () => {
    assert.equal(getEmptyGemSlotsCount({}), 5);
    assert.equal(getEmptyGemSlotsCount({ laosi: { type: 'ruby', tier: 1 }, yanxiong: { type: 'sapphire', tier: 2 } }), 3);
    assert.equal(getEmptyGemSlotsCount({
      laosi: { type: 'ruby', tier: 1 },
      yanxiong: { type: 'sapphire', tier: 1 },
      laopeng: { type: 'emerald', tier: 1 },
      wangmengxin: { type: 'amethyst', tier: 1 },
      xiaoshuo: { type: 'topaz', tier: 1 },
    }), 0);
  });
});

describe('Z232 skill runes total awakening overview', () => {
  test('counts unlocked Lv.3/Lv.6 runes across all active skills and hero buffs', () => {
    const start = getSkillRunesOverview(
      { missile: 1, lightning: 1, barrage: 1 },
      { yanxiong: 1, laosi: 1, laopeng: 1 },
    );
    assert.deepEqual(start, { unlockedCount: 0, totalRunes: 12, percent: 0 });

    const mid = getSkillRunesOverview(
      { missile: 3, lightning: 6, barrage: 1 },
      { yanxiong: 3, laosi: 6, laopeng: 1 },
    );
    assert.deepEqual(mid, { unlockedCount: 6, totalRunes: 12, percent: 50 });

    const max = getSkillRunesOverview(
      { missile: 6, lightning: 6, barrage: 6 },
      { yanxiong: 6, laosi: 6, laopeng: 6 },
    );
    assert.deepEqual(max, { unlockedCount: 12, totalRunes: 12, percent: 100 });
  });
});

describe('Z233 story comic next-unlock countdown', () => {
  test('computes stages remaining until next locked chapter and returns null when all 5 unlocked', () => {
    const ch2 = getNextStoryUnlockCountdown({ highestStageIndex: 1, endlessUnlocked: false });
    assert.isNotNull(ch2);
    assert.equal(ch2!.comic.id, 'ch2');
    assert.equal(ch2!.stagesRemaining, 3);
    assert.include(ch2!.label, '废弃港口');

    const ending = getNextStoryUnlockCountdown({ highestStageIndex: 14, endlessUnlocked: false });
    assert.isNotNull(ending);
    assert.equal(ending!.comic.id, 'ending');
    assert.equal(ending!.stagesRemaining, 2);

    assert.isNull(getNextStoryUnlockCountdown({ highestStageIndex: 15, endlessUnlocked: true }));
  });
});

describe('Z234 loadout slot detail formatter', () => {
  test('formats empty and saved loadout slots with spec/weapon counts and actionable tooltips', () => {
    const empty = formatLoadoutSlotDetail(null);
    assert.equal(empty.shortLabel, '未保存');
    assert.include(empty.tooltip, '点击「存」');

    const saved = formatLoadoutSlotDetail({
      name: '方案一 · 推图',
      heroSpecs: { rifleman: 'pierce', shotgunner: 'quake' },
      weaponIds: { laosi: 'w1', yanxiong: 'w2', laopeng: 'w3' },
      savedAt: 1000,
    });
    assert.equal(saved.shortLabel, '2专精 · 3武器');
    assert.include(saved.tooltip, '方案一 · 推图');
  });
});

describe('Z235 supply wheel rare jackpot odds', () => {
  test('computes combined high-value prize probability accurately', () => {
    assert.equal(getWheelRareOddsPct(), 32);
  });
});

describe('Z236 chronicle latest highlight summary', () => {
  test('returns null when empty and formats newest entry icon + title otherwise', () => {
    assert.isNull(getLatestChronicleHighlight([]));
    const latest = getLatestChronicleHighlight([
      { id: 'c1', kind: 'endless', title: '无尽深渊推进至第 20 波', detail: '纪录', date: '今日' },
      { id: 'c2', kind: 'chapter', title: '光复老城防区', detail: '首通', date: '生涯' },
    ]);
    assert.isNotNull(latest);
    assert.include(latest!, '无尽深渊推进至第 20 波');
  });
});

describe('Z237 perfect defense streak badge formatter', () => {
  test('formats zero, active, and capped (+50% gold) streaks with gem drop countdown', () => {
    assert.include(formatPerfectStreakBadge(0), '满血通关');
    assert.equal(formatPerfectStreakBadge(2), '2 场 (+20%金 · 差1场掉宝石)');
    assert.equal(formatPerfectStreakBadge(6), '6 场 (满档+50%金 · 差3场掉宝石)');
  });
});

describe('Z238 boss bounty summary formatter', () => {
  test('formats claimed, ready, locked and hunt states with clear reward details', () => {
    const today = '2026-12-28';
    const target = getDailyBossBounty(today);
    assert.include(formatBossBountySummary({ status: 'claimed', target, kills: 1, stagesUntilUnlock: 0 }), '已完成领奖');
    assert.include(formatBossBountySummary({ status: 'ready', target, kills: 1, stagesUntilUnlock: 0 }), '立即领取');
    assert.include(formatBossBountySummary({ status: 'locked', target, kills: 0, stagesUntilUnlock: 3 }), '还差 3 关');
    assert.include(formatBossBountySummary({ status: 'hunt', target, kills: 0, stagesUntilUnlock: 0 }), target.stageLabel);
  });
});

describe('Z239 600-test milestone: offline vault cap countdown label', () => {
  test('formats remaining hours/minutes to 8h cap and celebrates 100% full vault', () => {
    assert.include(formatOfflineCapLabel(MAX_OFFLINE_SECONDS), '已蓄满 100%');
    assert.include(formatOfflineCapLabel(MAX_OFFLINE_SECONDS - 1800), '30分钟');
    assert.include(formatOfflineCapLabel(MAX_OFFLINE_SECONDS - 5400), '1小时30分');
  });
});

describe('Z240 milestone: Z231-Z239 full-stack telemetry & save round-trip integration', () => {
  test('verifies Z231-Z239 helpers stay coherent end-to-end across live store state', () => {
    setState({
      highestStageIndex: 10,
      perfectClearStreak: 6,
      skillLevels: { missile: 3, lightning: 3, barrage: 1 },
      heroBuffLevels: { yanxiong: 3, laosi: 1, laopeng: 1 },
    });
    const st = getState();
    assert.equal(getEmptyGemSlotsCount(st.equippedGems), 5);
    assert.equal(getSkillRunesOverview(st.skillLevels, st.heroBuffLevels).unlockedCount, 3);
    assert.equal(getNextStoryUnlockCountdown(st)?.comic.id, 'ch4');
    assert.equal(formatLoadoutSlotDetail(null).shortLabel, '未保存');
    assert.equal(getWheelRareOddsPct(), 32);
    assert.isNotNull(getLatestChronicleHighlight(deriveCareerChronicle(st)));
    assert.include(formatPerfectStreakBadge(st.perfectClearStreak), '满档+50%金');
    assert.isAbove(formatBossBountySummary(getDailyBossBountyStatus(st, '2026-12-28')).length, 6);
    assert.include(formatOfflineCapLabel(MAX_OFFLINE_SECONDS), '100%');

    const imported = importGame(exportGame(st));
    assert.isNotNull(imported);
    assert.equal(imported!.perfectClearStreak, 6);
  });
});

describe('Z241 structured keyboard shortcuts reference', () => {
  test('lists all 16 unique hotkeys across combat, tactics and system categories including P pause', () => {
    const keys = KEYBOARD_SHORTCUTS.map(h => h.key);
    assert.equal(keys.length, 16);
    assert.equal(new Set(keys).size, 16);
    assert.include(keys, 'P');
    assert.include(keys, 'A');
    assert.include(keys, 'X');
    const groupedTotal =
      getHotkeysByCategory('combat').length +
      getHotkeysByCategory('tactics').length +
      getHotkeysByCategory('system').length;
    assert.equal(groupedTotal, KEYBOARD_SHORTCUTS.length);
  });
});

describe('Z242 battle poster v8.0 branding & 10-row layout integrity', () => {
  test('uses v8.0 header constant and preserves exact 10 paired poster rows', () => {
    assert.include(POSTER_BRAND_HEADER, 'v8.0');
    assert.lengthOf(buildPosterRows(newGame()), 10);
  });
});

describe('Z243 attack factor bottleneck diagnosis', () => {
  test('identifies untapped x1.00 core attack multiplier and celebrates full 6/6 activation', () => {
    const baseSources = computeBuildBreakdown(newGame()).attackSources;
    const diag = getAttackFactorDiagnosis(baseSources);
    assert.equal(diag.activeCount, 0);
    assert.equal(diag.bottleneck, '小队羁绊');
    assert.include(diag.hint, '小队羁绊');

    const full = getAttackFactorDiagnosis({
      ...baseSources,
      synergies: 1.18,
      relics: 1.2,
      achievements: 1.1,
      chips: 1.15,
      mastery: 1.05,
      prestige: 1.08,
    });
    assert.equal(full.activeCount, 6);
    assert.isNull(full.bottleneck);
    assert.include(full.hint, '全面点亮');
  });
});

describe('Z244 battle report v8.0 header & highlight badge', () => {
  test('includes v8.0 edition tag and career highlight badge in shareable text report', () => {
    const report = formatBattleReport({ ...newGame(), bestEndlessWave: 36, highestStageIndex: 15 });
    assert.include(report, 'v8.0');
    assert.include(report, '无尽第36波主宰');
  });
});

describe('Z245 last-stand threshold HP info', () => {
  test('computes exact threshold HP, buffer above threshold and active tooltip cleanly', () => {
    const safe = getLastStandThresholdInfo(16, 20, false);
    assert.equal(safe.thresholdHp, 6);
    assert.isFalse(safe.active);
    assert.equal(safe.hpAboveThreshold, 10);
    assert.include(safe.tooltip, '缓冲 10 点');

    const active = getLastStandThresholdInfo(5, 20, false);
    assert.isTrue(active.active);
    assert.equal(active.hpAboveThreshold, 0);
    assert.include(active.tooltip, '破釜沉舟生效中');

    const trial = getLastStandThresholdInfo(2, 20, true);
    assert.isFalse(trial.active);
    assert.include(trial.tooltip, '试炼模式');
  });
});

describe('Z246 weapon power grade badge', () => {
  test('maps weapon power scores cleanly from C up to EX grade', () => {
    const base = rollWeapon({ stageIndex: 0, endlessWave: 0, minRarity: 'common' });
    const lowC = { ...base, rarity: 'common' as const, enhanceLevel: 0, affixes: [{ type: 'atkPct' as const, value: 5 }] };
    assert.equal(getWeaponPowerGrade(lowC).grade, 'C');

    const highEx = {
      ...base,
      rarity: 'legendary' as const,
      enhanceLevel: MAX_WEAPON_ENHANCE,
      affixes: [
        { type: 'atkPct' as const, value: 60 },
        { type: 'fireRatePct' as const, value: 40 },
        { type: 'critDmgPct' as const, value: 80 },
      ],
    };
    assert.equal(getWeaponPowerGrade(highEx).grade, 'EX');
  });
});

describe('Z247 closest achievement sprint goal', () => {
  test('picks highest-progress unfinished achievement and returns null when all claimed or ready', () => {
    const items = [
      { def: ACHIEVEMENT_DEFS[0], progress: ACHIEVEMENT_DEFS[0].target, claimed: true, ready: false },
      { def: ACHIEVEMENT_DEFS[1], progress: Math.floor(ACHIEVEMENT_DEFS[1].target * 0.2), claimed: false, ready: false },
      { def: ACHIEVEMENT_DEFS[2], progress: Math.floor(ACHIEVEMENT_DEFS[2].target * 0.8), claimed: false, ready: false },
    ];
    const closest = getClosestAchievementGoal(items);
    assert.isNotNull(closest);
    assert.equal(closest!.def.id, ACHIEVEMENT_DEFS[2].id);
    assert.isAbove(closest!.percent, 70);

    assert.isNull(getClosestAchievementGoal([
      { def: ACHIEVEMENT_DEFS[0], progress: ACHIEVEMENT_DEFS[0].target, claimed: true, ready: false },
      { def: ACHIEVEMENT_DEFS[1], progress: ACHIEVEMENT_DEFS[1].target, claimed: false, ready: true },
    ]));
  });
});

describe('Z248 relic armory shards-to-max calculator', () => {
  test('computes exact remaining shards to max all 6 legendary relics', () => {
    assert.equal(getRelicShardsToMax({ abacus: 0, bowl: 0, tome: 0, bond: 0, horn: 0, star: 0 }), 30);
    assert.equal(getRelicShardsToMax({ abacus: 5, bowl: 4, tome: 5, bond: 3, horn: 5, star: 5 }), 3);
    assert.equal(getRelicShardsToMax({ abacus: 5, bowl: 5, tome: 5, bond: 5, horn: 5, star: 5 }), 0);
  });
});

describe('Z249 boss momentum tooltip formatter', () => {
  test('formats zero, stacking, and maxed momentum states clearly', () => {
    assert.include(formatBossMomentumTooltip(0), '上限 +20%');
    assert.include(formatBossMomentumTooltip(2), '再斩 3 只满层');
    assert.include(formatBossMomentumTooltip(6), '已满层（5/5）');
  });
});

describe('Z250 quarter-millennium milestone: Z241-Z249 full-stack integration', () => {
  test('verifies v8.0 branding, diagnostics, badges, hotkeys and save round-trip coherence', () => {
    assert.equal(KEYBOARD_SHORTCUTS.length, 16);
    assert.include(POSTER_BRAND_HEADER, 'v8.0');

    setState({
      highestStageIndex: 15,
      endlessUnlocked: true,
      bestEndlessWave: 28,
      totalKills: 600,
      bossKills: 15,
      runKills: 20,
      runBossKills: 4,
      breachHp: 5,
      relicLevels: { abacus: 5, bowl: 5, tome: 5, bond: 5, horn: 5, star: 4 },
    });
    const st = getState();
    assert.include(formatBattleReport(st), 'v8.0');
    assert.isNotNull(getAttackFactorDiagnosis(computeBuildBreakdown(st).attackSources).hint);
    assert.isTrue(getLastStandThresholdInfo(st.breachHp, st.breachMaxHp, false).active);
    assert.equal(getRelicShardsToMax(st.relicLevels), 1);
    assert.include(formatBossMomentumTooltip(st.runBossKills), '再斩 1 只满层');

    const w = rollWeapon({ stageIndex: 15, endlessWave: 28, minRarity: 'legendary' });
    assert.oneOf(getWeaponPowerGrade(w).grade, ['EX', 'S', 'A', 'B', 'C']);

    const achItems = ACHIEVEMENT_DEFS.map(def => {
      const progress = achievementProgress(st, def);
      const claimed = st.claimedAchievements.includes(def.id);
      return { def, progress, claimed, ready: !claimed && progress >= def.target };
    });
    assert.isNotNull(getClosestAchievementGoal(achItems));

    const imported = importGame(exportGame(st));
    assert.isNotNull(imported);
    assert.equal(imported!.bestEndlessWave, 28);
  });
});
