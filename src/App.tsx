import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactElement, type ReactNode } from 'react';
import Phaser from 'phaser';
import { createTowerGame } from '@/game/PhaserTowerGame';
import { getComboVisualTier, getProjectileVisualTier, getWallVisualTier } from '@/game/combatVisuals';
import { useHoldRepeat } from '@/hooks/useHoldRepeat';
import { computePendingPrestigeMedals, getNextPrestigeMedalHint, getPrestigeBonuses, getPrestigeUnlockStatus, previewPrestigeGain } from '@/data/prestige';
import { getSpecRoleTag, SPECIALIZATIONS, SPEC_UNLOCK_LEVEL } from '@/data/specializations';
import { formatLoadoutSlotDetail, getArchetypeMatchCount, getLoadoutSlotsSummary, LOADOUT_NAMES, SMART_BUILD_PRESETS, type LoadoutSlot } from '@/data/loadouts';
import { getNextSkillRune, getSkillRunesOverview, SKILL_RUNES } from '@/data/skillRunes';
import { recommendTargetPriority, TARGET_PRIORITIES } from '@/data/targeting';
import { describeNextAutoUpgradeGoal } from '@/data/autoUpgrade';
import { getFormationDef, recommendFormation } from '@/data/formations';
import { getBreachHealthStatus, getLastStandThresholdInfo, isLastStandActive } from '@/data/lastStand';
import { bossMomentumBonusPct, getBossMomentumProgress } from '@/data/bossMomentum';
import { getHotkeysByCategory, HOTKEY_CATEGORY_LABELS, type HotkeyCategory } from '@/data/hotkeys';
import { getNextStageWeather, getStageWeather, getWeatherTacticalTip } from '@/data/weather';
import {
  ACTIVE_SKILLS,
  buffDuration,
  combatStats,
  computeBulkUnitUpgrade,
  formatNum,
  HERO_BUFF_SKILLS,
  heroBuffCooldown,
  type HeroId,
  MAX_WALL_LEVEL,
  MAX_SKILL_LEVEL,
  MAX_TALENT_LEVEL,
  SHOP_COSTS,
  skillCooldown,
  skillMultiplier,
  skillUpgradeCost,
  STAGE_NAMES,
  TALENT_DEFS,
  GAME_SPEED_LABELS,
  countReadySkills,
  getActiveBuffsSummary,
  getBestValueUnitUpgrade,
  getGoldBoostRemaining,
  getNextComboTier,
  getQuestProgress,
  getSkillSummary,
  getTalentSummary,
  getWallRepairNeed,
  getWallUpgradeSummary,
  nextGameSpeed,
  previewUnlockAllUnits,
  previewUpgradeAllSkills,
  previewUpgradeAllTalents,
  previewUpgradeAllUnits,
  talentUpgradeCost,
  UNIT_DEFS,
  UNIT_TRAITS,
  unitAttack,
  unitUpgradeCost,
  wallHeightMeters,
  wallUpgradeCost,
} from '@/data/towerData';
import {
  ACHIEVEMENT_DEFS, DAILY_SUPPLY_DAYS, achievementMultiplier, achievementProgress, canClaimSupply, formatRewardBadge, getClosestAchievementGoal, getSevenDaySupplySummary, localDateKey,
  remainingAchievementGems, sortAchievementsByPriority,
} from '@/data/eventsAndAchievements';
import { canClaimBestiary, canClaimBossCodex, cheapestFacilityUpgrade, cheapestRelicUpgrade, cheapestSkillUpgrade, cheapestTalentUpgrade, cheapestUnitUpgrade, chestGold, comboBonus, flareGold, getActivityPlan, useTowerStore, WALL_AEGIS_MS, type TowerGameState } from '@/store/towerStore';
import { BESTIARY, BESTIARY_REWARD, getBestiarySummary } from '@/data/bestiary';
import { BOSS_DEFS, CODEX_REWARD, getBossCodexSummary, getRelicShardsToMax, getRelicSummary, MAX_RELIC_LEVEL, previewUpgradeAllRelics, RELIC_COST, RELIC_DEFS, type BossId } from '@/data/relics';
import { formatResonanceStripHint, getActiveResonances, RESONANCE_DEFS } from '@/data/resonances';
import { BOSS_ENRAGE_HP_RATIO, getBossAbility, getBossEnrageProgress, getBossPhaseCounterCue } from '@/data/bossAbilities';
import {
  FORGE_COST, WEAPON_ASCEND_COST, WEAPON_CAPACITY, WEAPON_RARITIES,
  MAX_WEAPON_ENHANCE, formatAffix, getAutoSalvageDescription, getBagCapacityStatus, getEquippedGearSummary, getForgeAffordability, getWeaponPowerGrade, getWeaponReforgeAdvice, previewAscendAllEquipped, previewBagSummary, previewBestEquipChanges, previewCleanBagSafely, previewEnhanceAllEquipped, previewEnhanceWeaponMax, previewUnusedSalvage, reforgeWeaponCost, salvageValue, weaponEnhanceCost, weaponHeroes, weaponLabel, weaponName,
  weaponPowerDelta, weaponPowerScore, weaponRarities, weaponRollQuality, type Weapon,
} from '@/data/weapons';
import { getCodexNextActionHint, getCodexOverview } from '@/data/codexOverview';
import { getNextWeaponCodexGoal, getWeaponCodex, getWeaponCodexRewardPool, weaponKey } from '@/data/weaponCodex';
import { filterWeaponsByRarity, getWeaponFilterCounts, sortWeapons, WEAPON_RARITY_FILTERS, WEAPON_SORT_MODES, type WeaponRarityFilter, type WeaponSortMode } from '@/data/weaponSort';
import {
  countCombinableGems, formatGemBonus, formatGemLabel, GEM_COMBINE_COUNT, GEM_CRAFT_SHARD_COST,
  GEM_DEFS, GEM_TIER_NAMES, GEM_TIERS, GEM_TYPES, getEmptyGemSlotsCount, getGemCollectionStats, getGemCraftAffordability, getGemKey, getGemResonance, getGemTierDistribution, getGlobalGemGoldBonus, getNextGemResonanceGoal, MAX_GEM_TIER,
  previewGemCombineResult, type GemTier, type GemType,
} from '@/data/gems';
import { DAMAGE_NUMBER_MODES, downloadSaveFile, exportGame, formatOfflineCapLabel, getOfflineCapProgress, getSaveHealthSummary, importGame, newGame, offlineSupplyBonus, previewNextStageOfflineBoost, previewOfflineYields } from '@/engine/save';
import { BGM_MODES, getBgmModeLabel, syncBgm, stopBgm } from '@/engine/bgm';
import { getDailyMarketOffers, getDailyMarketSummary, getMarketOfferTag } from '@/data/blackMarket';
import { getPrizeProbabilityPct, getSupplyWheelStatus, getWheelRareOddsPct, SUPPLY_WHEEL_PRIZES, WHEEL_MAX_PAID_SPINS, WHEEL_PAID_COST } from '@/data/supplyWheel';
import { playSfx, setSfxMuted, setSfxVolume } from '@/engine/sfx';
import { broadcasts } from '@/data/advisors';
import { isNewEndlessHallRecord } from '@/data/endlessHall';
import { getFieldEventDescription } from '@/data/fieldEvents';
import { endlessWaveConfig, getCampaignProgressSummary, getChapterClearProgress, getEndlessThreatTier, getStageWaveProgress } from '@/data/stages';
import { DPS_TRIAL_DURATION_SEC, estimateTrialTierProgress, getTrialMilestonesSummary, getTrialRating, TRIAL_MILESTONES, type TrialResult } from '@/data/dpsTrial';
import { chipById, chipSummary, getTopStackedChip, pickBestChip, TACTICAL_CHIPS } from '@/data/tacticalChips';
import { getTutorialProgress, getTutorialStep } from '@/data/tutorial';
import { calculateMvp, getDefeatAdvice, getDefeatHighlight, rankDamageSources } from '@/data/defeatAdvice';
import { activeSynergies, formatSynergyTooltip, SYNERGIES } from '@/data/synergies';
import { estimateUltimateChargeSteps, getUltimateReadiness, ULTIMATE_MAX_ENERGY } from '@/data/ultimate';
import { FACILITY_DEFS, facilityUpgradeCost, getFacilityStats, getFacilitySummary, getFacilityUpgradeDelta, previewUpgradeAllFacilities, type FacilityId } from '@/data/facilities';
import { BOUNTIES, BOUNTY_CHEST, canClaimBounty, canClaimBountyChest, getBountyChestCountdown, getDailyBountySummary } from '@/data/bounties';
import { canClaimBossBounty, formatBossBountySummary, getDailyBossBountyStatus } from '@/data/bossBounty';
import { getDailyChecklistProgress } from '@/data/dailyChecklist';
import { BATTLE_PASS_TIERS, getBattlePassSummary, getClaimablePassTiers, getPassMaxLevelGap, getPassProgress, PASS_XP, type PassTier } from '@/data/battlePass';
import { getCommanderRank, getEquippedTitle } from '@/data/careerProfile';
import { isThemeUnlocked, THEMES } from '@/data/themes';
import { getCosmeticCollectionProgress, getNextCosmeticUnlockHint } from '@/data/cosmetics';
import { isWallSkinUnlocked, WALL_SKINS } from '@/data/wallSkins';
import { getCollectionMastery, getMasteryRewardPoolSummary, getNextMasteryGoal } from '@/data/collectionMastery';
import CareerProfile from '@/components/CareerProfile';
import DefensePower from '@/components/BuildBreakdown';
import { StoryGallery, StoryPanel } from '@/components/StoryComics';
import { getDailyMutator, getMutatorCounterTip, getMutatorFocusTag } from '@/data/mutators';
import { ENDLESS_MILESTONES, getEndlessHallStats, getEndlessMilestonesSummary, getNextEndlessMilestone } from '@/data/endlessMilestones';
import { nextStory } from '@/data/storyComics';

const tabs = ['防守', '技能', '×2狂热', '天赋', '商店'] as const;
const shopPages = ['⚔️ 专属武器', '🏺 传奇遗物', '💎 战术补给'] as const;
const salvageFilters = [['off', '关闭'], ['common', '普通'], ['rare', '稀有及以下']] as const;
const edition = 'v8.0';
type Tab = Exclude<typeof tabs[number], '×2狂热'>;
const icons: Record<Tab, string> = {
  防守: 'M12 2 3 6v6q0 6 9 10 9-4 9-10V6L12 2Zm0 5v10M8 11h8',
  技能: 'M14 2 4 14h7l-1 8 10-13h-7l1-7Z',
  天赋: 'M12 2 8 6l4 4 4-4-4-4Zm0 8v12M4 12v5h16v-5M2 12h4m12 0h4',
  商店: 'M3 10 5 4h14l2 6q-2 4-6 1-3 3-6 0-4 3-6-1Zm2 3v7h14v-7m-9 7v-5h4v5',
};

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
const formatOfflineDuration = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return [hours && `${hours} 小时`, minutes && `${minutes} 分钟`].filter(Boolean).join(' ');
};
const heroPortrait = (heroId: string) => `${import.meta.env.BASE_URL}assets/ash/sprites/portrait_${heroId}_hd.png`;
const bossArt = (id: BossId) => `${import.meta.env.BASE_URL}assets/ash/boss_cg/boss_${id}.webp`;
const heroNames = { laosi: '老司', yanxiong: '言熊', laopeng: '老彭', wangmengxin: '王萌新', xiaoshuo: '小硕' };

function TitleSplash({ state, chapter }: { state: TowerGameState; chapter: number }) {
  const profile = useRef<HTMLDialogElement>(null);
  const [showProfile, setShowProfile] = useState(false);
  const title = getEquippedTitle(state);
  const returning = state.totalKills > 0 || state.highestStageIndex > 0 || state.tutorialDone || state.wallLevel > 2 ||
    state.claimedSupplyDays > 0 || UNIT_DEFS.some(({ id }) => state.units[id].level > (id === 'rifleman' ? 1 : 0));
  const sector = STAGE_NAMES[state.stageIndex].split(' ')[1];
  const start = () => {
    syncBgm(chapter, state.bgmEnabled, state.bgmVolume, state.bgmTrackMode);
    playSfx('level');
    state.startDefense();
  };
  return <section className="title-splash" role="dialog" aria-modal="true" aria-labelledby="game-title">
    <header>
      <div className="title-signal" aria-hidden="true">高楼防线 <span>◆</span> {sector}</div>
      <h1 id="game-title"><span>五雄</span>末日高楼</h1>
      <p>无限大考验 · 竖屏末日塔防 <span className="rounded border border-cyan-200/30 bg-slate-950/60 px-[1.5cqw] py-[.4cqw] align-middle text-[2.8cqw] tracking-normal text-cyan-200">{edition}</span></p>
      <button className="mt-[3cqw] rounded-full border border-amber-300/50 bg-slate-950/85 px-[4cqw] py-[1.6cqw] text-[3.4cqw] font-bold text-amber-200"
        aria-haspopup="dialog" onClick={() => { setShowProfile(true); profile.current?.showModal(); }}>
        🏅 {getCommanderRank(state).rank} · <span className="hud-accent">{title.icon} {title.name}</span> · 战绩档案 ›
      </button>
    </header>
    <dialog ref={profile} className="armory p-4" aria-label="战绩档案" onClose={() => setShowProfile(false)}>
      {showProfile && <CareerProfile stats={state} />}
      <button className="mt-2 w-full py-2 text-sm font-bold text-amber-100" onClick={() => profile.current?.close()}>返回标题</button>
    </dialog>
    <div className="title-deploy">
      <div className="title-lineup" aria-label="五雄小队">
        {UNIT_DEFS.map(({ heroId, color }) => <figure key={heroId} style={{ color }}>
          <img src={heroPortrait(heroId)} alt="" />
          <figcaption>{heroNames[heroId]}</figcaption>
        </figure>)}
      </div>
      <div className="title-progress">{returning
        ? `当前防区：${sector} · 最高无尽 ${state.bestEndlessWave} 波 · 累计击杀 ${state.totalKills}`
        : '新兵报到 · 准备迎敌'}</div>
      <button autoFocus className="title-cta" onClick={start}>{returning ? '▶ 继续防守' : '▶ 开始坚守'}</button>
      <label><input type="checkbox" checked={state.skipTitleSplash}
        onChange={event => state.setSettings({ skipTitleSplash: event.target.checked })} />下次直接进入战斗</label>
    </div>
  </section>;
}

function SynergyPanel({ state }: { state: TowerGameState }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const active = activeSynergies(state.units);
  return <>
    <button className="defense-pill" aria-haspopup="dialog" title={formatSynergyTooltip(state.units)} onClick={() => dialog.current?.showModal()}>
      <span className="defense-icon">🤝 </span>羁绊 <span className="defense-count">{active.length}/{SYNERGIES.length}</span>
    </button>
    <dialog ref={dialog} className="armory tactical-dialog" aria-labelledby="synergy-title"
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <section>
        <button className="tactical-close" aria-label="关闭羁绊" onClick={() => dialog.current?.close()}>×</button>
        <h2 id="synergy-title">五雄羁绊 · 已激活 {active.length}/{SYNERGIES.length}</h2>
        <p>{active.length ? active.map(def => def.name).join(' · ') : '解锁英雄、提升等级，满足条件自动激活。'}</p>
        {SYNERGIES.map(def => {
          const enabled = active.includes(def);
          return <article key={def.id} className="synergy-row" data-active={enabled}>
            <div className="flex items-center justify-between font-black">{def.name}
              <span className="text-xs">{enabled ? '✓ 已激活' : '未激活'}</span>
            </div>
            <div className="my-1.5 text-xs text-slate-200">{def.description}</div>
            <div className="flex items-center gap-1.5">
              {def.unitIds.map(id => {
                const { heroId } = UNIT_DEFS.find(unit => unit.id === id)!;
                const unit = state.units[id];
                return <figure key={id} data-ready={unit.unlocked && unit.level >= def.minLevel}>
                  <img src={heroPortrait(heroId)} alt={`${heroNames[heroId]} Lv.${unit.level}`} />
                  <figcaption>{heroNames[heroId]}</figcaption>
                </figure>;
              })}
              <span className="ml-auto text-right text-[11px] text-slate-300">{def.minLevel === 1 ? '全部解锁' : `全员 Lv.${def.minLevel}+`}</span>
            </div>
          </article>;
        })}
      </section>
    </dialog>
  </>;
}

function UpgradeButton({ onClick, disabled = false, ...props }: Omit<ComponentProps<'button'>, 'onClick'> & { onClick: () => void }) {
  const handlers = useHoldRepeat(onClick, disabled);
  return <button type="button" {...props} data-hold-repeat disabled={disabled} {...handlers} />;
}

function MetaCard({ icon, title, detail, level, cost, gems, disabled, onClick, label, children, repeat }: {
  icon: ReactNode; title: string; detail: ReactNode; level?: number; cost: number; gems: boolean;
  disabled: boolean; onClick: () => void; label?: string; children?: ReactNode; repeat?: boolean;
}) {
  const Purchase = repeat ? UpgradeButton : 'button';
  return (
    <div className="meta-card">
      <div className="meta-icon">{icon}</div>
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-black text-slate-50">{title} {level !== undefined && <small className="text-amber-200">Lv.{level}</small>}</div>
        <div className="mt-0.5 text-[11px] leading-4 text-slate-300">{detail}</div>
      </div>
      <Purchase className="purchase" data-gems={gems} disabled={disabled} onClick={onClick} aria-label={`${title} ${label ?? `${gems ? '钻石' : '金币'} ${cost}`}`}>
        {label ?? `${gems ? '💎' : '🪙'} ${formatNum(cost)}`}
      </Purchase>
      {children}
    </div>
  );
}

function RunePills({ skillId, level }: { skillId: typeof SKILL_RUNES[number]['skillId']; level: number }) {
  const [expanded, setExpanded] = useState<number>();
  const runes = SKILL_RUNES.filter(rune => rune.skillId === skillId);
  const selected = runes.find(rune => rune.level === expanded);
  const nextRune = getNextSkillRune(skillId, level);
  return <div className="rune-pills" role="group" aria-label="技能符文质变">
    {runes.map(rune => {
      const unlocked = level >= rune.level;
      const isNext = nextRune?.rune.level === rune.level;
      return <button type="button" key={rune.level} data-level={rune.level} data-unlocked={unlocked}
        aria-expanded={rune === selected}
        title={isNext ? `${rune.description}（再升 ${nextRune.levelsRemaining} 级解锁 · 需 💎${nextRune.gemsNeeded}）` : rune.description}
        onClick={() => setExpanded(rune === selected ? undefined : rune.level)}>
        <span aria-hidden="true">{unlocked ? '◆' : '◇'}</span>
        <b>Lv.{rune.level}</b> {rune.name}{isNext && <small className="ml-0.5 text-[9px] text-cyan-200/80">💎{nextRune.gemsNeeded}</small>}
        <span className="sr-only">{unlocked ? '已解锁' : '未解锁'}</span>
      </button>;
    })}
    {selected && <p>{level >= selected.level ? '已激活' : `Lv.${selected.level} 解锁`} · {selected.description}</p>}
  </div>;
}

function SkillCards({ state }: { state: TowerGameState }) {
  const dps = state.getTotalDps();
  return [...ACTIVE_SKILLS, ...HERO_BUFF_SKILLS].map((def) => {
    const hero = 'buffTitle' in def;
    const level = hero ? state.heroBuffLevels[def.id] : state.skillLevels[def.id];
    const cost = skillUpgradeCost(level);
    const maxed = level >= MAX_SKILL_LEVEL;
    const multiplier = hero ? 0 : skillMultiplier(def.id, level);
    const cooldown = hero
      ? heroBuffCooldown(def, state.units, state.dailyMutator, state.heroSpecs)
      : skillCooldown(def, level, state.relicLevels, state.activeChips, state.units, state.dailyMutator, state.heroSpecs);
    return <MetaCard key={def.id} icon={hero
      ? <img src={heroPortrait(def.heroId)} alt="" className="size-full object-cover" />
      : <img src={`${import.meta.env.BASE_URL}assets/icons/skill_${def.id}.png`} alt="" />}
      title={hero ? `${def.name} · ${def.buffTitle}` : def.name} level={level}
      detail={hero ? <>{def.description}<br />持续 {buffDuration(def, level)} 秒 · 冷却 {Number(cooldown.toFixed(3))} 秒</>
        : <>{def.id === 'barrage' ? '每次' : ''}伤害 {formatNum(dps * multiplier)} · ×{Number(multiplier.toFixed(2))} DPS<br />冷却 {Number(cooldown.toFixed(3))} 秒</>}
      gems cost={cost} disabled={maxed || state.gems < cost} label={maxed ? '已满级' : undefined}
      onClick={() => state.upgradeSkill(def.id)}>
      <RunePills skillId={def.id} level={level} />
    </MetaCard>;
  });
}

function PrestigeCard({ state }: { state: TowerGameState }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = computePendingPrestigeMedals(state);
  const { atkMult, goldMult } = getPrestigeBonuses(state.prestigeMedals);
  const preview = previewPrestigeGain(state);
  const unlockStatus = getPrestigeUnlockStatus(state);
  return <article className="mb-2 rounded-xl border border-amber-300/40 bg-linear-to-br from-amber-950/70 via-slate-900 to-cyan-950 p-3">
    <div className="flex flex-wrap items-center justify-between gap-1">
      <h3 className="text-sm font-black text-amber-100">🎖️ 战术重部署 · 军功转生</h3>
      <span className="rounded-full bg-amber-300/10 px-2 py-1 text-[11px] font-bold text-amber-200">军功勋章 × {state.prestigeMedals}</span>
    </div>
    <p className="my-2 text-xs text-slate-200">永久加成　全队攻击 +{Math.round((atkMult - 1) * 100)}% · 金币 +{Math.round((goldMult - 1) * 100)}%</p>
    {pending > 0 && <p className="mb-2 text-[11px] font-bold text-teal-200">
      转生后预测：攻击 ×{preview.currentAtkMult.toFixed(2)} → ×{preview.nextAtkMult.toFixed(2)} (净增 +{preview.atkRelativeGainPct}%) · 金币 ×{preview.currentGoldMult.toFixed(2)} → ×{preview.nextGoldMult.toFixed(2)}
    </p>}
    {(() => {
      const hint = getNextPrestigeMedalHint(state);
      if (!hint) return null;
      return <p className="mb-2 text-[10px] font-bold text-amber-200/90">
        💡 冲刺多拿 +1 勋章（共 +{hint.nextTotalMedals} 🎖️）：
        {hint.stagesNeeded !== null ? `本轮再推 ${hint.stagesNeeded} 关` : ''}
        {hint.stagesNeeded !== null && hint.endlessWavesNeeded !== null ? ' 或 ' : ''}
        {hint.endlessWavesNeeded !== null ? `无尽再破 ${hint.endlessWavesNeeded} 波` : ''}
      </p>;
    })()}
    <div className="flex flex-wrap items-center justify-between gap-1 border-t border-white/10 pt-2">
      <div className="text-xs font-bold text-cyan-200">本次重部署可获 +{pending} 🎖️
        <p className="mt-1 text-[10px] text-slate-400">{unlockStatus.label}</p>
      </div>
      <button className="purchase" disabled={!pending} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>申请重部署</button>
    </div>
    <dialog ref={dialog} className="armory" aria-labelledby="prestige-title">
      <div className="max-h-[86dvh] overflow-y-auto p-5 text-sm leading-6 text-slate-100">
        <h2 id="prestige-title" className="text-lg font-black text-amber-100">确认战术重部署？</h2>
        <p className="my-3 text-amber-200">获得 {pending} 枚军功勋章，永久增加全队攻击 {pending * 8}%、金币掉落 {pending * 6}%。</p>
        <h3 className="font-black text-rose-300">重置本轮 · 回到老城 1-1</h3>
        <p>金币变为 120，城墙和老司回到 1 级，其余小队重新招募。设施、芯片、终极能量和本局战绩清零，防线回满。</p>
        <h3 className="mt-3 font-black text-emerald-300">永久保留</h3>
        <p>钻石、武器、遗物和碎片、技能、天赋、成就、签到与悬赏、战令等级与领取记录、图鉴、漫画和精通奖励、最高防区、无尽解锁与纪录、火力试炼纪录与奖励进度、累计战绩及全部设置。</p>
        <p className="mt-3 text-xs text-rose-200">操作不可撤销，确认要开始新一轮防守吗？</p>
        <div className="mt-4 grid grid-cols-2 gap-2 font-bold">
          <button className="rounded-lg border border-white/30 py-2" onClick={() => dialog.current?.close()}>再想想</button>
          <button className="rounded-lg bg-amber-300 py-2 text-amber-950" disabled={!pending || !!state.offline || !!state.activeStoryId}
            onClick={() => { if (state.executePrestige()) dialog.current?.close(); }}>确认重部署</button>
        </div>
      </div>
    </dialog>
  </article>;
}

function TalentCards({ state }: { state: TowerGameState }) {
  return TALENT_DEFS.map((def) => {
    const level = state.talentLevels[def.id];
    const cost = talentUpgradeCost(def, level);
    const maxed = level >= MAX_TALENT_LEVEL;
    const suffix = def.id === 'wallArmor' ? '' : '%';
    return <MetaCard repeat key={def.id} icon={def.icon} title={def.name} level={level}
      detail={<>{def.effect} <b className="text-teal-200">+{level * def.step}{suffix}</b> · +{def.step}{suffix}/级</>}
      gems={def.currency === 'gems'} cost={cost} disabled={state.trialActive || maxed || state[def.currency] < cost}
      label={maxed ? '已满级' : undefined} onClick={() => state.upgradeTalent(def.id)} />;
  });
}

function EndlessHall({ entries }: { entries: TowerGameState['endlessHall'] }) {
  if (!entries.length) return null;
  const hs = getEndlessHallStats(entries);
  return <details className="endless-hall">
    <summary className="cursor-pointer font-black text-violet-100">
      🏆 无尽荣誉榜 · Top 5 <span className="float-right text-amber-200">第 {entries[0].wave} 波</span>
    </summary>
    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[11px] text-violet-200/85">
      <span>均波 <b className="text-amber-200">{hs.avgWave}</b> · 榜内击杀 <b className="text-cyan-200">{hs.totalHallKills.toLocaleString()}</b></span>
      {hs.topMvpHeroId && <span>👑 常驻MVP：{heroNames[hs.topMvpHeroId as HeroId] ?? hs.topMvpHeroId}</span>}
    </div>
    <ol className="mt-2 space-y-1">
      {entries.map(({ wave, date, mvpHeroId, mutatorName, kills }, index) => <li key={index}>
        <b className="hall-rank">#{index + 1}</b>
        <img src={heroPortrait(mvpHeroId)} alt={`MVP · ${heroNames[mvpHeroId]}`} className="size-8 rounded object-cover" />
        <div className="min-w-0">
          <strong className="block text-amber-200">第 {wave} 波</strong>
          <span className="text-[11px] text-slate-300">击杀 {kills.toLocaleString()}</span>
        </div>
        <div className="min-w-0 text-right">
          <span className="rounded bg-violet-400/15 px-1 text-violet-200">{mutatorName}</span>
          <time className="block text-[11px] text-slate-400" dateTime={date}>{date}</time>
        </div>
      </li>)}
    </ol>
  </details>;
}

function StageSelector({ state, dialog, today }: { state: TowerGameState; dialog: React.RefObject<HTMLDialogElement | null>; today: string }) {
  const mutator = getDailyMutator(today);
  const nextTier = TRIAL_MILESTONES.find(tier => !state.claimedTrialMilestones.includes(tier.id));
  return <dialog ref={dialog} className="armory stage-selector" aria-labelledby="stages-title"
    onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
    <div className="max-h-[88dvh] overflow-y-auto p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="stages-title" className="text-lg font-black tracking-widest text-amber-100">选择防区</h2>
        <StoryGallery state={state} />
        <button className="size-8 rounded-full border border-white/20 text-xl" aria-label="关闭防区选择" onClick={() => dialog.current?.close()}>×</button>
      </div>
      <button className="abyss-card" disabled={!state.endlessUnlocked || !!state.endlessWave}
        onClick={() => { state.enterEndless(); dialog.current?.close(); }}>
        <span className="flex items-center justify-between gap-2 font-black text-violet-100">
          <span>无尽深渊 · Endless</span><small className="text-amber-200">最高 {state.bestEndlessWave} 波</small>
        </span>
        <span className="mt-1 block text-xs text-violet-200">每 5 波挑战首领 · 首胜 +10 💎</span>
        <span className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-bold text-violet-100">
          今日异变 <span className="mutator-pill">{mutator.icon} {mutator.name}</span>
          <span className="rounded bg-amber-300/20 px-1.5 py-0.5 text-[10px] font-black text-amber-200">{getMutatorFocusTag(mutator)}</span>
        </span>
        <span className="mt-1.5 block text-xs leading-relaxed text-violet-100">{mutator.description}</span>
        <span className="mt-1 block text-[11px] leading-snug text-cyan-200/90">💡 对策：{getMutatorCounterTip(mutator)}</span>
        {(() => {
          const nextMs = getNextEndlessMilestone(state.bestEndlessWave, state.claimedEndlessMilestones);
          return <span className="mt-1.5 block text-[11px] font-bold text-amber-200/95">
            {nextMs
              ? nextMs.wavesRemaining === 0
                ? `🎁 里程碑「${nextMs.milestone.title}」已达成，可领取！`
                : `🎯 距「${nextMs.milestone.title}」(第${nextMs.milestone.wave}波) 还差 ${nextMs.wavesRemaining} 波`
              : '🏆 全部深渊里程碑已领取完毕'}
          </span>;
        })()}
        <strong className="mt-3 block text-xs text-cyan-200">{!state.endlessUnlocked ? '🔒 通关 4-4 解锁' : state.endlessWave ? `战斗中 · 第 ${state.endlessWave} 波` : '进入深渊 · 从第 1 波开始  ▶'}</strong>
      </button>
      <EndlessHall entries={state.endlessHall} />
      {state.endlessUnlocked && <details className="mt-2 rounded-xl border border-violet-300/30 bg-violet-950/35 px-3 py-2 text-xs">
        <summary className="flex cursor-pointer items-center justify-between gap-2 font-black text-violet-200">
          {(() => {
            const ems = getEndlessMilestonesSummary(state.claimedEndlessMilestones);
            return <span>
              🏆 深渊波次里程碑 ({ems.claimedCount}/{ems.totalCount})
              <small className="ml-1.5 font-normal text-amber-200/90">
                {ems.allClaimed ? '✓ 全制霸' : `待领 ${ems.remainingGems}💎+${ems.remainingShards}◆`}
              </small>
            </span>;
          })()}
          {ENDLESS_MILESTONES.some(m => !state.claimedEndlessMilestones.includes(m.wave) && state.bestEndlessWave >= m.wave) && (
            <button type="button" className="defense-pill" onClick={e => { e.preventDefault(); state.claimAllEndlessMilestones(); }}>
              ⚡ 全领
            </button>
          )}
        </summary>
        <div className="mt-2 space-y-1.5">
          {ENDLESS_MILESTONES.map(m => {
            const claimed = state.claimedEndlessMilestones.includes(m.wave);
            const ready = !claimed && state.bestEndlessWave >= m.wave;
            return <div key={m.wave} className="flex items-center justify-between gap-2 rounded-lg bg-slate-950/75 px-2.5 py-1.5">
              <div className="min-w-0">
                <div className="font-bold text-violet-100">第 {m.wave} 波 · {m.title}</div>
                <div className="text-[11px] text-slate-300">💎+{m.gems} · ◆+{m.shards} · {formatGemLabel(m.gemReward.type, m.gemReward.tier)}</div>
              </div>
              <button type="button" className="reward-label w-16" disabled={!ready}
                onClick={() => state.claimEndlessMilestone(m.wave)}>
                {claimed ? '已领取' : ready ? '领取' : `${Math.min(state.bestEndlessWave, m.wave)}/${m.wave}`}
              </button>
            </div>;
          })}
        </div>
      </details>}
      <article className="trial-card">
        <header className="flex flex-wrap items-center justify-between gap-1">
          <h3 className="font-black text-cyan-100">🎯 极限火力试炼 <small>({DPS_TRIAL_DURATION_SEC}秒靶场)</small></h3>
          <strong className="trial-grade">评级 {getTrialRating(state.bestTrialDamage)}</strong>
        </header>
        <div className="my-2 flex flex-wrap items-center justify-between gap-1 text-xs">
          <span>历史最高总伤 <b className="text-amber-200">{state.bestTrialDamage.toLocaleString()}</b></span>
          {(() => {
            const summary = getTrialMilestonesSummary(state.claimedTrialMilestones);
            return <span>
              已完成 {summary.claimedCount}/{summary.totalCount} 档
              {summary.allCleared
                ? ' · ✓ 全档制霸'
                : ` · 待领 ${summary.remainingGems}💎${summary.remainingShards > 0 ? `+${summary.remainingShards}碎片` : ''}`}
            </span>;
          })()}
        </div>
        <div className="flex gap-1" aria-hidden="true">
          {TRIAL_MILESTONES.map(tier => <span key={tier.id} className={'h-1 flex-1 rounded-full ' +
            (state.claimedTrialMilestones.includes(tier.id) ? 'bg-amber-300' : 'bg-slate-600')} />)}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          {(() => {
            const forecast = estimateTrialTierProgress(state.getTotalDps(), state.bestTrialDamage, state.claimedTrialMilestones);
            return <div className="text-xs text-cyan-100">{nextTier ? <>
              下一档 · {nextTier.name} <b>{formatNum(nextTier.damage)}</b>
              <div className="mt-1 text-amber-200">+{nextTier.gems} 💎{nextTier.shards > 0 && ` · +${nextTier.shards} 遗物碎片`}</div>
              <div className={'mt-1 text-[11px] font-bold ' + (forecast.likelyReachable ? 'text-teal-200' : 'text-slate-300')}>
                {forecast.likelyReachable
                  ? `🔥 当前火力预计 ${formatNum(forecast.estimatedDamage)}，可直接破档领奖！`
                  : `距下一档还差 ${formatNum(forecast.damageGap)} 伤害`}
              </div>
            </> : '全部奖励已领取'}</div>;
          })()}
          <button className="trial-action" onClick={() => { if (state.startDpsTrial()) dialog.current?.close(); }}>▶ 开始试炼</button>
        </div>
      </article>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        {(() => {
          const cp = getCampaignProgressSummary(state.highestStageIndex, state.endlessUnlocked);
          return <p className="text-xs font-bold text-slate-300">
            普通章节 · {cp.completed ? <span className="text-teal-300">🏆 16/16 全通关</span> : <span>已通关 <b className="text-amber-200">{cp.clearedStages}/{cp.totalStages}</b> ({cp.percent}%)</span>}
          </p>;
        })()}
        {(state.endlessWave > 0 || state.stageIndex !== state.highestStageIndex) && <button type="button" className="defense-pill"
          onClick={() => { state.teleport(state.highestStageIndex); dialog.current?.close(); }}>
          🚀 回最高防区 ({STAGE_NAMES[state.highestStageIndex]})
        </button>}
      </div>
      {['老城', '港口', '炼油厂', '冰封水坝'].map((name, chapter) => {
        const boss = BOSS_DEFS[chapter];
        const ability = getBossAbility(chapter);
        const chProg = getChapterClearProgress(chapter, state.highestStageIndex, state.endlessUnlocked);
        return <section className="mt-3" key={name}>
          <h3 className="mb-1.5 flex flex-wrap items-center justify-between gap-1 text-xs font-bold text-amber-100">
            <span>
              {name}
              <small className={'ml-1.5 font-mono text-[11px] ' + (chProg.mastered ? 'text-teal-300' : 'text-slate-400')}>
                {chProg.mastered ? '✓ 制霸' : `${chProg.cleared}/${chProg.total}`}
              </small>
            </span>
            <small className="font-normal text-rose-200/90" title={ability.counterplay}>⚠️ {boss.name} · {ability.name}</small>
          </h3>
          <div className="grid grid-cols-4 gap-2">
            {STAGE_NAMES.slice(chapter * 4, chapter * 4 + 4).map((stage, offset) => {
              const index = chapter * 4 + offset;
              const locked = index > state.highestStageIndex;
              return <button key={stage} disabled={locked} aria-label={stage} aria-current={!state.endlessWave && state.stageIndex === index ? 'step' : undefined}
                className="rounded-md border border-teal-200/40 bg-teal-900/40 py-2 text-sm font-black text-teal-100 aria-current:bg-teal-200 aria-current:text-teal-950 disabled:border-white/10 disabled:bg-black/20 disabled:text-slate-500"
                onClick={() => { state.teleport(index); dialog.current?.close(); }}>
                {locked && <small>🔒 </small>}{chapter + 1}-{offset + 1}
              </button>;
            })}
          </div>
        </section>;
      })}
    </div>
  </dialog>;
}

function WeaponName({ weapon }: { weapon: Weapon }) {
  return <span>{weapon.name}{!!weapon.enhanceLevel && <strong className="weapon-level">+{weapon.enhanceLevel}</strong>}</span>;
}

function WeaponCard({ state, weapon, equipped = false }: { state: TowerGameState; weapon: Weapon; equipped?: boolean }) {
  const rarity = WEAPON_RARITIES[weapon.rarity];
  const { delta, isUpgrade, isNewSlot } = weaponPowerDelta(weapon, state.equippedWeapons[weapon.heroId]);
  const { gold, shards } = salvageValue(weapon);
  const cost = weaponEnhanceCost(weapon);
  const ascent = equipped && WEAPON_ASCEND_COST[weapon.rarity];
  const maxed = (weapon.enhanceLevel ?? 0) >= MAX_WEAPON_ENHANCE;
  const canLock = equipped && (weapon.rarity === 'epic' || weapon.rarity === 'legendary');
  const [lock, setLock] = useState<{ affixes: Weapon['affixes']; index: number } | null>(null);
  const lockedAffixIndex = canLock && lock?.affixes === weapon.affixes ? lock.index : null;
  const reforgeCost = reforgeWeaponCost(lockedAffixIndex !== null);
  const useShard = state.relicShards >= reforgeCost.shards;
  const price = useShard ? `${reforgeCost.shards}碎片` : `${reforgeCost.gems}💎`;
  return <article className="weapon-card" style={{ borderLeftColor: rarity.color }}>
    {equipped && <img className="size-10 rounded-lg object-cover" src={heroPortrait(weapon.heroId)} alt="" />}
    <div className="min-w-0 flex-1">
      <div className="flex items-start justify-between gap-1">
        <h3 className="flex flex-wrap items-center gap-x-1.5 font-black" style={{ color: rarity.color }}>
          <span className="weapon-grade">{rarity.label}</span>
          <WeaponName weapon={weapon} />
          <span className="text-[11px] text-slate-300">{heroNames[weapon.heroId]}</span>
        </h3>
        <button className="weapon-lock" aria-pressed={!!weapon.locked}
          aria-label={`${weapon.locked ? '解锁' : '锁定'} ${weaponLabel(weapon)}`}
          onClick={() => state.toggleWeaponLock(weapon.id)}>{weapon.locked ? '🔒' : '🔓'}</button>
      </div>
      <div className="my-1 flex flex-wrap items-center gap-1 text-[11px] font-bold">
        {(() => {
          const pg = getWeaponPowerGrade(weapon);
          return <span className="rounded px-1 text-[10px] font-black text-slate-950" style={{ background: pg.color }}>{pg.grade}</span>;
        })()}
        <span className="text-amber-200">评分 {weaponPowerScore(weapon)}</span>
        {(() => {
          const quality = weaponRollQuality(weapon);
          return <span className="rounded px-1 py-0.25 text-[10px]" style={{ color: quality.color, background: `${quality.color}18`, border: `1px solid ${quality.color}55` }}
            title={`词缀数值达到同品质理论上限的 ${quality.percent}%`}>
            {quality.grade} {quality.percent}%
          </span>;
        })()}
        {equipped ? <span className="text-teal-200">✓ 已装备</span>
          : <span className="weapon-delta" data-upgrade={isUpgrade}>
            {isNewSlot ? '✨ 新槽位' : isUpgrade ? `▲ +${delta}` : delta < 0 ? `▼ ${delta}` : '同分'}
          </span>}
      </div>
      <div className="weapon-affixes">{weapon.affixes.map((affix, index) => {
        const label = formatAffix(affix, weapon.enhanceLevel);
        if (!canLock) return <span key={affix.type}>{label}</span>;
        const locked = lockedAffixIndex === index;
        return <button key={affix.type} type="button" aria-pressed={locked} aria-label={`锁定重铸词条 ${label}`}
          onClick={() => setLock(locked ? null : { affixes: weapon.affixes, index })}>
          {label}{locked && <span aria-hidden="true">🔒</span>}
        </button>;
      })}</div>
      {canLock && <p className="weapon-affix-hint">点词条可锁定重铸</p>}
    </div>
    {!equipped && <div className="weapon-actions">
      <button className="purchase" aria-label={`装备 ${weaponLabel(weapon)} · ${heroNames[weapon.heroId]}`}
        onClick={() => state.equipWeapon(weapon.id)}>装备</button>
      <button className="weapon-salvage" onClick={() => state.salvageWeapon(weapon.id)}
        aria-label={`分解 ${weaponLabel(weapon)} · ${gold} 金币${shards ? ` · ${shards} 碎片` : ''}`}>
        分解 <span>🪙{gold}{shards > 0 && ` ◆${shards}`}</span>
      </button>
    </div>}
    {(equipped || weapon.rarity !== 'common') && <div className="weapon-smith">
      {equipped && <button className="weapon-enhance" disabled={maxed || state.gold < cost}
        title="每级提升原始词缀的 10%，分解返还一半强化金币" onClick={() => state.enhanceWeapon(weapon.id)}>
        <span>🔨 {maxed ? '强化已满' : '强化'}</span>{!maxed && <span> ({cost}金)</span>}
      </button>}
      {equipped && !maxed && (() => {
        const maxPrev = previewEnhanceWeaponMax(weapon, state.gold);
        return <button className="weapon-enhance" disabled={maxPrev.upgrades === 0}
          title={maxPrev.upgrades > 0
            ? `消耗 🪙${formatNum(maxPrev.goldCost)}，连升 +${maxPrev.upgrades} 级直达 +${maxPrev.targetLevel}`
            : '一口气将武器强化至当前金币可负担的最高等级（上限 +10）'}
          onClick={() => state.enhanceWeaponMax(weapon.id)}>
          <span>⚡ 连升MAX{maxPrev.upgrades > 0 ? ` (+${maxPrev.upgrades})` : ''}</span>
        </button>;
      })()}
      {weapon.rarity !== 'common' && <button className="weapon-reforge" disabled={!useShard && state.gems < reforgeCost.gems}
        aria-label={`重铸 ${weaponLabel(weapon)} · ${price}`} title={`${getWeaponReforgeAdvice(weapon)}（保留强化等级和锁定词条，随机刷新其余词条）`}
        onClick={() => {
          if (state.reforgeWeapon(weapon.id, useShard ? 'shard' : 'gem', lockedAffixIndex)) setLock(null);
        }}>
        <span>重铸</span> <span>🔄 {price}</span>
      </button>}
      {weapon.rarity !== 'common' && <button className="weapon-reforge" disabled={!useShard && state.gems < reforgeCost.gems}
        title="最多连洗 5 次，一旦洗出更高评分立即停手；若未超越则自动保留原词缀"
        onClick={() => {
          if (state.smartReforgeWeapon(weapon.id, useShard ? 'shard' : 'gem', lockedAffixIndex, 5).improved) setLock(null);
        }}>
        <span>🎯 洗至更强</span>
      </button>}
      {ascent && <button className="weapon-ascend"
        disabled={!!state.offline || !!state.trialCampaign || state.relicShards < ascent.shards || state.gold < ascent.gold}
        title={`晋升为${WEAPON_RARITIES[ascent.nextRarity].label}，保留强化等级并提升词缀${ascent.nextRarity === 'legendary' ? '，新增一条词缀' : ''}`}
        onClick={() => state.ascendWeapon(weapon.id)}>
        <span>🌟 升品</span> <span>({ascent.shards}碎片+{ascent.gold}金)</span>
      </button>}
    </div>}
  </article>;
}

function hasWeaponUpgrade(state: TowerGameState, hero: HeroId) {
  const current = state.equippedWeapons[hero];
  return state.weaponInventory.some(item => item.heroId === hero && weaponPowerDelta(item, current).isUpgrade);
}

function AutoSalvageSelector({ state }: { state: TowerGameState }) {
  return <div className="salvage-filter" role="group" aria-label="自动分解过滤">
    <strong>♻️ 自动分解过滤</strong>
    <div>{salvageFilters.map(([filter, label]) => <button key={filter} type="button"
      aria-pressed={state.autoSalvageBelow === filter} onClick={() => state.setAutoSalvageBelow(filter)}>{label}</button>)}</div>
  </div>;
}

function BuildLoadoutBar({ state }: { state: TowerGameState }) {
  const ready = UNIT_DEFS.filter(({ id }) => state.units[id].unlocked && state.units[id].level >= SPEC_UNLOCK_LEVEL);
  const loadoutSummary = getLoadoutSlotsSummary(state.buildLoadouts);
  return <section className="loadout-bar" aria-label="流派预设">
    <div className="loadout-heading">
      <strong>📋 流派预设 <small className="font-mono text-[11px] font-normal text-slate-300">({loadoutSummary.savedCount}/{loadoutSummary.totalSlots})</small></strong>
      <span>智能专精 · Lv.{SPEC_UNLOCK_LEVEL}+ {ready.length}/{UNIT_DEFS.length}</span>
    </div>
    <div className="loadout-presets">
      {SMART_BUILD_PRESETS.map(preset => {
        const match = getArchetypeMatchCount(state.units, state.heroSpecs, preset.id, SPEC_UNLOCK_LEVEL);
        return <button key={preset.id} data-build={preset.id}
          aria-pressed={match.fullyMatched}
          title={match.eligible > 0 ? `当前匹配度 ${match.matched}/${match.eligible} 名 Lv.${SPEC_UNLOCK_LEVEL}+ 干员` : `有干员达到 Lv.${SPEC_UNLOCK_LEVEL} 后可一键套用`}
          onClick={() => state.applySmartArchetype(preset.id)}>
          {preset.name}{match.eligible > 0 && <small className="ml-1 opacity-80">{match.fullyMatched ? '✓' : `${match.matched}/${match.eligible}`}</small>}
        </button>;
      })}
    </div>
    <div className="loadout-slots">
      {LOADOUT_NAMES.map((defaultName, index) => {
        const slot = state.buildLoadouts[index];
        const name = slot?.name ?? defaultName;
        const detail = formatLoadoutSlotDetail(slot);
        return <div className="loadout-slot" key={defaultName}>
          <strong className="truncate" title={name}>{name}</strong>
          <span data-saved={!!slot} title={detail.tooltip}>{detail.shortLabel}</span>
          <button aria-label={`保存${name}`} onClick={() => state.saveBuildLoadout(index as LoadoutSlot)}>存</button>
          <button className="weapon-auto" disabled={!slot} aria-label={`应用${name}`} title={detail.tooltip}
            onClick={() => state.applyBuildLoadout(index as LoadoutSlot)}>用</button>
        </div>;
      })}
    </div>
  </section>;
}

function GemWorkshop({ state, hero, selectHero }: {
  state: TowerGameState; hero: HeroId | null; selectHero: (hero: HeroId | null) => void;
}) {
  const targetHero: HeroId = hero ?? 'laosi';
  const combinable = countCombinableGems(state.gemInventory);
  const globalGold = getGlobalGemGoldBonus(state.equippedGems);
  const resonance = getGemResonance(state.equippedGems);
  const gemStats = getGemCollectionStats(state.gemInventory, state.equippedGems);
  const gemCraft = getGemCraftAffordability(state.relicShards);
  const tierDist = getGemTierDistribution(state.gemInventory, state.equippedGems);
  const ownedEntries: { type: GemType; tier: GemTier; count: number }[] = [];
  for (let i = GEM_TIERS.length - 1; i >= 0; i--) {
    const tier = GEM_TIERS[i];
    for (const type of GEM_TYPES) {
      const count = state.gemInventory[getGemKey(type, tier)] ?? 0;
      if (count > 0) ownedEntries.push({ type, tier, count });
    }
  }
  return <section className="gem-workshop" aria-label="元素宝石工坊">
    <div className="gem-head">
      <strong>
        💎 元素宝石工坊{gemStats.totalGems > 0 ? ` · ${gemStats.totalGems}颗(最高T${gemStats.highestTier})` : ''}{globalGold > 0 ? ` · 金币+${globalGold}%` : ''}
        {(() => {
          const emptySlots = getEmptyGemSlotsCount(state.equippedGems);
          return emptySlots > 0 && ownedEntries.length > 0 ? <small className="ml-1.5 font-bold text-amber-300">· {emptySlots}空槽待镶</small> : null;
        })()}
      </strong>
      <div className="gem-actions">
        <button type="button" disabled={ownedEntries.length === 0 && resonance.socketedCount === 0}
          onClick={() => state.optimizeAllGems('dps')}>
          🚀 一键合成配装
        </button>
        <button type="button" disabled={ownedEntries.length === 0} onClick={() => state.autoSocketBestGems('dps')}>
          ⚡ 火力镶嵌
        </button>
        <button type="button" disabled={ownedEntries.length === 0} onClick={() => state.autoSocketBestGems('gold')}>
          🪙 刷金镶嵌
        </button>
        <button type="button" disabled={combinable <= 0}
          title={combinable > 0
            ? `预计产出：${previewGemCombineResult(state.gemInventory).produced.map(p => `${formatGemLabel(p.type, p.tier)}×${p.count}`).join('、')}`
            : '收集 3 颗同色同级宝石即可免费晋升'}
          onClick={() => state.combineAllGems()}>
          ✨ 一键合成{combinable > 0 ? ` (${combinable})` : ''}
        </button>
        <button type="button" disabled={state.relicShards < GEM_CRAFT_SHARD_COST}
          title={gemCraft.singleCount > 0 ? `当前遗物碎片可单抽 ${gemCraft.singleCount} 颗宝石` : `还差 ${gemCraft.shardsToSingle} 枚遗物碎片`}
          onClick={() => state.craftRandomGem()}>
          🔨 {GEM_CRAFT_SHARD_COST}碎片锻造
        </button>
        <button type="button" disabled={state.relicShards < GEM_CRAFT_SHARD_COST * 5}
          title={gemCraft.batch5Count > 0 ? `当前遗物碎片可 5 连锻造 ${gemCraft.batch5Count} 次` : `还差 ${gemCraft.shardsToBatch5} 枚遗物碎片`}
          onClick={() => state.craftGemBatch(5)}>
          🔨 5连 ({GEM_CRAFT_SHARD_COST * 5}碎片)
        </button>
        <button type="button" disabled={resonance.socketedCount === 0} onClick={() => state.unsocketAllGems()}>
          📤 全部卸下
        </button>
      </div>
    </div>
    <div className="text-[11px] font-bold" style={{ color: resonance.tier === 2 ? '#fde68a' : resonance.tier === 1 ? '#9bf5e6' : '#94a9c4' }}>
      {resonance.tier > 0 ? `✨ ${resonance.name} · ${resonance.description}` : resonance.description}
      {gemStats.highestTier >= 3 && <span className="ml-1.5 text-slate-300">
        ({([5, 4, 3] as const).filter(t => tierDist[t] > 0).map(t => `T${t}×${tierDist[t]}`).join(' ')})
      </span>}
      {(() => {
        const ng = getNextGemResonanceGoal(state.equippedGems);
        if (!ng) return null;
        return <div className="mt-0.5 text-[10px] text-slate-300">
          🎯 距「{ng.nextName}」({ng.rewardLabel})：{ng.missingSlots > 0 ? `还差 ${ng.missingSlots} 个镶嵌槽` : `总阶还差 ${ng.missingTiers} 阶（当前 ${resonance.totalTier}/15）`}
        </div>;
      })()}
    </div>
    <div className="gem-slots" role="group" aria-label="干员宝石插槽">
      {UNIT_DEFS.map(({ heroId }) => {
        const socketed = state.equippedGems[heroId];
        const def = socketed && GEM_DEFS[socketed.type];
        const selected = targetHero === heroId;
        return <div key={heroId} className="gem-slot" data-selected={selected}>
          <button type="button" className="gem-slot-main" aria-pressed={selected} onClick={() => selectHero(heroId)}>
            <span>{heroNames[heroId]}</span>
            {socketed && def
              ? <small style={{ color: def.color }}>{def.icon} T{socketed.tier}</small>
              : <small className="text-slate-400">空槽</small>}
          </button>
          {socketed && <button type="button" className="gem-unsocket" title={`卸下${heroNames[heroId]}的宝石`}
            onClick={() => state.unsocketGem(heroId)}>卸下</button>}
        </div>;
      })}
    </div>
    {ownedEntries.length > 0 ? <div className="gem-bag">
      {ownedEntries.map(({ type, tier, count }) => {
        const def = GEM_DEFS[type];
        const canCombine = tier < MAX_GEM_TIER && count >= GEM_COMBINE_COUNT;
        return <div key={getGemKey(type, tier)} className="gem-chip" style={{ borderColor: `${def.color}66` }}>
          <button type="button" className="gem-chip-use" title={`点击镶嵌到 ${heroNames[targetHero]}（免费替换）`}
            onClick={() => state.socketGem(targetHero, type, tier)}>
            <span style={{ color: def.color }}>{def.icon} {GEM_TIER_NAMES[tier]}{def.shortName}</span>
            <small>{formatGemBonus(type, tier)} · ×{count} → 装给{heroNames[targetHero]}</small>
          </button>
          {canCombine && <button type="button" className="gem-combine"
            onClick={() => state.combineGems(type, tier)}>3合1</button>}
        </div>;
      })}
    </div> : <p className="gem-empty">击败首领必掉 T1 元素宝石，精英怪 35% 概率掉落，或消耗 2 碎片锻造 · 3 颗同级可免费晋升</p>}
  </section>;
}

function WeaponArmory({ state, hero, selectHero }: {
  state: TowerGameState; hero: HeroId | null; selectHero: (hero: HeroId | null) => void;
}) {
  const [sortMode, setSortMode] = useState<WeaponSortMode>('score');
  const [rarityFilter, setRarityFilter] = useState<WeaponRarityFilter>('all');
  const { equippedWeapons, weaponInventory } = state;
  const byHero = hero ? weaponInventory.filter(item => item.heroId === hero) : weaponInventory;
  const filterCounts = getWeaponFilterCounts(byHero);
  const inventory = sortWeapons(filterWeaponsByRarity(byHero, rarityFilter), sortMode);
  const upgrades = new Set(UNIT_DEFS.filter(unit => hasWeaponUpgrade(state, unit.heroId)).map(unit => unit.heroId));
  const current = hero && equippedWeapons[hero];
  const active = getActiveResonances(equippedWeapons, state.relicLevels);
  const selected = RESONANCE_DEFS.find(def => def.heroId === hero);
  const relic = RELIC_DEFS.find(item => item.id === selected?.relicId);
  const details = useRef<HTMLDivElement>(null);
  useEffect(() => {
    details.current?.scrollIntoView({ block: 'nearest' });
  }, [hero, current]);
  return <section className="weapon-armory" aria-label="英雄武器库">
    <BuildLoadoutBar state={state} />
    <div className="resonance-strip" title={formatResonanceStripHint(equippedWeapons, state.relicLevels)}>
      <strong>✨ 套装共鸣 {active.length}/{RESONANCE_DEFS.length} · 武装总评 {Object.values(equippedWeapons).reduce((s, w) => s + (w ? weaponPowerScore(w) : 0), 0)}</strong>
      <span>◆ 碎片 {formatNum(state.relicShards)}　💎 {formatNum(state.gems)}</span>
    </div>
    <AutoSalvageSelector state={state} />
    <div className="weapon-tools">
      {(() => {
        const preview = previewBestEquipChanges(equippedWeapons, weaponInventory);
        return <button className="weapon-auto" disabled={preview.count === 0} onClick={state.autoEquipBestWeapons}>
          ⚡ 一键最强换装{preview.count > 0 ? ` (${preview.count}件 +${preview.totalDelta})` : ''}
        </button>;
      })()}
      {(() => {
        const enh = previewEnhanceAllEquipped(equippedWeapons, state.gold);
        return <button className="weapon-auto"
          disabled={enh.upgrades === 0}
          title={enh.upgrades > 0 ? `消耗 🪙${formatNum(enh.goldCost)}，为已装备武器累计强化 +${enh.upgrades} 级` : '金币不足或已装备武器全部满级'}
          onClick={state.enhanceAllEquippedWeapons}>
          ⚒️ 一键全强装备{enh.upgrades > 0 ? ` (+${enh.upgrades})` : ''}
        </button>;
      })()}
      {(() => {
        const asc = previewAscendAllEquipped(equippedWeapons, state.gold, state.relicShards);
        return <button className="weapon-auto"
          disabled={asc.count === 0}
          title={asc.count > 0 ? `消耗 🪙${formatNum(asc.goldCost)} + ◆${asc.shardCost}碎片，累计升品 ${asc.count} 次` : '资源不足或已装备武器全部为传奇/不可升品'}
          onClick={state.ascendAllEquippedWeapons}>
          🌟 一键升品装备{asc.count > 0 ? ` (${asc.count}次)` : ''}
        </button>;
      })()}
      <button className="weapon-auto" disabled={!weaponInventory.some(item => !item.locked && (item.rarity === 'epic' || item.rarity === 'legendary'))}
        onClick={state.lockHighRarityWeapons}>🔒 锁史诗+</button>
      <button className="weapon-auto" disabled={!weaponInventory.some(item => !item.locked && weaponRollQuality(item).percent >= 85)}
        onClick={() => state.lockGodRollWeapons(85)}>🌟 锁极品</button>
      {(() => {
        const clean = previewCleanBagSafely(weaponInventory);
        const activeCount = clean.toLock + clean.toSalvage;
        return <button className="weapon-auto" disabled={activeCount === 0}
          title={activeCount > 0
            ? `预计自动锁定 ${clean.toLock} 件高品/极品，分解 ${clean.toSalvage} 件闲置武器（返还 🪙${formatNum(clean.gold)}${clean.shards ? ` ◆${clean.shards}` : ''}）`
            : '背包武器已全部整理完毕'}
          onClick={state.cleanBagSafely}>
          🧹 智能清包{activeCount > 0 ? ` (锁${clean.toLock}/清${clean.toSalvage})` : ''}
        </button>;
      })()}
      {(() => {
        const salvage = previewUnusedSalvage(weaponInventory);
        return <button className="weapon-salvage" disabled={salvage.count === 0}
          title={salvage.count ? `分解 ${salvage.count} 件未锁定武器：预计返还 🪙${formatNum(salvage.gold)}${salvage.shards ? ` ◆${salvage.shards}` : ''}` : '暂无可分解的未锁定武器'}
          onClick={state.salvageUnusedWeapons}>
          ♻️ 分解未锁定{salvage.count > 0 ? ` (${salvage.count}件 · +${formatNum(salvage.gold)}金${salvage.shards ? ` +${salvage.shards}◆` : ''})` : ''}
        </button>;
      })()}
      <button className="purchase" data-gems="true" disabled={state.gems < FORGE_COST}
        title={`随机锻造一件稀有或更高品质的武器（当前钻石最多可锻 ${getForgeAffordability(state.gems, state.relicShards).weaponBoxes} 次）`}
        onClick={() => { state.forgeWeapon(); selectHero(null); }}>🎲 锻造武器箱 ({FORGE_COST} 💎)</button>
      <button className="purchase" data-gems="true" disabled={state.gems < FORGE_COST * 5} title="一次连续锻造 5 件稀有或更高品质武器"
        onClick={() => { state.forgeWeaponBatch(5); selectHero(null); }}>🎲 五连锻造 ({FORGE_COST * 5} 💎)</button>
    </div>
    {weaponInventory.length >= WEAPON_CAPACITY && <p className="text-center text-[11px] text-amber-200">背包已满 · 自动分解评分最低的未锁定武器（含新武器）</p>}
    {(() => {
      const gs = getEquippedGearSummary(equippedWeapons);
      return gs.equippedCount > 0 && <div className="flex flex-wrap items-center justify-between gap-1 rounded-lg border border-amber-300/20 bg-slate-950/60 px-2.5 py-1.5 text-[11px] text-slate-300">
        <span>⚔️ 已武装 <b className="text-amber-200">{gs.equippedCount}/{gs.totalSlots}</b> · 总评 <b className="text-cyan-200">{gs.totalPower}</b></span>
        <span>均强化 <b className="text-teal-200">+{gs.avgEnhance}</b> · 均完美 <b className="text-amber-200">{gs.avgQualityPct}%</b>{gs.legendaryCount > 0 ? ` · 传奇×${gs.legendaryCount}` : ''}</span>
      </div>;
    })()}
    <div className="weapon-slots" role="group" aria-label="按英雄筛选武器">
      <button aria-pressed={!hero} onClick={() => selectHero(null)}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z" />
        </svg>全部
      </button>
      {RESONANCE_DEFS.map(def => {
        const { heroId, relicId, name } = def;
        const relicName = RELIC_DEFS.find(item => item.id === relicId)?.name;
        const enabled = active.includes(def);
        const weapon = equippedWeapons[heroId];
        const rarity = weapon && WEAPON_RARITIES[weapon.rarity];
        return <button key={heroId} aria-pressed={hero === heroId} onClick={() => selectHero(heroId)}
          aria-label={`${heroNames[heroId]} · ${weapon ? weaponLabel(weapon) : '未装备'}${upgrades.has(heroId) ? ' · 可提升' : ''} · ${relicName} · ${name}${enabled ? '已激活' : '未激活'}`}>
          <span className="flex items-center gap-0.5">
            <img src={heroPortrait(heroId)} alt="" style={{ outline: rarity && `1px solid ${rarity.color}` }} />
            <img src={`${import.meta.env.BASE_URL}assets/ash/relics/relic_${relicId}.png`} alt={relicName} />
          </span>
          <span>{heroNames[heroId]}</span>
          <span className="resonance-pill" data-active={enabled} title={`${relicName} · ${def.description}`}>{name}</span>
          <small style={{ color: rarity?.color }}>{weapon ? <WeaponName weapon={weapon} /> : '未装备武器'}</small>
          {weapon && <small style={{ color: rarity?.color }}>评分 {weaponPowerScore(weapon)}</small>}
          {upgrades.has(heroId) && <b>↑</b>}
        </button>;
      })}
    </div>
    {selected && relic && <div ref={details} className="weapon-detail">
      {current && <WeaponCard key={current.id} state={state} weapon={current} equipped />}
      <div className="resonance-hint" data-active={active.includes(selected)}>
        <img src={`${import.meta.env.BASE_URL}assets/ash/relics/relic_${relic.id}.png`} alt="" />
        {active.includes(selected) ? <div><strong>✨ {selected.name} · {relic.name}</strong><p>{selected.description}</p></div>
          : <span>装备史诗+武器且解锁{relic.name}激活【{selected.name}】</span>}
      </div>
    </div>}
    <h2 className="flex flex-wrap items-center justify-between gap-1 font-bold text-slate-300">
      {(() => {
        const bag = previewBagSummary(weaponInventory);
        const cap = getBagCapacityStatus(weaponInventory.length);
        return <span>背包 {weaponInventory.length}/{WEAPON_CAPACITY}{hero && ` · ${heroNames[hero]}`}
          {cap.nearFull && <small className={'ml-1.5 font-bold ' + (cap.full ? 'text-rose-300' : 'text-amber-300')}>
            {cap.full ? '已满！' : `余${cap.freeSlots}位`}
          </small>}
          {weaponInventory.length > 0 && <small className="ml-1.5 font-normal text-slate-400">
            (传{bag.legendary}/史{bag.epic}/稀{bag.rare} · 🔒{bag.locked})
          </small>}
        </span>;
      })()}
      <span className="flex flex-wrap items-center gap-1" role="group" aria-label="武器筛选与排序">
        {WEAPON_RARITY_FILTERS.map(f => {
          const cnt = filterCounts[f.id];
          return <button key={f.id} type="button" aria-pressed={rarityFilter === f.id}
            onClick={() => setRarityFilter(f.id)}
            className={'rounded px-1.5 py-0.5 text-[10px] font-bold ' + (rarityFilter === f.id
              ? 'bg-amber-300 text-amber-950'
              : cnt > 0 ? 'bg-slate-800/80 text-slate-300' : 'bg-slate-900/60 text-slate-500')}>
            {f.label}{cnt > 0 ? `(${cnt})` : ''}
          </button>;
        })}
        {WEAPON_SORT_MODES.map(mode => <button key={mode.id} type="button" aria-pressed={sortMode === mode.id}
          onClick={() => setSortMode(mode.id)}
          className={'rounded px-1.5 py-0.5 text-[10px] font-bold ' + (sortMode === mode.id
            ? 'bg-teal-300 text-teal-950' : 'bg-slate-800/80 text-slate-300')}>
          {mode.label}
        </button>)}
      </span>
    </h2>
    {!!inventory.length && <div className="weapon-grid">
      {inventory.map(weapon => <WeaponCard key={weapon.id} state={state} weapon={weapon} />)}
    </div>}
    {!inventory.length && <p className="weapon-empty">
      {hero ? `${heroNames[hero]}暂无备用武器` : '背包暂无武器'} · 击败首领或锻造必得稀有及以上武器
    </p>}
    <GemWorkshop state={state} hero={hero} selectHero={selectHero} />
  </section>;
}

function RelicArmory({ state }: { state: TowerGameState }) {
  const nextRelic = cheapestRelicUpgrade(state);
  const relicSummary = getRelicSummary(state.relicLevels);
  return <section className="relic-armory" aria-labelledby="relic-title">
    <div className="flex flex-wrap items-center justify-between gap-1 text-sm font-black text-amber-100">
      <h2 id="relic-title">传奇遗物军械库 <small className="font-mono text-[11px] text-amber-200/80">{relicSummary.totalLevels}/{relicSummary.maxTotalLevels}</small></h2>
      <div className="flex items-center gap-2">
        <span className="text-xs text-amber-300">◆ 碎片 × {formatNum(state.relicShards)}</span>
        <button type="button" className="defense-pill" disabled={!nextRelic}
          title={nextRelic ? `用碎片优先锻造 ${nextRelic.def.name}（◆${nextRelic.cost}）` : '碎片不足或全部遗物已满级'}
          onClick={() => { if (state.upgradeCheapestRelic()) playSfx('anvil'); }}>
          ⚡ 碎片锻造
        </button>
        {(() => {
          const allRelic = previewUpgradeAllRelics(state.relicLevels, state.relicShards);
          return <button type="button" className="defense-pill" disabled={!nextRelic}
            title={allRelic.upgrades > 0 ? `消耗 ◆${allRelic.shardCost} 枚碎片，连锻传奇遗物共 +${allRelic.upgrades} 级` : '用剩余碎片按最低级优先一口气连锻全部可升级传奇遗物'}
            onClick={state.upgradeAllAffordableRelics}>全锻{allRelic.upgrades > 0 ? ` (+${allRelic.upgrades})` : ''}</button>;
        })()}
      </div>
    </div>
    <p className="mt-1 text-[11px] text-slate-300">
      击败首领必得 1 枚碎片 · 已集齐 <b className="text-amber-200">{relicSummary.unlockedCount}/{relicSummary.totalRelics}</b> 件 · 总进度 <b className="text-teal-200">{relicSummary.completionPct}%</b>
      {(() => {
        const toMax = getRelicShardsToMax(state.relicLevels);
        return toMax > 0 ? ` · 距全满还需 ◆${toMax}` : ' · 👑 全部满级！';
      })()}
    </p>
    {RELIC_DEFS.map(({ id, name, summary }) => {
      const level = state.relicLevels[id];
      const maxed = level >= MAX_RELIC_LEVEL;
      const action = level ? '升级遗物' : '锻造';
      return <article className="relic-card" key={id}>
        <img className="size-13 self-center" src={`${import.meta.env.BASE_URL}assets/ash/relics/relic_${id}.png`} alt="" />
        <div className="min-w-0 flex-1">
          <h3 className="flex justify-between gap-1 text-[13px] font-black text-amber-100">{name}
            <span className="text-xs text-amber-300">Lv.{level}/{MAX_RELIC_LEVEL}</span>
          </h3>
          <p className="my-1 text-[11px] text-slate-200">{level ? summary(level) : `锻造后：${summary(1)}`}</p>
          {maxed ? <p className="py-1 text-xs font-bold text-amber-300">✦ 已满级</p> : <div className="grid grid-cols-2 gap-1.5">
            <button className="reward-label" disabled={state.trialActive || state.relicShards < RELIC_COST.shards}
              aria-label={`${name} ${action} ${RELIC_COST.shards} 碎片`} onClick={() => state.upgradeRelic(id, 'shards')}>
              {action} · {RELIC_COST.shards} 碎片</button>
            <button className="purchase" data-gems="true" disabled={state.trialActive || state.gems < RELIC_COST.gems}
              aria-label={`${name} ${action} ${RELIC_COST.gems} 钻石`} onClick={() => state.upgradeRelic(id, 'gems')}>
              {action} · {RELIC_COST.gems} 💎</button>
          </div>}
        </div>
      </article>;
    })}
  </section>;
}

const wheelCells = [1, 2, 3, 6, 9, 8, 7, 4];

function SupplyWheel({ state }: { state: TowerGameState }) {
  const [active, setActive] = useState(-1);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState('');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const wheelStatus = getSupplyWheelStatus(state, localDateKey());
  const free = wheelStatus.freeAvailable;
  const remaining = wheelStatus.paidRemaining;
  const capped = wheelStatus.totalRemaining <= 0;
  const short = wheelStatus.nextCost !== null && state.gems < wheelStatus.nextCost;
  const spin = (button: HTMLButtonElement) => {
    const prize = state.spinSupplyWheel();
    if (!prize) return;
    button.closest('.supply-wheel')?.scrollIntoView({ block: 'center' });
    const winner = SUPPLY_WHEEL_PRIZES.findIndex(item => item.id === prize.id);
    const land = () => {
      setActive(winner);
      setResult(`${prize.icon} ${prize.result}`);
      setSpinning(false);
      playSfx('minRarity' in prize ? 'level' : 'coin');
    };
    if (state.graphicsQuality === 'smooth') return land();
    setSpinning(true);
    const chase = (step: number) => {
      if (step === 16) return land();
      setActive((winner + step) % wheelCells.length);
      timer.current = window.setTimeout(() => chase(step + 1), 32 + step * 3.5);
    };
    chase(1);
  };
  return <section className="supply-wheel" aria-labelledby="wheel-title">
    <header className="flex flex-wrap items-center justify-between gap-1">
      <h3 id="wheel-title" className="text-sm font-black text-amber-100">🎰 每日军备补给盘</h3>
      <small className="text-[11px] text-cyan-100" role="status" title={`史诗/稀有武器箱、2碎片与15钻礼盒合计爆率 ${getWheelRareOddsPct()}%`}>
        {spinning ? '抽取中…' : result || `大奖率 ${getWheelRareOddsPct()}% · 0点刷新`}
      </small>
    </header>
    <div className="wheel-grid">
      {SUPPLY_WHEEL_PRIZES.map((prize, index) => {
        const cell = wheelCells[index] - 1;
        const pct = getPrizeProbabilityPct(prize);
        return <div key={prize.id} className="wheel-prize" data-active={active === index}
          title={`${prize.name} · 抽取概率 ${pct}%`}
          style={{ gridRow: Math.floor(cell / 3) + 1, gridColumn: cell % 3 + 1 }}>
          <span>{prize.icon}{'gems' in prize && <b> +{prize.gems}</b>}</span>{prize.name}
          <small className="block text-[9px] font-mono text-slate-400">{pct}%</small>
        </div>;
      })}
      <button className="wheel-spin" onClick={event => spin(event.currentTarget)} disabled={spinning || capped || short || !!state.offline || !!state.trialCampaign}>
        {spinning ? '抽取中…' : capped ? '今日已抽完' : free ? '免费抽取' : `${WHEEL_PAID_COST} 💎 抽取`}
        {!spinning && <small>{free ? '今日免费 1/1' : `剩 ${remaining}/${WHEEL_MAX_PAID_SPINS}${short && !capped ? ' · 缺钻' : ''}`}</small>}
      </button>
    </div>
  </section>;
}

function ShopCards({ state, openMap }: { state: TowerGameState; openMap?: () => void }) {
  const full = state.breachHp >= state.breachMaxHp;
  return <>
    <section className="daily-market" aria-labelledby="market-title">
      <header className="flex flex-wrap items-center justify-between gap-1">
        <h3 id="market-title" className="text-sm font-black text-amber-100">🕶️ 今日黑市特惠</h3>
        <div className="flex items-center gap-1.5">
          {(() => {
            const summary = getDailyMarketSummary(state.dailyMarketDate, state.highestStageIndex, state.claimedMarketIds, state.gold);
            return <>
              <small className="text-[11px] text-amber-200/80">
                {summary.remainingCount === 0 ? '✓ 今日已售罄' : `余 ${summary.remainingCount}/${summary.totalCount}`}
              </small>
              <button type="button" className="defense-pill"
                disabled={summary.affordableGoldOffers === 0 || !!state.offline || !!state.trialCampaign}
                title="一键购买今日黑市所有金币特惠项（不消耗钻石）"
                onClick={state.buyAllGoldMarketOffers}>
                ⚡ 扫金币货{summary.goldOffersRemaining > 0 ? ` 🪙${formatNum(summary.goldOffersTotalCost)}` : ''}
              </button>
            </>;
          })()}
        </div>
      </header>
      {getDailyMarketOffers(state.dailyMarketDate, state.highestStageIndex).map(offer => {
        const claimed = state.claimedMarketIds.includes(offer.id);
        const bagFull = offer.id === 'crate' && state.weaponInventory.length >= WEAPON_CAPACITY;
        const price = `${offer.cost} ${offer.currency === 'gems' ? '💎' : '🪙'}`;
        const label = claimed ? '已购 ✓' : bagFull ? '背包已满' : price;
        return <div className="market-offer" key={offer.id} data-claimed={claimed}>
          <span aria-hidden="true" className="text-xl">{offer.icon}</span>
          <div className="min-w-0 text-xs font-bold">
            {offer.name}
            <span className="ml-1.5 rounded bg-amber-300/20 px-1 py-0.5 text-[9px] font-black text-amber-200">{getMarketOfferTag(offer.id)}</span>
            <small className="block text-[11px] font-medium text-slate-300">
              {offer.id === 'shard' ? <><s>原价 15 💎</s> · 省 40%</> : offer.id === 'exchange' ? `立即获得 +${offer.gems} 💎` : '必出史诗+ · 立即开箱'}
            </small>
          </div>
          <button aria-label={`${offer.name} · ${label}`} disabled={claimed || bagFull || !!state.offline || !!state.trialCampaign || state[offer.currency] < offer.cost}
            onClick={() => state.buyMarketOffer(offer.id)}>{label}</button>
        </div>;
      })}
    </section>
    <SupplyWheel key={state.wheelDate} state={state} />
    {(() => {
      const repair = getWallRepairNeed(state.breachHp, state.breachMaxHp);
      return <MetaCard icon="🧰" title="紧急城墙维修包" detail={repair.label} gems cost={SHOP_COSTS.repair}
        disabled={state.trialActive || repair.full || state.gems < SHOP_COSTS.repair} label={repair.full ? '已修满' : undefined} onClick={() => state.buyItem('repair')} />;
    })()}
    <MetaCard icon="🪙" title="战地金币箱" detail={`5 分钟驻守收益 · +${formatNum(chestGold(state))} 金币`} gems cost={SHOP_COSTS.chest}
      disabled={state.gems < SHOP_COSTS.chest} onClick={() => state.buyItem('chest')} />
    {(() => {
      const gb = getGoldBoostRemaining(state.goldBoostUntil);
      return <MetaCard icon="⚡" title="极速双倍金币卡"
        detail={gb.active ? `🔥 生效中（剩余 ${gb.label}）· 点击续杯 +5 分钟` : '双倍掉落 +5 分钟 · 可叠加时长'}
        gems cost={SHOP_COSTS.boost}
        disabled={state.gems < SHOP_COSTS.boost} onClick={() => state.buyItem('boost')} />;
    })()}
    <MetaCard icon="🎇" title="紧急空投信号弹" detail={`🪙 +${formatNum(flareGold(state))} · +3防线 · +25合击 · 随机T1元素宝石`} gems cost={SHOP_COSTS.flare}
      disabled={state.trialActive || state.gems < SHOP_COSTS.flare} onClick={() => state.buyItem('flare')} />
    {(() => {
      const dps = state.getTotalDps();
      const preview = previewOfflineYields(dps, state.stageIndex);
      const nextBoost = previewNextStageOfflineBoost(dps, state.stageIndex);
      return <div className="meta-card w-full text-left" aria-label="离线挂机收益预估">
        <span className="meta-icon">🌙</span>
        <span className="flex-1 text-[12px]">
          <strong className="block text-[13px] font-black text-cyan-100">离线挂机收益预估</strong>
          <small className="block text-slate-300">1小时：🪙+{formatNum(preview.oneHour.gold)} · 💎+{preview.oneHour.gems}</small>
          <small className="block text-amber-200">8小时满额：🪙+{formatNum(preview.maxEightHours.gold)} · 💎+{preview.maxEightHours.gems}</small>
          {nextBoost > 0 && <small className="block text-teal-200">推过下一关每小时多赚 +🪙{formatNum(nextBoost)}</small>}
        </span>
      </div>;
    })()}
    {openMap && <button className="meta-card w-full text-left" aria-haspopup="dialog" onClick={openMap}>
      <span className="meta-icon">🗺️</span>
      <span className="flex-1 text-[13px] font-black">章节快速传送<small className="block text-slate-400">已解锁 {state.highestStageIndex + 1}/{STAGE_NAMES.length} 关 · 无尽深渊</small></span>
      <span className="text-xs font-bold text-cyan-200">选择防区 ▶</span>
    </button>}
  </>;
}

function VolumeControls({ state }: { state: TowerGameState }) {
  return <>
    <label className="meta-card text-xs font-bold">战斗音量
      <input type="range" min="0" max="1" step="0.05" value={state.volume} className="min-w-0 flex-1 accent-teal-300"
        onChange={(event) => state.setSettings({ volume: event.target.valueAsNumber, muted: false })} />
      <span className="w-9 text-right text-teal-200">{state.muted ? '静音' : `${Math.round(state.volume * 100)}%`}</span>
    </label>
    <div className="meta-card text-xs font-bold">
      <button role="switch" aria-label="背景音乐" aria-checked={state.bgmEnabled} onClick={() => state.setSettings({ bgmEnabled: !state.bgmEnabled })}
        className="shrink-0 rounded-full bg-black/40 px-2 py-2 text-slate-300 aria-checked:bg-teal-300 aria-checked:text-teal-950">
        背景音乐 · {state.bgmEnabled ? '开' : '关'}
      </button>
      <input type="range" aria-label="背景音乐音量" min="0" max="1" step="0.05" value={state.bgmVolume}
        className="min-w-0 flex-1 accent-teal-300" onChange={(event) => state.setSettings({ bgmVolume: event.target.valueAsNumber })} />
      <span className="w-9 text-right text-teal-200">{Math.round(state.bgmVolume * 100)}%</span>
    </div>
  </>;
}

function AutoPickSwitch({ state }: { state: TowerGameState }) {
  return <div className="auto-pick">
    <div>自动选择芯片<small>优先装配高稀有度芯片，战斗不中断</small></div>
    <button role="switch" aria-label="自动选择芯片" aria-checked={state.autoPickChips}
      onClick={() => state.setAutoPickChips(!state.autoPickChips)}>{state.autoPickChips ? '已开启' : '已关闭'}</button>
  </div>;
}

function AutoUpgradeSwitch({ state, compact = false }: { state: TowerGameState; compact?: boolean }) {
  const enabled = state.autoUpgradeEnabled;
  const nextGoal = describeNextAutoUpgradeGoal(state);
  const goalHint = nextGoal
    ? (nextGoal.affordable ? ` · 即将${nextGoal.label} (🪙${formatNum(nextGoal.cost)})` : ` · 下一步：${nextGoal.label}（还差 🪙${formatNum(nextGoal.goldNeeded)}）`)
    : '';
  return <button type="button" role="switch" aria-label="自动强化" aria-checked={enabled}
    title={`智能军需官 · 自动强化已${enabled ? '开启' : '关闭'}${goalHint}`}
    className={compact ? 'defense-pill' : undefined}
    onClick={() => state.setSettings({ autoUpgradeEnabled: !enabled })}>
    {compact ? <>自动<span className="upgrade-label">强化</span></> : enabled ? '已开启' : '已关闭'}
  </button>;
}

function TargetCommand({ state }: { state: TowerGameState }) {
  const mode = TARGET_PRIORITIES.find(item => item.id === state.targetPriority)!;
  const wp = getStageWaveProgress(state.waveIndex, state.endlessWave);
  const rec = recommendTargetPriority({
    isBossWave: wp.isBossWave,
    stageIndex: state.stageIndex,
    endlessWave: state.endlessWave,
  });
  const recMode = TARGET_PRIORITIES.find(item => item.id === rec.id)!;
  const hint = rec.id !== mode.id ? ` ｜ 💡 推荐切${recMode.pill}：${rec.reason}` : '';
  return <button type="button" className="defense-pill target-command" aria-keyshortcuts="T"
    aria-label={`切换小队索敌 · ${mode.name}`} title={`${mode.name} · ${mode.description}（T）${hint}`}
    onClick={state.cycleTargetPriority}>{mode.pill}</button>;
}

function FormationCommand({ state }: { state: TowerGameState }) {
  const form = getFormationDef(state.formationId);
  const wp = getStageWaveProgress(state.waveIndex, state.endlessWave);
  const rec = recommendFormation({
    breachHp: state.breachHp,
    breachMaxHp: state.breachMaxHp,
    isBossWave: wp.isBossWave,
    trialActive: state.trialActive,
  });
  const recDef = getFormationDef(rec.id);
  const hint = rec.id !== form.id ? ` ｜ 💡 推荐切${recDef.icon}${recDef.shortName}：${rec.reason}` : '';
  return <button type="button" className="defense-pill" aria-keyshortcuts="F"
    aria-label={`切换战术阵型 · ${form.name}`} title={`${form.name} · ${form.description}（F）${hint}`}
    onClick={state.cycleFormation}>{form.icon}{form.shortName}</button>;
}

function QuickGuide() {
  const categories: HotkeyCategory[] = ['combat', 'tactics', 'system'];
  return <details className="mb-3 rounded-xl border border-cyan-300/25 bg-cyan-950/30 px-3 text-xs text-slate-200">
    <summary className="cursor-pointer py-3 text-sm font-bold text-cyan-100">⌨️ 操作与玩法速查</summary>
    <div className="space-y-2.5 border-t border-cyan-200/15 py-3">
      {categories.map(cat => (
        <div key={cat}>
          <div className="mb-1 text-[11px] font-black text-amber-200/90">{HOTKEY_CATEGORY_LABELS[cat]}</div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 [&_kbd]:font-bold [&_kbd]:text-cyan-200">
            {getHotkeysByCategory(cat).map(item => (
              <div key={item.key} className="contents">
                <dt><kbd>{item.key}</kbd></dt><dd>{item.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
    <ul className="space-y-1.5 border-t border-cyan-200/15 py-3 leading-relaxed [&_b]:text-amber-200">
      <li><b>专属武器</b>　商店锻造，按英雄装备，闲置可分解。</li>
      <li><b>传奇遗物</b>　用遗物碎片或钻石锻造，永久生效。</li>
      <li><b>城防设施</b>　电网减速，副炮输出，无人机修墙。</li>
      <li><b>无尽异变</b>　通关 4-4 后，去防区地图查看今日异变，按效果搭配芯片。</li>
      <li><b>元素宝石</b>　击败首领必掉 T1 宝石，3 颗同级可免费合成，5 人满槽激活元素共振！</li>
      <li><b>破釜沉舟</b>　防线血量 ≤ 30% 时自动狂暴，全队伤害 +25% · 射速 +15% · 击退 +20%。</li>
      <li><b>连战气势</b>　单局每击杀 1 名首领叠加 +4% 伤害，最高 +20% 贯穿全场。</li>
      <li><b>开机全托管</b>　活动页一键完成日课并全线战力拉满（零钻损耗），快速起手推关。</li>
      <li><b>每日通缉</b>　活动面板每日刷新指定首领通缉令，击杀即领钻石、碎片与 T2 无瑕宝石。</li>
      <li><b>军功勋章</b>　在天赋页重部署，重置本轮防线。每枚勋章永久提升 8% 攻击和 6% 金币收益。</li>
    </ul>
  </details>;
}

function ThemeSelector({ state }: { state: TowerGameState }) {
  const { themesUnlocked, themesTotal } = getCosmeticCollectionProgress(state);
  return <fieldset className="mb-3">
    <legend className="mb-2 flex w-full items-center justify-between gap-2 font-black hud-accent">
      <span>🎨 战场氛围主题 <small className="font-mono text-[11px] text-slate-300">({themesUnlocked}/{themesTotal})</small></span>
      {themesUnlocked > 1 && <button type="button" className="defense-pill" onClick={state.cycleTheme}>🔄 轮换 (C)</button>}
    </legend>
    <div className="grid grid-cols-3 gap-1.5">
      {THEMES.map(theme => {
        const unlocked = isThemeUnlocked(theme, state);
        const selected = state.themeId === theme.id;
        return <button key={theme.id} type="button" className="theme-card" data-preview={theme.id}
          disabled={!unlocked} aria-pressed={selected} onClick={() => state.setThemeId(theme.id)}>
          <strong>{theme.icon} {theme.name}</strong>
          <small>{selected ? '✓ 使用中' : unlocked ? '点击切换' : `🔒 ${theme.hint}`}</small>
        </button>;
      })}
    </div>
  </fieldset>;
}

function WallSkinSelector({ state }: { state: TowerGameState }) {
  const { skinsUnlocked, skinsTotal, totalUnlocked, totalCosmetics, percent } = getCosmeticCollectionProgress(state);
  const nextCosmetic = getNextCosmeticUnlockHint(state);
  return <fieldset className="mb-3 min-w-0">
    <legend className="mb-2 flex w-full items-center justify-between gap-2 font-black hud-accent">
      <span>🏗️ 集装箱高楼涂装 <small className="font-mono text-[11px] text-slate-300">({skinsUnlocked}/{skinsTotal})</small></span>
      {skinsUnlocked > 1 && <button type="button" className="defense-pill" onClick={state.cycleWallSkin}>🔄 轮换 (V)</button>}
    </legend>
    <p className="mb-2 text-[11px] text-slate-300">
      外观总收集 <b className="text-amber-200">{totalUnlocked}/{totalCosmetics} ({percent}%)</b>
      {nextCosmetic ? ` · 下一解锁：${nextCosmetic.icon}${nextCosmetic.name}（${nextCosmetic.hint}）` : ' · 👑 全外观已集齐！'}
    </p>
    <div className="grid grid-cols-2 gap-1.5">
      {WALL_SKINS.map(skin => {
        const unlocked = isWallSkinUnlocked(skin, state);
        const selected = state.wallSkinId === skin.id;
        return <button key={skin.id} type="button" className="theme-card wall-skin-card"
          disabled={!unlocked} aria-pressed={selected} onClick={() => state.setWallSkinId(skin.id)}>
          <span className="wall-swatches" aria-hidden="true">
            {skin.swatches.map(color => <span key={color} style={{ backgroundColor: color }} />)}
          </span>
          <strong>{skin.icon} {skin.name}</strong>
          <small>{selected ? '✓ 使用中' : unlocked ? '点击切换' : `🔒 ${skin.hint}`}</small>
        </button>;
      })}
    </div>
  </fieldset>;
}

function Settings({ state }: { state: TowerGameState }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [action, setAction] = useState<'export' | 'import' | 'reset' | 'confirm' | null>(null);
  const [json, setJson] = useState('');
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState(false);
  const changeAction = (next: typeof action) => {
    setAction(next);
    setMessage('');
    setJson('');
  };
  const copySave = async () => {
    const snapshot = exportGame(state);
    changeAction('export');
    setJson(snapshot);
    try {
      await navigator.clipboard.writeText(snapshot);
      setMessage('存档 JSON 已复制，请妥善保存。');
    } catch {
      setMessage('无法自动复制，请点选下方存档并手动复制。');
    }
  };
  const restore = () => {
    const next = action === 'import' ? importGame(json) : newGame();
    if (!next) return setMessage('存档格式或数据无效，当前进度未更改。');
    if (!state.restoreProgress(next)) return setMessage('无法写入本机存储，当前进度未更改。');
    changeAction(null);
    setMessage(action === 'import' ? '存档已恢复。' : '存档已重置。');
  };
  const button = 'rounded-lg border border-white/15 bg-white/5 px-2 py-2.5 text-xs font-bold active:bg-white/10';
  return <>
    <button type="button" aria-label="系统设置与存档管理" aria-haspopup="dialog" onClick={() => { setOpen(true); dialog.current?.showModal(); }}
      className="pointer-events-auto grid size-7 place-items-center rounded-full bg-slate-950/80 text-lg leading-none text-slate-100 ring-1 ring-cyan-100/30">⚙</button>
    <dialog ref={dialog} className="armory pointer-events-auto" aria-labelledby="settings-title" onClose={() => { setOpen(false); changeAction(null); }}
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="max-h-[88dvh] overflow-y-auto overscroll-contain p-4 text-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="settings-title" className="text-lg font-black tracking-wide text-amber-100">系统设置与存档管理</h2>
          <button className="size-8 rounded-full border border-amber-200/30 bg-black/30 text-xl text-amber-100" aria-label="关闭设置"
            onClick={() => dialog.current?.close()}>×</button>
        </div>
        {open && <>
          <QuickGuide />
          <ThemeSelector state={state} />
          <WallSkinSelector state={state} />
          <CareerProfile stats={state} />
        </>}
        <div className="mt-3">
          <AutoSalvageSelector state={state} />
          <p className="mt-1 text-xs text-slate-300">{getAutoSalvageDescription(state.autoSalvageBelow)}</p>
        </div>
        <div className="mt-4 mb-2 flex items-center justify-between font-bold">音效静音
          <button role="switch" aria-label="音效静音" aria-checked={state.muted} onClick={() => state.setSettings({ muted: !state.muted })}
            className="rounded-full bg-black/40 px-3 py-2 text-xs text-slate-300 aria-checked:bg-teal-300 aria-checked:text-teal-950">
            {state.muted ? '🔇 已静音' : '🔊 未静音'}
          </button>
        </div>
        <VolumeControls state={state} />
        <div className="mt-3 text-xs font-bold" role="group" aria-label="战地曲目点唱机">
          <div className="flex items-center justify-between gap-2">
            <span>🎵 战地曲目点唱机</span>
            <small className="font-normal text-cyan-200/85">
              {getBgmModeLabel(Math.floor(state.stageIndex / 4) + 1, state.bgmTrackMode)}
            </small>
          </div>
          <div className="jukebox">
            {BGM_MODES.map(([mode, name]) => <button key={mode} aria-pressed={state.bgmTrackMode === mode}
              onClick={() => state.setSettings({ bgmTrackMode: mode })}>{name}</button>)}
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between font-bold">📳 触觉震动反馈
          <button role="switch" aria-label="触觉震动反馈" aria-checked={state.hapticsEnabled}
            onClick={() => state.setSettings({ hapticsEnabled: !state.hapticsEnabled })}
            className="rounded-full bg-black/40 px-3 py-2 text-xs text-slate-300 aria-checked:bg-teal-300 aria-checked:text-teal-950">
            {state.hapticsEnabled ? '已开启' : '已关闭'}
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between font-bold">🔋 极简省电模式
          <button role="switch" aria-label="极简省电模式" aria-checked={state.lowPowerMode}
            onClick={() => state.setSettings({ lowPowerMode: !state.lowPowerMode })}
            className="rounded-full bg-black/40 px-3 py-2 text-xs text-slate-300 aria-checked:bg-teal-300 aria-checked:text-teal-950">
            {state.lowPowerMode ? '已开启' : '已关闭'}
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between font-bold">💾 立即手动存档
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => { state.save(); playSfx('coin'); }}
              className="rounded-full border border-teal-300/40 bg-teal-950/60 px-3 py-2 text-xs text-teal-200">
              写入本地
            </button>
            <button type="button" onClick={() => { downloadSaveFile(state); playSfx('coin'); }}
              title={(() => {
                const h = getSaveHealthSummary(state);
                return `导出日期命名 JSON 备份 · 存档校验：${h.valid ? '正常✓' : '待同步'} · 大小 ${h.sizeKb} KB`;
              })()}
              className="rounded-full border border-cyan-300/40 bg-cyan-950/60 px-3 py-2 text-xs text-cyan-200">
              📥 下载备份
            </button>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between font-bold">🤖 战地预设方案
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={state.applyIdleFarmingPreset}
              className="rounded-full border border-amber-300/50 bg-amber-950/50 px-3 py-2 text-xs text-amber-200">
              省电挂机
            </button>
            <button type="button" onClick={state.applyHighFxCombatPreset}
              className="rounded-full border border-cyan-300/50 bg-cyan-950/50 px-3 py-2 text-xs text-cyan-200">
              ⚡ 全特效爽战
            </button>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between font-bold">🔄 恢复默认视听设置
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={state.cycleTheme}
              className="rounded-full border border-violet-300/40 bg-violet-950/50 px-2.5 py-2 text-xs text-violet-200">
              🎨 换主题
            </button>
            <button type="button" onClick={state.cycleWallSkin}
              className="rounded-full border border-teal-300/40 bg-teal-950/50 px-2.5 py-2 text-xs text-teal-200">
              🏗️ 换涂装
            </button>
            <button type="button" onClick={state.resetVisualAudioSettings}
              className="rounded-full border border-slate-500/50 bg-slate-900/70 px-2.5 py-2 text-xs text-slate-200">
              重置
            </button>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between font-bold">下次直接进入战斗
          <button role="switch" aria-label="下次直接进入战斗" aria-checked={state.skipTitleSplash}
            onClick={() => state.setSettings({ skipTitleSplash: !state.skipTitleSplash })}
            className="rounded-full bg-black/40 px-3 py-2 text-xs text-slate-300 aria-checked:bg-teal-300 aria-checked:text-teal-950">
            {state.skipTitleSplash ? '已开启' : '已关闭'}
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between font-bold">战术副官播报
          <button role="switch" aria-label="战术副官播报" aria-checked={state.advisorEnabled}
            onClick={() => state.setSettings({ advisorEnabled: !state.advisorEnabled })}
            className="rounded-full bg-black/40 px-3 py-2 text-xs text-slate-300 aria-checked:bg-teal-300 aria-checked:text-teal-950">
            {state.advisorEnabled ? '已开启' : '已关闭'}
          </button>
        </div>
        <AutoPickSwitch state={state} />
        <div className="auto-pick">
          <div>🤖 自动强化 · 智能军需官<small>每 2.5 秒花金币强化一次，优先抢修危墙、招募英雄。</small></div>
          <AutoUpgradeSwitch state={state} />
        </div>
        <h3 className="mt-4 mb-2 font-bold">画质档位</h3>
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-black/35 p-1" role="group" aria-label="画质档位">
          {(['smooth', 'high'] as const).map(graphicsQuality => <button key={graphicsQuality} aria-pressed={state.graphicsQuality === graphicsQuality}
            className="rounded-md py-2 font-black text-slate-400 aria-pressed:bg-amber-200 aria-pressed:text-amber-950"
            onClick={() => state.setSettings({ graphicsQuality })}>{graphicsQuality === 'smooth' ? '流畅省电' : '华丽全开'}</button>)}
        </div>
        <h3 className="mt-4 mb-2 font-bold">💥 伤害跳字</h3>
        <div className="grid grid-cols-[1fr_1.4fr_1fr] gap-1 rounded-full bg-black/35 p-1" role="group" aria-label="伤害跳字">
          {DAMAGE_NUMBER_MODES.map(([damageNumberMode, label]) => <button type="button" key={damageNumberMode}
            aria-pressed={state.damageNumberMode === damageNumberMode} onClick={() => state.setSettings({ damageNumberMode })}
            className="rounded-full py-2 text-xs font-bold text-slate-300 aria-pressed:bg-amber-200 aria-pressed:text-amber-950">{label}</button>)}
        </div>
        <h3 className="mt-5 mb-2 border-t border-white/10 pt-4 font-bold">本机存档</h3>
        <div className="grid grid-cols-2 gap-2 text-teal-100">
          <button className={button} onClick={copySave}>导出存档 JSON</button>
          <button className={button} onClick={() => changeAction('import')}>导入存档 JSON</button>
        </div>
        {(action === 'import' || action === 'export') && <>
          <textarea key={action} className="mt-2 h-24 w-full resize-none select-text rounded-lg border border-white/20 bg-black/40 p-2 font-mono text-xs"
            aria-label="存档 JSON" placeholder="在此粘贴存档 JSON" readOnly={action === 'export'} value={json}
            onFocus={event => event.currentTarget.select()} onChange={event => { setJson(event.target.value); setMessage(''); }} />
          {action === 'import' && <button className={`${button} w-full text-amber-200 disabled:opacity-50`} disabled={!json.trim()}
            onClick={restore}>确认导入并覆盖当前进度</button>}
        </>}
        <p role="status" className="mt-2 text-center text-xs text-amber-200">{message}</p>
        {action === 'reset' || action === 'confirm' ? <div className="mt-3 rounded-xl border border-rose-400/40 bg-rose-950/40 p-3 text-rose-200">
          <p className="mb-2 text-xs">{action === 'reset' ? '将清除所有进度、成就和设置。是否继续？' : '最后确认：重置后无法撤销。'}</p>
          <div className="grid grid-cols-2 gap-2">
            <button className={button} onClick={() => changeAction(null)}>取消</button>
            {action === 'reset' ? <button className={button} onClick={() => changeAction('confirm')}>继续重置</button>
              : <button className="rounded-lg bg-rose-700 py-2 font-bold text-white" onClick={restore}>确认清空</button>}
          </div>
        </div> : <button className="mt-2 w-full py-2 text-xs font-bold text-rose-300" onClick={() => changeAction('reset')}>重置全部存档</button>}
        <footer className="mt-3 text-center text-[11px] tracking-wide text-slate-400">五雄末日高楼 {edition}</footer>
      </div>
    </dialog>
  </>;
}

function facilityEffect(id: FacilityId, level: number) {
  switch (id) {
    case 'teslaGrid': {
      const { interval, targets, damage, slowMs } = getFacilityStats(id, level);
      return { brief: `电击×${targets}`, detail: `每 ${interval} 秒电击 ${targets} 个目标，各造成 ${damage} 点伤害并减速 ${slowMs / 1000} 秒` };
    }
    case 'sentryTurret': {
      const { shotsPerSecond, damage } = getFacilityStats(id, level);
      return { brief: `${shotsPerSecond}发/秒`, detail: `每秒发射 ${shotsPerSecond} 发，每发基础伤害 ${damage} 点` };
    }
    case 'repairDrone': {
      const { interval, repairHp } = getFacilityStats(id, level);
      return { brief: `每${interval}s修+${repairHp}`, detail: `每 ${interval} 秒修复 ${repairHp} 点防线` };
    }
  }
}

function FacilityPanel({ state }: { state: TowerGameState }) {
  const nextFacility = cheapestFacilityUpgrade(state);
  const facSummary = getFacilitySummary(state.facilityLevels);
  return <section className="facility-panel" aria-labelledby="facility-title">
    <div className="col-span-full flex items-center justify-between gap-2">
      <div>
        <h2 id="facility-title">🏗️ 城防改装 <small className="font-mono text-[11px] font-bold text-slate-400">{facSummary.totalLevels}/{facSummary.maxTotalLevels}</small></h2>
        {facSummary.totalLevels > 0 && <div className="text-[10px] font-bold text-cyan-200/85">
          设施火力 {formatNum(facSummary.totalFacilityDps)} DPS · 自动修墙 {facSummary.repairPerMin} HP/分
        </div>}
      </div>
      <div className="flex items-center gap-1">
        <button type="button" className="defense-pill" disabled={!nextFacility}
          title={nextFacility ? `一键强化 ${nextFacility.def.name}（🪙${formatNum(nextFacility.cost)}）` : '金币不足或设施已满级'}
          onClick={() => { if (state.upgradeCheapestFacility()) playSfx('wall'); }}>
          ⚡ 改装{nextFacility ? ` 🪙${formatNum(nextFacility.cost)}` : ''}
        </button>
        {(() => {
          const allFac = previewUpgradeAllFacilities(state.facilityLevels, state.gold);
          return <button type="button" className="defense-pill" disabled={!nextFacility}
            title={allFac.upgrades > 0 ? `消耗 🪙${formatNum(allFac.goldCost)}，连升城防设施共 +${allFac.upgrades} 级` : '按最便宜优先一口气连升全部可负担的城防设施'}
            onClick={state.upgradeAllAffordableFacilities}>全升{allFac.upgrades > 0 ? ` (+${allFac.upgrades})` : ''}</button>;
        })()}
      </div>
    </div>
    {FACILITY_DEFS.map(def => {
      const level = state.facilityLevels[def.id];
      const maxed = level >= def.maxLevel;
      const cost = facilityUpgradeCost(def, level);
      const action = level ? '升级' : '解锁';
      const effect = facilityEffect(def.id, Math.max(1, level));
      const nextDelta = getFacilityUpgradeDelta(def.id, level);
      return <article key={def.id} data-active={level > 0} title={`${def.name} · ${effect.detail}${nextDelta ? ` · 下一级：${nextDelta}` : ''}`}>
        <h3>{def.icon} {def.shortName}</h3>
        <small>{level ? `Lv.${level}/${def.maxLevel}` : '未装配'}</small>
        <div aria-label={effect.detail}>{effect.brief}</div>
        <UpgradeButton disabled={maxed || state.gold < cost}
          title={nextDelta ? `升级效果：${nextDelta}` : '已达最高改装等级'}
          aria-label={maxed ? `${def.shortName}已满级` : `${action}${def.shortName}，${cost} 金币`}
          onClick={() => { if (state.upgradeFacility(def.id)) playSfx('wall'); }}>
          {maxed ? '已满级' : `${action} 🪙${formatNum(cost)}`}
        </UpgradeButton>
      </article>;
    })}
  </section>;
}

function DamageMeter({ state }: { state: TowerGameState }) {
  const damageLog = state.trialActive ? state.trialDamageLog : state.unitDamageLog;
  const squads = [
    ...UNIT_DEFS.filter(def => state.units[def.id].unlocked),
    ...FACILITY_DEFS.filter(def => def.id !== 'repairDrone' && state.facilityLevels[def.id] > 0)
      .map(def => ({ ...def, color: def.id === 'teslaGrid' ? '#67e8f9' : '#fbbf24' })),
    ...(damageLog.skill > 0 ? [{ id: 'skill', icon: '💥', shortName: '主动技能', color: '#fda4af' }] : []),
    ...(damageLog.ultimate > 0 ? [{ id: 'ultimate', icon: '⚡', shortName: '五雄合击', color: '#fde68a' }] : []),
  ];
  const total = squads.reduce((sum, def) => sum + (damageLog[def.id] ?? 0), 0);
  return <section id="damage-meter" aria-label="小队伤害占比" className="mb-2 rounded-xl border border-teal-300/25 bg-slate-950/70 px-3 py-2 text-xs">
    <div className="flex items-center justify-between font-bold text-teal-100">
      小队总伤害 · {formatNum(total)}
      {!state.trialActive && <button className="rounded-md bg-white/10 px-2 py-1 text-[11px]" onClick={state.resetDamageLog}>清零统计</button>}
    </div>
    {rankDamageSources(squads, damageLog).map((def, idx) => {
      const damage = damageLog[def.id] ?? 0;
      const share = total ? damage / total * 100 : 0;
      return <div key={def.id} className="mt-1.5 grid grid-cols-[auto_1fr_3rem_4.5rem] items-center gap-2 text-[11px] tabular-nums">
        <span className="flex items-center gap-1" style={{ color: def.color }}>
          {idx === 0 && damage > 0 && <span aria-label="当前MVP">👑</span>}
          {'heroId' in def ? <>
            <img src={heroPortrait(def.heroId)} alt="" className="size-5 rounded-full object-cover" />
            {def.name.split(' · ')[1]}
          </> : `${def.icon} ${def.shortName}`}
        </span>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full transition-[width]" style={{ background: def.color, width: `${share}%` }} />
        </div>
        <span className="text-right text-slate-300">{share.toFixed(1)}%</span>
        <b className="text-right" title={String(damage)}>{formatNum(damage)}</b>
      </div>;
    })}
  </section>;
}

const bossPhaseLabels = {
  idle: '', charging: '蓄力', surging: '突进', weakened: '💥 破招虚弱',
  roaring: '呼啸', meteor: '点击击碎', shielded: '护盾', shattered: '💥 破盾虚弱',
} satisfies Record<NonNullable<TowerGameState['bossHud']>['phase'], string>;

function BossCutIn({ chapter }: { chapter: number }) {
  const boss = BOSS_DEFS[chapter];
  return <div className="boss-cut-in pointer-events-none" role="status"
    onAnimationEnd={() => useTowerStore.setState({ bossCutIn: undefined })}>
    <img src={bossArt(boss.id)} alt="" />
    <div className="relative">
      <span className="bg-red-700 px-2 py-0.5 text-[2.8cqw] tracking-[.24em] text-white">首领降临</span>
      <strong className="my-1 block text-[6.5cqw] leading-tight text-amber-50">{boss.name}</strong>
      <span className="text-[3.2cqw] tracking-widest text-rose-200">{boss.subtitle}</span>
    </div>
  </div>;
}

function Codex({ state, weapons }: { state: TowerGameState; weapons: ReturnType<typeof getWeaponCodex> }) {
  const dossiers = useRef<HTMLElement>(null);
  const ready = state.encounteredMobs.length - state.claimedBestiaryIds.length;
  const overview = getCodexOverview(state);
  const anyCodexReady =
    weapons.tiers.some(t => t.claimable) ||
    BOSS_DEFS.some(({ id }) => canClaimBossCodex(state, id)) ||
    BESTIARY.some(({ id }) => canClaimBestiary(state, id));
  return <div className="mt-3 min-h-0 space-y-3 overflow-y-auto overscroll-contain">
    <div className="rounded-xl border border-cyan-300/25 bg-slate-950/70 p-2.5 text-xs">
      <div className="mb-1 flex items-center justify-between gap-2 font-black text-cyan-100">
        <span>📚 末日图鉴总收集</span>
        <div className="flex items-center gap-1.5">
          {anyCodexReady && <button type="button" className="defense-pill"
            onClick={() => { if (state.claimAllCodexRewards() > 0) playSfx('coin'); }}>⚡ 一键全领</button>}
          <span className="font-mono text-amber-200">{overview.totalCollected}/{overview.totalEntries} ({overview.percent}%)</span>
        </div>
      </div>
      <div className="mb-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-amber-300" style={{ width: `${overview.percent}%` }} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-slate-300">
        <span>⚔️ 武器 {overview.weapons.done}/{overview.weapons.total}</span>
        <span>👑 首领 {overview.bosses.done}/{overview.bosses.total}</span>
        <span>🧟 敌怪 {overview.mobs.done}/{overview.mobs.total}</span>
      </div>
      <div className="mt-1.5 text-[10px] font-bold text-amber-200/90">{getCodexNextActionHint(overview)}</div>
    </div>
    <WeaponCodex state={state} codex={weapons} />
    <div className="flex items-center justify-between gap-1 text-xs font-bold text-amber-100">
      {(() => {
        const bcs = getBossCodexSummary(state.bossDefeatCounts, state.claimedBossCodex);
        return <h3>章节首领 <small className="font-mono font-normal text-slate-300">({bcs.defeatedTypes}/{bcs.totalTypes} · 斩首{bcs.totalDefeats}次{bcs.remainingGems > 0 ? ` · 余💎${bcs.remainingGems}` : ''})</small></h3>;
      })()}
      <button className="rounded-lg border border-cyan-100/25 bg-cyan-950/50 px-2 py-2 text-cyan-100"
        onClick={() => dossiers.current?.scrollIntoView({ block: 'start' })}>
        🧟 敌怪档案{ready > 0 && <span className="text-amber-200"> · {ready} 份可领</span>} ↓
      </button>
    </div>
    {BOSS_DEFS.map(({ id, name, subtitle, lore, escorts }, index) => {
      const ability = getBossAbility(index);
      const count = state.bossDefeatCounts[id];
      const seen = state.encounteredBosses.includes(id);
      const claimed = state.claimedBossCodex.includes(id);
      return <article key={id} className="overflow-hidden rounded-xl border border-amber-100/20 bg-black/25 text-xs">
        <div className="relative">
          <img src={bossArt(id)} alt={name} width="630" height="420"
            className={`w-full ${count ? '' : seen ? 'brightness-65 saturate-50' : 'brightness-30 grayscale'}`} />
          <span className="absolute top-2 left-2 rounded bg-black/75 px-2 py-1 font-black text-amber-100">
            0{index + 1} ／ {count ? `击败 ${count} 次` : seen ? '已遭遇 · 击败 0 次' : '未遭遇 · 击败 0 次'}
          </span>
          <h3 className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black to-transparent px-3 pt-10 pb-2 font-bold text-rose-200">
            <strong className="text-base text-amber-50">{name}</strong> · {subtitle}
          </h3>
        </div>
        <div className="space-y-2 p-3 text-slate-300">
          <p>{lore}</p>
          <div className="space-y-1 rounded-lg bg-slate-950/60 p-2 leading-5">
            <p className="flex flex-wrap items-center justify-between gap-x-2">
              <b className="text-amber-200">{ability.icon} 首领技能 · {ability.name}</b>
              <span>冷却 {ability.cooldownMs / 1000} 秒</span>
            </p>
            <p>{ability.description}</p>
            <p className="text-cyan-100"><b className="text-cyan-300">应对：</b>{ability.counterplay}</p>
          </div>
          <p><b className="text-rose-300">50% 生命狂暴</b> · 移速提升 35%，召来{escorts}。</p>
          <button className="reward-label w-full" disabled={!canClaimBossCodex(state, id)}
            aria-label={`${name} 首杀图鉴奖励${claimed ? '已领取' : ` +${CODEX_REWARD} 钻石`}`}
            onClick={() => { if (state.claimBossCodex(id)) playSfx('coin'); }}>
            {claimed ? '✓ 首杀图鉴奖励已领取' : `${count ? '领取' : ''}首杀图鉴奖励 +${CODEX_REWARD} 💎`}
          </button>
        </div>
      </article>;
    })}
    <section ref={dossiers} aria-label="末日敌怪图鉴">
      {(() => {
        const bs = getBestiarySummary(state.encounteredMobs, state.claimedBestiaryIds);
        return <h3 className="mb-2 flex flex-wrap items-center justify-between gap-1 text-sm font-black text-amber-100">
          <span>🧟 末日敌怪图鉴</span>
          <span className="text-xs text-cyan-200">
            已遭遇 {bs.seenCount}/{bs.totalCount}
            {bs.remainingGems > 0 ? ` · 余奖 💎${bs.remainingGems}` : ' · ✓ 全领完'}
          </span>
        </h3>;
      })()}
      <div className="grid grid-cols-2 gap-2">
        {BESTIARY.map(({ id, name, role, sprite, tip }) => {
          const seen = state.encounteredMobs.includes(id);
          const claimed = state.claimedBestiaryIds.includes(id);
          const reward = claimed ? '✓ 档案已领取' : seen ? `领取 +${BESTIARY_REWARD} 💎` : '未遭遇';
          return <article key={id} className="mob-dossier" data-seen={seen} data-golden={id === 'golden'}>
            <div className="mob-portrait" aria-hidden="true" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}${sprite})` }} />
            <h4 className="font-black text-amber-50">{name}</h4>
            <span className="text-[11px] font-bold text-cyan-200">{role}</span>
            <p className="flex-1 text-left leading-relaxed text-slate-300">{tip}</p>
            <button className="reward-label w-full" disabled={!canClaimBestiary(state, id)} aria-label={`${name} · ${reward}`}
              onClick={() => { if (state.claimBestiary(id)) playSfx('coin'); }}>{reward}</button>
          </article>;
        })}
      </div>
    </section>
  </div>;
}

function DailyBounties({ state }: { state: TowerGameState }) {
  const chestReady = canClaimBountyChest(state);
  const bountySummary = getDailyBountySummary(state);
  const anyBountyReady =
    chestReady ||
    BOUNTIES.some(def => canClaimBounty(state, def.id)) ||
    canClaimBossBounty(state, localDateKey());
  return <div className="space-y-2 overflow-y-auto overscroll-contain pt-3">
    <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
      <span>
        每日 0 点重置 · 已领 <b className="text-amber-200">{bountySummary.claimedCount}/{bountySummary.totalCount}</b>
        {bountySummary.remainingGems > 0
          ? <> · 余奖 <b className="text-cyan-200">💎{bountySummary.remainingGems}</b>{bountySummary.remainingShards > 0 && <b className="text-amber-200"> ◆{bountySummary.remainingShards}</b>}</>
          : ' · 🏆 今日悬赏已全部领完！'}
      </span>
      {anyBountyReady && <button type="button" className="defense-pill"
        onClick={() => { if (state.claimAllDailyBounties() > 0) playSfx('coin'); }}>⚡ 领全悬赏</button>}
    </div>
    {BOUNTIES.map(def => {
      const progress = state.dailyBountyProgress[def.id];
      const claimed = state.claimedBounties.includes(def.id);
      const ready = canClaimBounty(state, def.id);
      return <div key={def.id} className="achievement" data-ready={ready}>
        <div className="min-w-0 flex-1">
          <div className="flex justify-between font-bold text-amber-100">{def.name}
            <span className="font-mono text-slate-300">{progress}/{def.target}</span>
          </div>
          <div className="my-1 text-[11px] text-slate-300">{def.description}</div>
          <div className="mb-1 h-1 overflow-hidden rounded-full bg-black/50">
            <div className="h-full bg-amber-300" style={{ width: `${progress / def.target * 100}%` }} />
          </div>
          <span className="text-amber-200">{def.gold > 0 && `🪙 +${def.gold}　`}</span>
          <span className="text-violet-200">💎 +{def.gems}</span>
        </div>
        <button className="reward-label w-16" disabled={!ready} aria-label={`${def.name} ${claimed ? '已领取' : '领取'}`}
          onClick={() => { if (state.claimBounty(def.id)) playSfx('coin'); }}>
          {claimed ? '已领取' : ready ? '领取' : '进行中'}
        </button>
      </div>;
    })}
    <div className="achievement" data-ready={chestReady}>
      <img className="size-8" src={`${import.meta.env.BASE_URL}assets/icons/event_gift.png`} alt="" />
      <div className="min-w-0 flex-1">
        <strong className="text-amber-200">每日悬赏终极宝箱</strong>
        <div className="my-1 text-[11px] text-slate-300">{getBountyChestCountdown(state).label}</div>
        遗物碎片 +{BOUNTY_CHEST.relicShards}　💎 +{BOUNTY_CHEST.gems}
      </div>
      <button className="reward-label w-16" disabled={!chestReady} onClick={() => { if (state.claimBountyChest()) playSfx('level'); }}>
        {state.claimedBountyChest ? '已开启' : chestReady ? '开宝箱' : '未解锁'}
      </button>
    </div>
    {(() => {
      const today = localDateKey();
      const bountyStatus = getDailyBossBountyStatus(state, today);
      const { status, target, kills, stagesUntilUnlock } = bountyStatus;
      const ready = status === 'ready';
      return <div className="achievement" data-ready={ready} title={formatBossBountySummary(bountyStatus)}>
        <span className="grid size-8 place-items-center rounded-lg bg-rose-950/80 text-base">🎯</span>
        <div className="min-w-0 flex-1">
          <div className="flex justify-between font-bold text-rose-200">{target.codename}
            <span className="font-mono text-slate-300">{Math.min(1, kills)}/1</span>
          </div>
          <div className="my-1 text-[11px] text-slate-300">击败【{target.bossName}】({target.stageLabel}) · {target.tip}</div>
          <span className="text-violet-200">💎 +{target.rewardGems}</span>　<span className="text-amber-200">◆ +{target.rewardShards}</span>　<span className="text-teal-200">💎 T2无瑕宝石 ×1</span>
        </div>
        {status === 'hunt' ? <button className="reward-label w-16" onClick={() => state.teleport(target.stageIndex)}>前往讨伐</button>
          : <button className="reward-label w-16" disabled={!ready} onClick={() => state.claimBossBounty()}>
            {status === 'claimed' ? '已领取' : ready ? '领取' : `差${stagesUntilUnlock}关`}
          </button>}
      </div>;
    })()}
    {(() => {
      const progress = getDailyChecklistProgress(state, localDateKey());
      return <div className="rounded-xl border border-cyan-300/25 bg-slate-950/70 p-2.5 text-xs">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 font-black text-cyan-200">
          <span>
            📋 今日必做清单 ({progress.doneCount}/{progress.totalCount} · {progress.allDone ? '✓ 全清' : `${progress.percent}%`})
          </span>
          <div className="flex items-center gap-1">
            <button type="button" className="defense-pill" disabled={progress.allDone || !!state.offline || !!state.trialCampaign}
              title="一键领补给、抽免费转盘、扫黑市金币货（绝不消耗钻石）"
              onClick={state.runDailyRoutine}>⚡ 一键办日课</button>
            <button type="button" className="defense-pill" disabled={!!state.offline || !!state.trialCampaign}
              title="一键办日课 + 一键全线战力拉满（零钻损耗）"
              onClick={state.runDailyAndOptimize}>🚀 开机全托管</button>
          </div>
        </div>
        <div className="mb-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800" aria-hidden="true">
          <div className={'h-full rounded-full transition-all ' + (progress.allDone ? 'bg-teal-400' : 'bg-cyan-400')}
            style={{ width: `${progress.percent}%` }} />
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {progress.items.map(item => <div key={item.id}
            className={'rounded-lg border px-2 py-1 text-[11px] font-bold ' + (item.done
              ? 'border-teal-300/30 bg-teal-950/40 text-teal-200'
              : 'border-amber-300/30 bg-amber-950/30 text-amber-100')}>
            {item.icon} {item.label} · {item.done ? '✓' : '待办'}
          </div>)}
        </div>
      </div>;
    })()}
  </div>;
}

function BattlePass({ state, ready }: { state: TowerGameState; ready: PassTier[] }) {
  const { level, currentXp, nextXp, maxLevel } = getPassProgress(state.passXp);
  const capped = level === maxLevel;
  const bagFull = state.weaponInventory.length >= WEAPON_CAPACITY;
  const canCollect = ready.some(reward => !reward.weapon || !bagFull);
  const passSummary = getBattlePassSummary(state.claimedPassTiers);
  const passGap = getPassMaxLevelGap(state.passXp);
  return <section aria-label="战地通行证" className="flex min-h-0 flex-col gap-2 pt-3 text-xs tabular-nums">
    <header className="shrink-0 rounded-xl border border-amber-200/30 bg-gradient-to-br from-amber-900/50 to-slate-950/70 p-2.5">
      <div className="flex items-center justify-between gap-1 whitespace-nowrap">
        <h3 className="text-sm font-black text-amber-100">🎖️ 战地通行证</h3>
        {ready.length > 0 ? <button className="reward-label" disabled={!canCollect} onClick={state.claimAllPassTiers}>⚡ 一键全领</button>
          : <span className="py-1.5 text-amber-200">{capped ? '全部已领取' : '全程免费'}</span>}
      </div>
      <div className="mt-1 flex items-baseline justify-between font-bold text-amber-200" aria-live="polite">
        <strong className="text-base">Lv.{level} <small className="text-slate-300">/ {maxLevel}</small></strong>
        <span title={passGap.isMax ? '战地通行证已达满级' : `距满级还差 ${passGap.xpToMax} XP（约 ${passGap.clearsEquivalent} 场通关或 ${passGap.trialsEquivalent} 场试炼）`}>
          {capped ? `${state.passXp} XP · 已满级` : `${currentXp} / ${nextXp} XP · 距满级 ${passGap.xpToMax} XP`}
        </span>
      </div>
      <div className="my-1.5 h-2 overflow-hidden rounded-full bg-black/60" role="progressbar" aria-label="战令经验"
        aria-valuemin={0} aria-valuemax={nextXp} aria-valuenow={capped ? nextXp : currentXp}>
        <div className="h-full bg-gradient-to-r from-orange-500 to-yellow-200" style={{ width: `${capped ? 100 : currentXp / nextXp * 100}%` }} />
      </div>
      <p className="text-[11px] leading-4 text-slate-300">击杀 +{PASS_XP.normal} · 精英 +{PASS_XP.elite} · 首领 +{PASS_XP.boss} XP<br />
        通关 +{PASS_XP.clear} · 领取悬赏 +{PASS_XP.bounty} · 完成试炼 +{PASS_XP.trial} XP</p>
      <p className="mt-1 text-[11px] font-bold text-cyan-200/90">
        {passSummary.claimedCount >= passSummary.totalTiers
          ? '🏆 全部 20 档战令奖励已领取完毕！'
          : `已领 ${passSummary.claimedCount}/${passSummary.totalTiers} 档 · 余奖 💎${passSummary.remainingGems} · ◆${passSummary.remainingShards} · 武器箱×${passSummary.remainingWeapons}`}
      </p>
      {bagFull && ready.some(reward => reward.weapon) && <p className="mt-1 text-amber-200" role="status">背包已满，武器箱保留至腾出空位。</p>}
    </header>
    <ol className="min-h-0 space-y-1.5 overflow-y-auto overscroll-contain" aria-label="战令奖励">
      {BATTLE_PASS_TIERS.map(reward => {
        const { tier, weapon, gold, gems, shards } = reward;
        const claimed = state.claimedPassTiers.includes(tier);
        const unlocked = tier <= level;
        const full = weapon && bagFull;
        const label = claimed ? '已领取' : !unlocked ? '未解锁' : full ? '背包满' : '领取';
        return <li key={tier} className="pass-tier" data-milestone={tier % 5 === 0} data-claimed={claimed}>
          <b className="text-center text-amber-100">Lv.{tier}</b>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-bold">
            {tier === maxLevel && <strong className="w-full text-amber-300">终极大奖</strong>}
            {weapon && <span style={{ color: WEAPON_RARITIES[weapon].color }}>{weapon === 'legendary' ? '必出传奇专属武器箱' : `${WEAPON_RARITIES[weapon].label}+武器箱`}</span>}
            {shards && <span className="text-cyan-200">遗物碎片 ×{shards}</span>}
            {gold && <span className="text-yellow-200">🪙 +{gold}</span>}
            {gems && <span className="text-violet-200">💎 +{gems}</span>}
          </div>
          <button className="reward-label" aria-label={`战令 Lv.${tier} ${label}`} disabled={claimed || !unlocked || !!full}
            onClick={() => state.claimPassTier(tier)}>{label}</button>
        </li>;
      })}
    </ol>
  </section>;
}

function WeaponCodex({ state, codex }: { state: TowerGameState; codex: ReturnType<typeof getWeaponCodex> }) {
  const { collected, total, critPercent, tiers } = codex;
  return <section className="weapon-codex space-y-2 text-xs tabular-nums" aria-label="专属武器图鉴">
    <div className="rounded-xl border border-amber-200/25 bg-gradient-to-br from-amber-900/40 to-slate-950/70 p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-1 font-black" aria-live="polite">
        <h3 className="text-sm text-amber-100">⚔️ 专属武器图鉴 ({collected}/{total})</h3>
        <strong className="text-cyan-200">暴击率 +{critPercent}%</strong>
      </div>
      {(() => {
        const ng = getNextWeaponCodexGoal(codex);
        const pool = getWeaponCodexRewardPool(state.claimedWeaponCodexTiers);
        return <div className="mt-1 space-y-0.5 text-[11px] font-bold">
          <p className="text-cyan-200/90">
            全队暴击率 +{pool.currentCritPct}%/{pool.maxCritPct}%
            {pool.remainingGems > 0 || pool.remainingShards > 0
              ? ` · 剩余奖池 ${pool.remainingGems}💎${pool.remainingShards > 0 ? `+${pool.remainingShards}◆` : ''}`
              : ' · ✓ 全档制霸'}
          </p>
          <p className="text-amber-200/90">
            {!ng
              ? '🏆 全图鉴 20 件专属武器奖励已领完！'
              : ng.ready
                ? `🎁 ${ng.targetCount} 件档已达成，立即领取 +2% 暴击率与 💎${ng.gems}！`
                : `🎯 距下一档 ${ng.targetCount} 件（+2% 暴击 · 💎${ng.gems}）还差 ${ng.missingCount} 件`}
          </p>
        </div>;
      })()}
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/50" role="progressbar" aria-label="武器收集进度" aria-valuenow={collected} aria-valuemax={total}>
        <div className="h-full bg-gradient-to-r from-amber-600 to-amber-200" style={{ width: `${100 * collected / total}%` }} />
      </div>
      <p className="mt-2 text-[11px] text-slate-300">分解后保留记录 · 每档永久 +2% 全队暴击率</p>
    </div>
    <div className="grid grid-cols-4 gap-1" aria-label="收集奖励">
      {tiers.map(({ count, gems, shards, claimed, claimable }) => {
        const status = claimed ? '已领取' : claimable ? '领取' : '未解锁';
        return <button className="codex-tier" key={count} data-claimed={claimed} disabled={!claimable}
          aria-label={`武器图鉴 ${count} 件 ${status}，${gems} 钻石${shards ? `，${shards} 遗物碎片` : ''}`}
          onClick={() => { if (state.claimWeaponCodexTier(count)) playSfx('coin'); }}>
          <b>{count} 件</b><span>💎{gems}</span><strong>{status}</strong>
        </button>;
      })}
    </div>
    <p className="text-center text-[11px] font-bold text-cyan-200">集齐 {total} 件额外获得 {tiers[tiers.length - 1].shards} 遗物碎片</p>
    <table className="codex-grid" aria-label="英雄专属武器收集情况">
      <thead><tr>
        <th scope="col" className="text-slate-400">英雄</th>
        {weaponRarities.map(rarity => <th key={rarity} scope="col" style={{ color: WEAPON_RARITIES[rarity].color }}>{WEAPON_RARITIES[rarity].label}</th>)}
      </tr></thead>
      <tbody>{weaponHeroes.map(heroId => <tr key={heroId}>
        <th scope="row" className="text-slate-200">
          <img src={heroPortrait(heroId)} alt="" className="mx-auto size-6 rounded-md object-cover" />
          {heroNames[heroId]}
        </th>
        {weaponRarities.map(rarity => {
          const key = weaponKey(heroId, rarity);
          const discovered = state.discoveredWeaponKeys.includes(key);
          return <td key={key} data-discovered={discovered} style={{ color: discovered ? WEAPON_RARITIES[rarity].color : undefined }}>
            <span className="sr-only">{discovered ? '已收集' : '未收集'}：</span>{weaponName(heroId, rarity)}
          </td>;
        })}
      </tr>)}</tbody>
    </table>
  </section>;
}

const activityLabels = { '7日补给': '补给', '每日悬赏': '悬赏', '战令': '战令', '永久成就': '成就', '图鉴百科': '图鉴', '收藏大师': '收藏' };
const activityPages = Object.keys(activityLabels) as (keyof typeof activityLabels)[];

function Armory({ state, today }: { state: TowerGameState; today: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [page, setPage] = useState<typeof activityPages[number] | null>(null);
  const supplyReady = canClaimSupply(state, today);
  const achievements = ACHIEVEMENT_DEFS.map((def) => {
    const claimed = state.claimedAchievements.includes(def.id);
    const progress = claimed ? def.target : achievementProgress(state, def);
    return { def, progress, claimed, ready: !claimed && progress >= def.target };
  });
  const achievementReady = achievements.some((item) => item.ready);
  const weaponCodex = getWeaponCodex(state);
  const codexReady = weaponCodex.tiers.some(tier => tier.claimable) || BOSS_DEFS.some(({ id }) => canClaimBossCodex(state, id))
    || BESTIARY.some(({ id }) => canClaimBestiary(state, id));
  const bountyReady = canClaimBountyChest(state) || canClaimBossBounty(state, today) || BOUNTIES.some(({ id }) => canClaimBounty(state, id));
  const passReady = getClaimablePassTiers(state.passXp, state.claimedPassTiers);
  const mastery = getCollectionMastery(state);
  const readyPages = {
    '7日补给': supplyReady, '每日悬赏': bountyReady, '永久成就': achievementReady, '图鉴百科': codexReady,
    '收藏大师': mastery.tiers.some(tier => tier.claimable), '战令': passReady.length > 0,
  };
  const bonus = Math.round((achievementMultiplier(state.claimedAchievements) - 1) * 100);
  const totalClaimableCount = getActivityPlan(state, today).claimedCount;
  const badgeText = formatRewardBadge(totalClaimableCount);
  return <>
    <button className="armory-badge" aria-haspopup="dialog"
      title={totalClaimableCount > 0 ? `当前有 ${totalClaimableCount} 项军备活动奖励可领取` : '打开军备活动中心'}
      onClick={() => {
        setPage(codexReady ? '图鉴百科' : activityPages.find(name => readyPages[name]) ?? '7日补给');
        dialog.current?.showModal();
      }}>
      <img src={`${import.meta.env.BASE_URL}assets/icons/event_gift.png`} alt="" className="size-8 [image-rendering:pixelated]" /> 军备活动
      {badgeText && <span className="reward-dot flex items-center justify-center px-1 text-[9px] leading-none font-black text-white">
        {badgeText}<span className="sr-only">项奖励可领</span>
      </span>}
    </button>
    <dialog ref={dialog} className="armory" aria-labelledby="armory-title" onClose={() => setPage(null)}
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="flex max-h-[88dvh] flex-col p-4">
        <button className="absolute top-3 right-3 size-8 rounded-full border border-amber-200/30 bg-black/30 text-xl text-amber-100"
          aria-label="关闭军备活动" onClick={() => dialog.current?.close()}>×</button>
        <header className="flex min-h-8 shrink-0 flex-wrap items-center justify-center gap-2">
          <h2 id="armory-title" className="text-center text-xl font-black tracking-widest text-amber-100">军备活动</h2>
          {totalClaimableCount > 0 && <button className="activity-claim-all"
            title="一键领取全部活动、图鉴、成就、悬赏、荣誉勋章与漫画钻奖"
            onClick={() => {
              if (state.claimAllEverything().totalClaimed) dialog.current?.close();
            }}>⚡ 一键全领 ({totalClaimableCount})</button>}
        </header>
        <div className="mt-1 mb-3 text-center text-xs font-bold text-amber-300" aria-live="polite">
          永久全队攻击 · 成就 +{bonus}% <span className="text-cyan-200">· 收藏 +{mastery.attackPercent}%</span>
        </div>
        <div className="activity-tabs grid shrink-0 grid-cols-6 gap-1 rounded-lg bg-black/35 p-1" role="group" aria-label="活动分类">
          {activityPages.map(name => <button key={name} aria-pressed={page === name} aria-label={name}
            className="relative min-h-10 rounded-md text-xs font-black whitespace-nowrap text-slate-400 aria-pressed:bg-amber-200 aria-pressed:text-amber-950"
            onClick={() => setPage(name)}>{activityLabels[name]}
            {readyPages[name] && <span className="reward-dot" />}
          </button>)}
        </div>
        {page === '每日悬赏' && <DailyBounties state={state} />}
        {page === '战令' && <BattlePass state={state} ready={passReady} />}
        {page === '图鉴百科' && <Codex state={state} weapons={weaponCodex} />}
        {page === '收藏大师' && <section className="min-h-0 space-y-3 overflow-y-auto overscroll-contain pt-3 tabular-nums" aria-label="图鉴收藏大师">
          <div className="rounded-xl border border-cyan-200/25 bg-gradient-to-br from-cyan-900/50 to-slate-950/70 p-3">
            <div className="flex items-baseline justify-between">
              <h3 className="text-sm font-black text-cyan-100">🏆 图鉴收藏大师 <span className="text-xs text-slate-300">{mastery.collected}/{mastery.total}</span></h3>
              <strong className="text-xl text-cyan-200">{mastery.percent}%</strong>
            </div>
            <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-black/50" role="progressbar" aria-label="图鉴收藏进度" aria-valuenow={mastery.percent}>
              <div className="h-full bg-gradient-to-r from-teal-500 to-cyan-200" style={{ width: `${mastery.percent}%` }} />
              {mastery.tiers.map(tier => <span key={tier.percent} className="absolute inset-y-0 w-0.5 bg-slate-950/70" style={{ left: `${tier.percent}%` }} />)}
            </div>
            <dl className="mt-3 grid grid-cols-3 gap-1.5 text-xs text-slate-300">
              {mastery.pillars.map(item => <div key={item.name} className="flex justify-between rounded bg-black/25 p-1.5">
                <dt>{item.name}</dt><dd className={item.collected === item.total ? 'text-amber-200' : 'text-cyan-100'}>{item.collected}/{item.total}</dd>
              </div>)}
            </dl>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
            <span>每档永久提升 <strong className="text-amber-200">5% 全队攻击力</strong> · 最高 +25%</span>
            {mastery.tiers.some(t => t.claimable) && <button type="button" className="defense-pill"
              onClick={() => { if (state.claimAllMasteryTiers() > 0) playSfx('coin'); }}>⚡ 一键全领</button>}
          </div>
          {(() => {
            const ng = getNextMasteryGoal(mastery);
            const pool = getMasteryRewardPoolSummary(state.claimedMasteryTiers);
            return <div className="space-y-0.5 text-center text-[11px] font-bold">
              <p className="text-amber-200/90">
                全队攻击 +{pool.currentAttackPercent}%/{pool.maxAttackPercent}%
                {pool.remainingGems > 0 || pool.remainingShards > 0
                  ? ` · 剩余奖池 ${pool.remainingGems}💎${pool.remainingShards > 0 ? `+${pool.remainingShards}◆` : ''}`
                  : ' · ✓ 全档制霸'}
              </p>
              <p className="text-cyan-200/90">
                {!ng
                  ? '🏆 全部收藏大师档位已领完！'
                  : ng.ready
                    ? `🎁 ${ng.targetPercent}% 档位已达成，立即领取 +5% 攻击与 💎${ng.gems}！`
                    : `🎯 距下一档 ${ng.targetPercent}%（+5% 攻击 · 💎${ng.gems}）还差 ${ng.itemsNeeded} 项收藏`}
              </p>
            </div>;
          })()}
          <div className="grid grid-cols-5 gap-1 text-xs font-bold">
            {mastery.tiers.map(({ percent, gems, shards, claimed, claimable }) => {
              const status = claimed ? '已领取' : claimable ? '领取' : '未解锁';
              return <button key={percent} disabled={!claimable} aria-label={`收藏大师 ${percent}% ${status}，${gems} 钻石${shards ? `，${shards} 遗物碎片` : ''}`}
                className={`flex flex-col items-center gap-2 rounded-lg border py-2 ${claimed ? 'border-teal-300/30 bg-teal-900/25 text-teal-200' :
                  claimable ? 'border-amber-300 bg-amber-900/40 text-amber-100' : 'border-white/10 bg-black/20 text-slate-400'}`}
                onClick={() => { if (state.claimMasteryTier(percent)) playSfx('coin'); }}>
                <strong className="text-sm">{percent}%</strong>
                <span className="text-cyan-100">💎{gems}</span>
                <span className={claimable ? 'rounded bg-amber-300 px-2 py-1 text-amber-950' : 'py-1'}>{status}</span>
              </button>;
            })}
          </div>
          <p className="text-center text-xs text-amber-200">集齐全部图鉴，100% 档额外获得 1 枚遗物碎片</p>
        </section>}
        {page === '7日补给' && <div className="overflow-y-auto">
          {(() => {
            const sup = getSevenDaySupplySummary(state.claimedSupplyDays);
            return <p className="my-3 text-center text-xs text-slate-300">
              每日可领一次 · 漏签不重置 · 已领 <b className="text-amber-200">{sup.claimedDays}/{sup.totalDays}</b>
              {sup.completed ? ' · 🏆 全部领完！' : <> · 余奖 <b className="text-amber-200">🪙{formatNum(sup.remainingGold)}</b> <b className="text-cyan-200">💎{sup.remainingGems}</b></>}
            </p>;
          })()}
          <div className="grid grid-cols-3 gap-2">
            {DAILY_SUPPLY_DAYS.map((reward, index) => {
              const claimed = index < state.claimedSupplyDays;
              const next = index === state.claimedSupplyDays;
              const ready = next && supplyReady;
              return <button key={index} className="supply-crate" data-claimed={claimed} disabled={!ready}
                onClick={() => { if (state.claimSupply()) { playSfx('coin'); dialog.current?.close(); } }}>
                <strong className="text-amber-100">第 {index + 1} 天</strong>
                <span className="text-amber-300">🪙 {reward.gold}</span>
                <span className="text-violet-200">💎 {reward.gems}</span>
                <span className="reward-label">{claimed ? '✓ 已领取' : ready ? '立即领取' : next ? '明日可领' : '未解锁'}</span>
              </button>;
            })}
          </div>
        </div>}
        {page === '永久成就' && <>
          <div className="my-3 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
            <span>每项 +3% 攻击（当前 <b className="text-amber-200">+{bonus}%</b>）· 已领 {state.claimedAchievements.length}/{achievements.length} · 剩余 <b className="text-cyan-200">💎{remainingAchievementGems(state.claimedAchievements)}</b></span>
            {achievementReady && <button type="button" className="defense-pill"
              onClick={() => { if (state.claimAllAchievements() > 0) playSfx('coin'); }}>⚡ 一键全领</button>}
            {(() => {
              const closest = getClosestAchievementGoal(achievements);
              return closest && <span className="w-full text-center text-[11px] font-bold text-amber-200/90">
                🎯 最接近达成：「{closest.def.name}」({closest.percent}% · 差 {closest.remaining})
              </span>;
            })()}
          </div>
          <div className="space-y-2 overflow-y-auto overscroll-contain">
            {sortAchievementsByPriority(achievements).map(({ def, progress, claimed, ready }) => {
              const offset = def.metric === 'highestStageIndex' ? 1 : 0;
              const unlocked = claimed || ready;
              const badge = unlocked ? def.badge.unlocked : def.badge.locked;
              return <div key={def.id} className="achievement" data-ready={ready}>
                <img src={`${import.meta.env.BASE_URL}assets/ash/achievements/${badge}`} alt={unlocked ? '已解锁' : '未解锁'}
                  className="size-10 shrink-0 object-contain" />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between text-xs font-black text-amber-100">{def.name}
                    <span className="font-mono text-slate-300">{Math.min(progress, def.target) + offset}/{def.target + offset}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-300">{def.description}</p>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-black/60">
                    <div className="h-full bg-amber-300" style={{ width: `${Math.min(1, (progress + offset) / (def.target + offset)) * 100}%` }} />
                  </div>
                </div>
                <button className="reward-label w-20" disabled={!ready} aria-label={`${def.name} ${claimed ? '已领取' : `领取 ${def.gems} 钻石`}`}
                  onClick={() => { if (state.claimAchievement(def.id)) playSfx('coin'); }}>
                  {claimed ? '✓ 已领取' : `${ready ? '领取 ' : ''}💎 ${def.gems}`}
                </button>
              </div>;
            })}
          </div>
        </>}
      </div>
    </dialog>
  </>;
}

const rarityNames = { common: '普通', rare: '稀有', epic: '史诗' };

function ChipInventory({ state }: { state: TowerGameState }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const topChip = getTopStackedChip(state.activeChips);
  return <>
    <button className="defense-pill" aria-haspopup="dialog"
      title={topChip ? `本局已装载 ${state.activeChips.length} 枚芯片 · 核心叠层：${topChip.chip.icon} ${topChip.chip.name} ×${topChip.count}` : '通关波次后三选一获取单局战术芯片'}
      onClick={() => dialog.current?.showModal()}>
      <span className="defense-icon">🧬 </span>芯片 <span className="defense-count">×{state.activeChips.length}</span>
    </button>
    <dialog ref={dialog} className="armory tactical-dialog" aria-labelledby="chips-title"
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <section>
        <button className="tactical-close" aria-label="关闭芯片列表" onClick={() => dialog.current?.close()}>×</button>
        <h2 id="chips-title">本局战术芯片 · ×{state.activeChips.length}</h2>
        <p>同名效果合计 · 重整或切换防区后清空</p>
        {!state.activeChips.length && <div className="chip-empty">通关常规防区或每守住 3 波无尽尸潮，<br />即可从空投中挑选一枚芯片。</div>}
        {TACTICAL_CHIPS.map(chip => {
          const count = state.activeChips.filter(id => id === chip.id).length;
          return count ? <div key={chip.id} className="chip-row" data-rarity={chip.rarity}>
            <span>{chip.icon}</span><div><b>{chip.name} ×{count}</b><small>{chipSummary(chip.id, count)}</small></div>
          </div> : null;
        })}
        <AutoPickSwitch state={state} />
      </section>
    </dialog>
  </>;
}

function ChipChoices({ state }: { state: TowerGameState }) {
  const recommendedId = state.chipOptions.length ? pickBestChip(state.chipOptions) : null;
  return <>
    <h2 id="battle-title">空投战术芯片 · 三选一</h2>
    <p>战斗已暂停 · 选择一枚芯片，立即投入战斗</p>
    {state.chipOptions.map(id => {
      const chip = chipById(id);
      const count = state.activeChips.filter(active => active === id).length;
      return <button key={id} className="chip-row" data-rarity={chip.rarity} onClick={() => state.pickChip(id)}>
        <span>{chip.icon}</span>
        <div><b>{chip.name}</b><em>{rarityNames[chip.rarity]}</em>{id === recommendedId && <strong>⭐ 推荐</strong>}{count > 0 && <strong>已有 ×{count}</strong>}
          <small>{chip.description}</small></div>
      </button>;
    })}
    <AutoPickSwitch state={state} />
  </>;
}

function MvpStrip({ damageLog }: { damageLog: Record<string, number> }) {
  const mvp = calculateMvp(damageLog);
  return <div className="mvp-strip">
    {mvp && <img src={heroPortrait(mvp.heroId)} alt={mvp.name} />}
    <div><small>本局 MVP 英雄</small><b>{mvp?.name ?? '暂无小队伤害记录'}</b></div>
    {mvp && <div className="ml-auto text-right"><small>伤害占比</small><b>{mvp.share}%</b></div>}
  </div>;
}

function closeGameDialogs() {
  document.querySelectorAll<HTMLDialogElement>('.game-shell dialog[open]').forEach(dialog => dialog.close());
}

function TrialSettlement({ state, result }: { state: TowerGameState; result: TrialResult }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const modal = dialog.current!;
    closeGameDialogs();
    modal.showModal();
    return () => modal.close();
  }, []);
  const rewards = TRIAL_MILESTONES.filter(tier => result.newlyUnlockedIds.includes(tier.id));
  return <dialog ref={dialog} className="armory tactical-dialog trial-settlement" aria-labelledby="trial-title"
    onCancel={event => { event.preventDefault(); state.exitDpsTrial(); }}>
    <section>
      <header className="flex items-center gap-2">
        <img className="size-14 shrink-0" src={`${import.meta.env.BASE_URL}assets/ash/advisor/whale_excited.png`} alt="鲸鱼补给官" />
        <div>
          <h2 id="trial-title">🎯 火力试炼结算</h2>
          <small className="text-slate-300">{DPS_TRIAL_DURATION_SEC}秒靶场 · 末日钢铁靶魔</small>
        </div>
      </header>
      <div className="trial-score">
        <div>总伤害 {result.isNewRecord && <strong className="text-amber-200">🏆 新纪录</strong>}</div>
        <strong className="trial-grade">评级 {result.rating}</strong>
        <b className="col-span-2 text-2xl text-white">{result.damage.toLocaleString()}</b>
      </div>
      <dl className="battle-results">
        <div><dt>平均 DPS</dt><dd>{formatNum(result.damage / DPS_TRIAL_DURATION_SEC)}</dd></div>
        <div><dt>峰值 DPS</dt><dd>{formatNum(result.peakDps)}</dd></div>
      </dl>
      <MvpStrip damageLog={state.trialDamageLog} />
      <div className="my-4 text-center text-xs leading-5 text-slate-300">
        {rewards.length ? <>
          <div>首次达成 · {rewards.map(tier => tier.name).join('、')}</div>
          <strong className="text-sm text-amber-200">奖励已到账　+{result.gemsEarned} 💎
            {result.shardsEarned > 0 && ` · +${result.shardsEarned} 遗物碎片`}
          </strong>
        </> : '本次未解锁新奖励 · 每档限领一次'}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button className="trial-action" onClick={() => state.startDpsTrial()}>🔄 再试一次</button>
        <button className="rounded-lg border border-cyan-200/40 text-sm font-bold text-cyan-100" onClick={() => state.exitDpsTrial()}>⬅ 返回防区</button>
      </div>
    </section>
  </dialog>;
}

function DefeatDebrief({ state, stageName }: { state: TowerGameState; stageName: string }) {
  return <>
    <h2 id="battle-title">防线失守 · 战地复盘</h2>
    <p>本局战绩　/　{stageName}{!state.endlessWave && ` · 第 ${state.waveIndex + 1} 波`}</p>
    <MvpStrip damageLog={state.runDamageLog} />
    <dl className="battle-results">
      <div><dt>本局击杀</dt><dd>{formatNum(state.runKills)}</dd></div>
      <div><dt>击败首领</dt><dd>{state.runBossKills}</dd></div>
      <div><dt>装配芯片</dt><dd>{state.activeChips.length}</dd></div>
    </dl>
    <div className="mb-2 rounded-lg border border-cyan-300/25 bg-cyan-950/30 px-2.5 py-1.5 text-xs font-bold text-cyan-100">
      {getDefeatHighlight({
        runKills: state.runKills,
        runBossKills: state.runBossKills,
        endlessWave: state.endlessWave,
        mvp: calculateMvp(state.runDamageLog),
      })}
    </div>
    <div className="battle-advice"><b>智能战术建议</b>{getDefeatAdvice(state)}</div>
    <button className="rally" onClick={state.optimizeAndRetry}>🚀 一键拉满后重战</button>
    <button className="mt-2 w-full rounded-lg border border-amber-200/35 bg-black/40 py-2 text-xs font-bold text-amber-100"
      onClick={state.restartGame}>仅重整再战</button>
    {!!state.endlessWave && <button className="mt-3 w-full py-1 text-sm font-bold text-cyan-200"
      onClick={() => state.teleport(state.stageIndex)}>返回常规防区</button>}
  </>;
}

function whenDialogsClosed(open: () => void) {
  const check = () => {
    if (document.querySelector('dialog[open]')) return;
    document.removeEventListener('close', check, true);
    open();
  };
  document.addEventListener('close', check, true);
  check();
  return () => document.removeEventListener('close', check, true);
}

function BattleDialog({ state, stageName }: { state: TowerGameState; stageName: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    if (!dialog.current?.open) return whenDialogsClosed(() => dialog.current?.showModal());
  }, []);
  return <>
    <button className="battle-resume" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
      {state.gameOver ? '防线失守 · 查看复盘' : '战斗暂停 · 选择芯片'}
    </button>
    <dialog ref={dialog} className="armory tactical-dialog" data-defeat={state.gameOver} aria-labelledby="battle-title">
      <section>
        <button className="tactical-close" aria-label={state.gameOver ? '收起战报' : '收起芯片选择'} onClick={() => dialog.current?.close()}>×</button>
        {state.gameOver ? <DefeatDebrief state={state} stageName={stageName} /> : <ChipChoices state={state} />}
      </section>
    </dialog>
  </>;
}

function UltimatePill({ state }: { state: TowerGameState }) {
  const unlockedHeroes = UNIT_DEFS.filter(def => state.units[def.id]?.unlocked).length;
  const { percent, ready, missingEnergy, estimatedDamage } = getUltimateReadiness(
    state.ultimateEnergy,
    state.getTotalDps(),
    unlockedHeroes,
  );
  const charge = `${percent}%`;
  const chargeSteps = estimateUltimateChargeSteps(state.ultimateEnergy);
  return <button type="button" className="ultimate-pill" aria-keyshortcuts="R"
    title={`五雄合击 · 预计全屏 ${formatNum(estimatedDamage)} 伤害 · 冰冻 2 秒 · 防线 +2 · ${ready ? '已就绪 (按 R 释放)' : `还差 ${missingEnergy}/${ULTIMATE_MAX_ENERGY} 能量（约 ${chargeSteps.normalKills} 击杀或 ${chargeSteps.skillCasts} 次技能）`}`}
    aria-label={`五雄合击，${ready ? '可释放' : `能量 ${charge}`}`}
    disabled={!ready || state.battlePaused || state.gameOver || !!state.activeStoryId || !!state.chipOptions.length}
    onClick={state.castUltimate}>
    <span className="ultimate-fill" style={{ width: charge }} />
    {ready ? '⚡ 五雄合击!' : <><span>⚡ {charge}</span><small>合击 · R</small></>}
  </button>;
}

function cycleSpeed(state: TowerGameState) {
  state.setGameSpeed(state.gameSpeed === 1 ? 2 : state.gameSpeed === 2 ? 3 : 1);
}

export default function App(): ReactElement {
  const stageDialog = useRef<HTMLDialogElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const state = useTowerStore();
  const inTrial = state.trialActive || !!state.trialResult;
  const openMap = inTrial ? undefined : () => stageDialog.current?.showModal();
  const combatNow = state.getCombatTime();
  const [now, setNow] = useState(() => Date.now());
  const today = localDateKey(new Date(now));
  const { titleSplashOpen, refreshBounties } = state;
  const claimButton = useRef<HTMLButtonElement>(null);
  const pendingStory = !inTrial && !titleSplashOpen && !state.offline && !state.activeStoryId && nextStory(state);
  useLayoutEffect(() => {
    if (!state.offline || inTrial) return;
    closeGameDialogs();
    claimButton.current?.focus();
  }, [state.offline, inTrial]);
  useLayoutEffect(() => {
    if (pendingStory) return whenDialogsClosed(state.openStory);
  }, [pendingStory, state.openStory]);
  const [showDamage, setShowDamage] = useState(false);
  const [tab, setTab] = useState<Tab>('防守');
  const nextTalent = tab === '天赋' && cheapestTalentUpgrade(state);
  const nextSkill = tab === '技能' && cheapestSkillUpgrade(state);
  const [shopPage, setShopPage] = useState<typeof shopPages[number]>(shopPages[0]);
  const supplyShop = tab === '商店' && shopPage === shopPages[2];
  const [weaponHero, setWeaponHero] = useState<HeroId | null>(null);
  const tutorial = inTrial ? null : getTutorialStep(state);
  const guidedUnit = tutorial === 1 ? 'rifleman' : tutorial === 2 ? 'shotgunner' : null;
  const guidedPurchase = useRef<HTMLButtonElement>(null);
  const endless = state.endlessWave ? endlessWaveConfig(state.endlessWave) : null;
  const chapter = (endless?.chapter ?? Math.floor(state.stageIndex / 4)) + 1;

  useEffect(() => {
    const splash = new Image();
    splash.src = bossArt(BOSS_DEFS[chapter - 1].id);
  }, [chapter]);

  useEffect(() => {
    if (!titleSplashOpen) syncBgm(chapter, state.bgmEnabled, state.bgmVolume, state.bgmTrackMode);
  }, [chapter, state.bgmEnabled, state.bgmVolume, state.bgmTrackMode, titleSplashOpen]);

  useEffect(() => { refreshBounties(); }, [today, refreshBounties]);

  useEffect(() => () => stopBgm(), []);

  useEffect(() => {
    if (tab === '防守' && !showDamage) guidedPurchase.current?.scrollIntoView({ block: 'nearest' });
  }, [guidedUnit, tab, showDamage, titleSplashOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Escape' && event.repeat) {
        event.preventDefault();
        return;
      }
      if (document.querySelector('dialog[open]')) return;
      const current = useTowerStore.getState();
      if (event.key === 'Escape') {
        if (current.trialActive) current.exitDpsTrial();
        else if (current.offline) current.claimOffline();
        else if (!current.titleSplashOpen) setShowDamage(false);
        return;
      }
      if (current.titleSplashOpen || current.offline || current.activeStoryId || current.gameOver || current.chipOptions.length ||
          current.trialResult || (!current.trialActive && nextStory(current))) return;
      if (event.target instanceof HTMLElement && (event.target.matches('input,textarea,select') || event.target.isContentEditable)) return;
      const key = event.key.toLowerCase();
      const skill = ACTIVE_SKILLS[['1', '2', '3'].indexOf(key)];
      const buff = HERO_BUFF_SKILLS[['q', 'w', 'e'].indexOf(key)];
      if (!skill && !buff && key !== ' ' && key !== 'r' && key !== 'a' && key !== 'x' && key !== 'p' && key !== 't' && key !== 'f' && key !== 'm' && key !== 'g' && key !== 'h' && key !== 's' && key !== 'd' && key !== 'c' && key !== 'v') return;
      event.preventDefault();
      if (event.repeat) return;
      if (skill) current.castSkill(skill.id);
      else if (buff) current.castHeroBuff(buff.id);
      else if (key === 'a') current.castAllReadySkills();
      else if (key === 'x') current.applyRecommendedTactics();
      else if (key === ' ') cycleSpeed(current);
      else if (key === 'p') current.toggleBattlePause();
      else if (key === 't' && !current.trialActive) current.cycleTargetPriority();
      else if (key === 'f') current.cycleFormation();
      else if (key === 'm') current.setSettings({ muted: !current.muted });
      else if (key === 'g' && !current.trialActive) { if (current.upgradeCheapestUnit()) playSfx('level'); }
      else if (key === 'h' && !current.trialActive) current.runFullOptimization();
      else if (key === 'd' && !current.trialActive) current.runDailyRoutine();
      else if (key === 'c') current.cycleTheme();
      else if (key === 'v') current.cycleWallSkin();
      else if (key === 's') { current.save(); playSfx('coin'); }
      else if (key === 'r') current.castUltimate();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    setSfxMuted(state.muted);
    setSfxVolume(state.volume);
  }, [state.muted, state.volume]);

  useEffect(() => {
    if (!state.offline) useTowerStore.getState().checkInDailyStreak();
  }, [state.offline]);

  useEffect(() => {
    if (!viewportRef.current || gameRef.current) return;
    gameRef.current = createTowerGame(viewportRef.current);
    return () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    const save = () => {
      if (!document.hidden) useTowerStore.getState().save();
    };
    const visibility = () => {
      const dialogOpen = !!document.querySelector('dialog[open]:not([data-live-combat])');
      useTowerStore.getState().setTabHidden(document.hidden, dialogOpen);
      if (!document.hidden) setNow(Date.now());
    };
    visibility();
    const autosave = window.setInterval(save, 10_000);
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.clearInterval(timer);
      window.clearInterval(autosave);
      window.removeEventListener('pagehide', save);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  const stageName = endless ? `无尽 第 ${state.endlessWave} 波` : STAGE_NAMES[state.stageIndex];
  const supplyBonus = offlineSupplyBonus(state.offline?.seconds ?? 0);
  const notice = state.notices.find(item => item.expiresAt > now);
  const toast = state.toast && state.toast.expiresAt > now ? state.toast : null;
  const aegisLeft = inTrial ? 0 : Math.max(0, state.wallAegisUntil - combatNow);
  const advisor = inTrial ? null : notice?.event === 'aegis' ? broadcasts.aegis : toast ?? (notice && broadcasts[notice.event]);
  const totalDps = state.getTotalDps();
  const stats = combatStats(state.talentLevels, state.activeBuffs, state.claimedAchievements, combatNow, state.relicLevels, state.activeChips, state.units, state.equippedWeapons, state.dailyMutator, state.claimedMasteryTiers, state.prestigeMedals, state.heroSpecs, state.claimedMedals, state.claimedWeaponCodexTiers);
  const wallMaxed = state.wallLevel >= MAX_WALL_LEVEL;
  const wallCost = wallUpgradeCost(state.wallLevel);
  const activeBanners = state.activeBuffs.filter(buff => buff.expiresAt > combatNow && buff.heroId);
  const overclock = state.activeBuffs.find(buff => buff.id === 'ammo-overclock' && buff.expiresAt > combatNow);
  const overdrive = state.activeBuffs.find(buff => buff.id === 'overdrive' && buff.expiresAt > combatNow);
  const boostLeft = Math.max(0, Math.ceil((state.goldBoostUntil - now) / 1000));
  const questDone = state.questKills >= state.questTarget;
  const bossHud = inTrial ? undefined : state.bossHud;
  const bossAbility = bossHud && getBossAbility(bossHud.chapter);
  const compactBossHud = state.wallLevel >= 8;
  const combo = !inTrial && !titleSplashOpen && state.comboExpiresAt > combatNow ? state.comboCount : 0;
  const bonus = comboBonus(combo);
  const tier = state.graphicsQuality === 'high' ? getComboVisualTier(combo) : 0;

  return (
    <div className="grid h-dvh place-items-center overflow-hidden bg-[#090d14] text-zinc-100">
      {/* 9:16 Portrait Mobile Game Shell (centered cleanly on desktop, full-width on phone!) */}
      <div className="game-shell" data-theme={state.themeId} data-title={titleSplashOpen} inert={!inTrial && !!state.offline}>
        {state.trialResult && <TrialSettlement state={state} result={state.trialResult} />}
        {!inTrial && !titleSplashOpen && !state.offline && <>
          <StageSelector state={state} dialog={stageDialog} today={today} />
          <StoryPanel state={state} />
        </>}
        {/* TOP BATTLE ARENA HALF */}
        <div className="battle-arena relative aspect-[440/430] w-full shrink-0 overflow-hidden bg-[#17212b]" data-combo-tier={tier} data-low-power={state.lowPowerMode}>
          <div ref={viewportRef} className="h-full w-full [&>canvas]:!h-full [&>canvas]:!w-full" />
          {!titleSplashOpen && <>
          {!inTrial && state.bossCutIn && <BossCutIn key={state.bossCutIn.startedAt} chapter={state.bossCutIn.chapter} />}
          {aegisLeft > 0 ? <div className="aegis-callout" role="status">🛡️ 紧急护盾激活！4秒无敌</div>
            : !inTrial && state.breachHp <= 6 && <div className="danger-vignette pointer-events-none absolute inset-0" aria-hidden="true" />}
          {isLastStandActive(state.breachHp, state.breachMaxHp, inTrial) && <div className="pointer-events-none absolute top-11 left-2 z-30 rounded-full border border-rose-400/70 bg-rose-950/90 px-2 py-0.5 text-[10px] font-black text-rose-200" role="status">
            🔥 破釜沉舟 · 伤+25% 速+15%
          </div>}
          {(() => {
            const weather = getStageWeather(state.stageIndex, state.endlessWave, inTrial);
            const nextWeather = getNextStageWeather(state.stageIndex, state.endlessWave, inTrial);
            const momentum = inTrial ? 0 : bossMomentumBonusPct(state.runBossKills);
            return (weather.id !== 'clear' || momentum > 0) ? <div className="pointer-events-none absolute top-11 right-2 z-30 flex items-center gap-1">
              {momentum > 0 && (() => {
                const mp = getBossMomentumProgress(state.runBossKills);
                return <span className="rounded-full border border-amber-300/60 bg-amber-950/90 px-2 py-0.5 text-[10px] font-black text-amber-200"
                  title={mp.maxed
                    ? `首领猎手势能已满层（${mp.stacks}/${mp.maxStacks}）· 全队最终伤害 +${mp.bonusPct}%`
                    : `本局已斩杀 ${state.runBossKills} 只首领（${mp.stacks}/${mp.maxStacks}层）· 伤害 +${mp.bonusPct}% · 再斩 ${mp.killsToMax} 只满层 +${mp.maxBonusPct}%`}>
                  👑 +{momentum}%
                </span>;
              })()}
              {weather.id !== 'clear' && <span className="rounded-full border border-cyan-300/45 bg-slate-950/85 px-2 py-0.5 text-[10px] font-bold text-cyan-100"
                title={`${weather.description} · 💡 ${getWeatherTacticalTip(weather.id)} ｜ 下阶段预告：${nextWeather.icon} ${nextWeather.name}`}>
                {weather.icon} {weather.name}
              </span>}
            </div> : null;
          })()}
          {advisor && (toast || !state.bossCutIn) && <div key={toast?.expiresAt ?? notice?.expiresAt} className="advisor-toast pointer-events-none" role="status"
            style={{ top: bossHud ? 117 : 72 }} data-supply={advisor.portrait.startsWith('whale')}>
            <img src={`${import.meta.env.BASE_URL}assets/ash/advisor/${advisor.portrait}.png`} alt="" />
            <div><strong>{advisor.portrait.startsWith('whale') ? '鲸鱼补给官' : '龙娘副官'}</strong>{advisor.message}</div>
          </div>}
          {overclock && <div className="pointer-events-none absolute bottom-2 left-2 z-30 rounded-full border border-amber-300 bg-slate-950/95 px-2 py-1 text-xs font-black text-amber-200"
            title={getFieldEventDescription('ammo-overclock')}>
            <span className="absolute inset-0 rounded-full ring-2 ring-amber-300/70 motion-safe:animate-pulse" />
            ⚡ {overclock.title} {Math.ceil((overclock.pausedMs ?? (overclock.expiresAt - combatNow)) / 1000)}s
          </div>}
          {overdrive && <div className="pointer-events-none absolute left-2 z-30 rounded-full border border-cyan-300 bg-slate-950/90 px-2 py-1 text-xs font-black text-cyan-200"
            title="全队射速 ×1.6"
            style={{ bottom: overclock ? 40 : 8 }}>
            ⚡ {overdrive.title} · {Math.ceil((overdrive.expiresAt - combatNow) / 1000)}s
          </div>}
          {combo >= 10 && <div
            className="pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-orange-300/80 bg-gradient-to-r from-red-950/95 to-orange-900/95 px-3 py-1 text-xs font-black text-amber-100 shadow-[0_0_16px_#ff731877]"
            style={advisor ? { bottom: 42 } : { top: bossHud ? 114 : 72 }}>
            <span className="inline-block motion-safe:animate-pulse">🔥</span> {combo} 连杀
            {bonus > 0 && <span className="text-amber-200"> · +{bonus}%金</span>}
            {(() => {
              const nextCombo = getNextComboTier(combo);
              return nextCombo && <span className="text-orange-200/85"> · 差{nextCombo.killsNeeded}升+{nextCombo.nextBonus}%</span>;
            })()}
            <span className="absolute inset-0 rounded-full ring-2 ring-amber-300/50 motion-safe:animate-pulse" />
          </div>}
          {bossHud && bossAbility && (
            <div className="boss-hud pointer-events-none absolute top-[68px] z-20" data-compact={compactBossHud}>
              <div className="flex items-center justify-between gap-2 text-xs leading-[14px]">
                <strong className={bossHud.enraged ? 'text-rose-300' : 'text-amber-100'}>{bossHud.enraged ? '💢 狂暴' : bossHud.name}</strong>
                <span className="font-pixel text-amber-200">
                  {compactBossHud ? `${Math.ceil(bossHud.hp / bossHud.maxHp * 100)}%` : `${formatNum(bossHud.hp)} / ${formatNum(bossHud.maxHp)}`}
                </span>
              </div>
              <div className="flex items-center justify-between gap-1 text-[11px] font-bold leading-[14px]">
                <span className="boss-phase" data-phase={bossHud.phase} role="status">
                  {bossHud.phase === 'weakened' || bossHud.phase === 'shattered' ? bossPhaseLabels[bossHud.phase]
                    : `${bossAbility.icon} ${bossHud.shieldHp ? '护盾' : bossAbility.name}`}
                </span>
                {bossHud.shieldHp > 0
                  ? <span className="text-cyan-200 tabular-nums">{formatNum(bossHud.shieldHp)}</span>
                  : bossHud.phase !== 'weakened' && bossHud.phase !== 'shattered' &&
                    <span className="truncate text-amber-50">{bossPhaseLabels[bossHud.phase]}</span>}
              </div>
              {(() => {
                const cue = getBossPhaseCounterCue(bossHud.chapter, bossHud.phase, bossHud.shieldHp);
                return cue && <div className="truncate text-[10px] font-black text-amber-200 drop-shadow">{cue}</div>;
              })()}
              <div role="progressbar" aria-label={bossHud.name} aria-valuemin={0} aria-valuemax={bossHud.maxHp}
                title={(() => {
                  const ep = getBossEnrageProgress(bossHud.hp, bossHud.maxHp);
                  return ep.enraged ? '💢 首领已进入 50% 狂暴阶段（移速 +35%）' : `距 50% 狂暴血线还差 ${ep.percentUntilEnrage}%`;
                })()}
                aria-valuenow={bossHud.hp} className="relative mt-[3px] h-[7px] overflow-hidden rounded-sm bg-black ring-1 ring-amber-400/60">
                <div className="h-full origin-left bg-gradient-to-b from-rose-300 via-red-500 to-red-800 transition-transform duration-100"
                  style={{ transform: `scaleX(${bossHud.hp / bossHud.maxHp})` }} />
                {!bossHud.enraged && <span className="pointer-events-none absolute inset-y-0 w-px bg-amber-200/80" style={{ left: `${BOSS_ENRAGE_HP_RATIO * 100}%` }} aria-hidden="true" />}
                {bossHud.shieldHp > 0 && <div className="absolute inset-y-0 left-0 min-w-px border-r border-white bg-gradient-to-b from-cyan-100 via-cyan-300 to-cyan-600"
                  style={{ width: `${bossHud.shieldHp / bossHud.maxHp * 100}%` }} />}
              </div>
            </div>
          )}

          {/* Top-Left Currency + Quest HUD */}
          <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-start gap-1.5 pl-2.5 pt-2">
            <div className="battle-wallet flex items-center gap-1.5">
              {!inTrial && !state.offline && <Settings state={state} />}
              <div className="flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-0.5 text-sm font-black text-amber-300 ring-1 ring-amber-300/30">
                <span>🪙</span>
                <span className="font-pixel">{formatNum(state.gold)}</span>
              </div>
              <div className="flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-xs font-bold text-purple-200 ring-1 ring-purple-300/25">
                <span>💎</span>
                <span className="font-pixel">{formatNum(state.gems)}</span>
              </div>
            </div>

            {!inTrial && (() => {
              const qp = getQuestProgress(state.questKills, state.questTarget);
              return <button
                type="button"
                onClick={() => state.claimQuest()}
                title={qp.ready ? '✨ 击杀任务已达标，点击立即领取 +6💎' : `再击杀 ${qp.remaining} 只丧尸即可领取 +6💎 (${qp.percent}%)`}
                className={
                  'pointer-events-auto relative flex items-center overflow-hidden rounded-lg border py-1 text-[10px] font-bold backdrop-blur-xs transition ' +
                  (state.wallLevel >= 9 && !advisor ? 'absolute left-[1%] top-[38%] w-[15%] flex-col text-center ' : 'gap-2 px-2 ') +
                  (questDone
                    ? 'animate-pulse border-emerald-400 bg-emerald-900/75 text-emerald-100'
                    : 'border-white/15 bg-black/45 text-zinc-200')
                }
              >
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-white/10" aria-hidden="true">
                  <span className={'block h-full transition-all ' + (qp.ready ? 'bg-emerald-300' : 'bg-purple-400')} style={{ width: `${qp.percent}%` }} />
                </span>
                <span>📋 击杀 {state.questKills}/{state.questTarget}</span>
                <span className="text-purple-300">{questDone ? '领取 +6💎' : '+6💎'}</span>
              </button>;
            })()}
          </div>

          {state.trialActive && <div className="trial-hud">
            <div>🎯 极限火力试炼
              <strong role="timer" className="block text-cyan-200">⏱ {Math.max(0, state.trialTimeLeft).toFixed(1)}s</strong>
            </div>
            <div>💥 累计伤害
              <strong className="block text-amber-200">{formatNum(state.trialDamage)}</strong>
            </div>
            <button type="button" aria-keyshortcuts="Escape" onClick={state.exitDpsTrial}>⬅ 退出试炼</button>
          </div>}

          {/* Top-Right Stage, Wave Dots, Zombie Counter & 2x Speed */}
          <div className="absolute right-2.5 top-2 z-30 flex flex-col items-end gap-1">
            {!inTrial && <>
            <button className="battle-map rounded border border-amber-200/40 bg-black/65 px-2 py-0.5 text-xs font-black text-amber-100" aria-haspopup="dialog" onClick={openMap}>🗺 {stageName} ▾</button>
            <div className="flex items-center gap-2 rounded bg-black/50 px-2 py-0.5 text-[11px]"
              title={(() => {
                const wp = getStageWaveProgress(state.waveIndex, state.endlessWave);
                if (!endless) return wp.label;
                const threat = getEndlessThreatTier(state.endlessWave);
                return `${wp.label} · 威胁评级：${threat.icon} ${threat.label}`;
              })()}>
              {endless && state.dailyMutator ? <button className="mutator-pill" aria-haspopup="dialog" onClick={openMap}
                title={state.dailyMutator.description}>
                {endless.boss && '💀 '}{state.dailyMutator.icon} {state.dailyMutator.name}
                <span className="ml-1 font-bold" style={{ color: getEndlessThreatTier(state.endlessWave).color }}>
                  · {getEndlessThreatTier(state.endlessWave).icon}{getEndlessThreatTier(state.endlessWave).label}
                </span>
                {isNewEndlessHallRecord(state.endlessHall, state.endlessWave, state.runKills) && (
                  <span className="ml-1 rounded bg-amber-300/25 px-1 text-[10px] font-black text-amber-200">🏆破纪录!</span>
                )}
              </button> : <div className="flex items-center gap-1">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <span
                    key={idx}
                    className={
                      idx === 4
                        ? state.waveIndex === 4
                          ? 'text-xs text-rose-400'
                          : 'text-xs text-zinc-500'
                        : 'inline-block h-2 w-2 rounded-full ' + (idx <= state.waveIndex ? 'hud-fill' : 'bg-zinc-600')
                    }
                  >
                    {idx === 4 ? '💀' : ''}
                  </span>
                ))}
              </div>}
              <span className="font-mono font-bold hud-accent">🧟 {state.zombiesRemaining}</span>
            </div>
            </>}
            <div className="flex h-7 gap-1 text-xs font-black">
              <button type="button" onClick={() => cycleSpeed(state)}
                title={`当前 ×${state.gameSpeed} ${GAME_SPEED_LABELS[state.gameSpeed]} · 点击或按空格切换至 ×${nextGameSpeed(state.gameSpeed)} ${GAME_SPEED_LABELS[nextGameSpeed(state.gameSpeed)]}`}
                aria-keyshortcuts="Space"
                className={'w-8 rounded-md border transition ' + (state.gameSpeed > 1
                  ? 'border-emerald-300 bg-emerald-600/80 text-white' : 'border-zinc-600 bg-black/60 text-zinc-300')}>
                ×{state.gameSpeed}
              </button>
              <button type="button" onClick={state.toggleBattlePause} aria-keyshortcuts="P" aria-pressed={state.battlePaused}
                aria-label={state.battlePaused ? '继续战斗' : '暂停战斗'} title={state.battlePaused ? '继续战斗 · P' : '暂停战斗 · P'}
                disabled={state.gameOver || !!state.chipOptions.length || !!state.trialResult}
                className="w-8 rounded-md border border-amber-200/50 bg-black/75 text-sm text-amber-100 aria-pressed:bg-amber-200 aria-pressed:text-amber-950">
                {state.battlePaused ? '▶' : '⏸'}
              </button>
            </div>
          </div>

          {state.battlePaused && <button type="button" onClick={state.toggleBattlePause} aria-label="已暂停，点击继续战斗"
            className="absolute top-[61%] left-1/2 z-40 -translate-x-1/2 rounded-full border border-amber-200/60 bg-slate-950/85 px-4 py-2 text-xs font-black whitespace-nowrap text-amber-100 shadow-lg">
            ⏸ 已暂停 <span className="ml-1 text-amber-200">▶</span>
          </button>}

          {!inTrial && !state.offline && <Armory state={state} today={today} />}

          {activeBanners.length > 0 && (() => {
            const buffSummary = getActiveBuffsSummary(state.activeBuffs, state.goldBoostUntil, combatNow);
            return (
              <div className="pointer-events-none absolute top-1/2 left-[56%] z-30 flex w-max -translate-x-1/2 flex-col items-center gap-1" title={buffSummary.label}>
                {activeBanners.slice(-2).map((b) => {
                  const sec = Math.max(0, Math.ceil((b.expiresAt - combatNow) / 1000));
                  return (
                    <div
                      key={b.id}
                      className="flex items-center gap-2 rounded-full border-2 bg-[#1a152e]/90 px-3 py-1 text-xs font-black shadow-xl"
                      style={{ borderColor: b.color }}
                    >
                      <img src={heroPortrait(b.heroId)} alt="" className="h-6 w-6 rounded-full object-cover" />
                      <span className="text-white">{b.title}</span>
                      <span className="font-mono text-amber-200">0:{String(sec).padStart(2, '0')}</span>
                    </div>
                  );
                })}
                {buffSummary.hiddenHeroBuffCount > 0 && (
                  <span className="rounded-full border border-amber-400/50 bg-[#1a152e]/85 px-2.5 py-0.5 text-[10px] font-black text-amber-200 shadow">
                    +{buffSummary.hiddenHeroBuffCount} 项增益生效中
                  </span>
                )}
              </div>
            );
          })()}

          {!inTrial && !state.offline && !pendingStory && !state.activeStoryId && (state.gameOver || state.chipOptions.length > 0) &&
            <BattleDialog key={state.gameOver ? 'defeat' : 'chips'} state={state} stageName={stageName} />}
          </>}
        </div>

        {titleSplashOpen ? !state.offline && <TitleSplash state={state} chapter={chapter} /> : <>
        {/* FULL-WIDTH RED BREACH DIVIDER BAR (20 / 20) */}
        <div className="relative flex h-5 w-full shrink-0 items-center justify-center bg-zinc-900" data-aegis={aegisLeft > 0}>
          <div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-red-700 via-rose-500 to-red-500 transition-all duration-300"
            style={{ width: `${(aegisLeft > 0 ? aegisLeft / WALL_AEGIS_MS : state.breachHp / state.breachMaxHp) * 100}%` }}
          />
          <span className="relative z-10 font-pixel text-xs text-white drop-shadow"
            title={getLastStandThresholdInfo(state.breachHp, state.breachMaxHp, inTrial).tooltip}>
            {(() => {
              const hs = getBreachHealthStatus(state.breachHp, state.breachMaxHp);
              return <>🧱 {state.breachHp} / {state.breachMaxHp} <small className="opacity-85">({hs.percent}% · {hs.label})</small></>;
            })()}
            {aegisLeft > 0 && `   🛡️ 紧急护盾 ${(Math.ceil(aegisLeft / 100) / 10).toFixed(1)}s`}
          </span>
        </div>

        {/* LOWER MANAGEMENT & UPGRADE PANEL */}
        <div className="flex min-h-0 flex-1 flex-col px-2.5 pt-2">
          <div className="flex min-h-7 shrink-0 flex-wrap items-center justify-between gap-1" data-defense={tab === '防守'}>
            {tab === '防守' ? <DefensePower state={state} dps={totalDps} now={combatNow} /> : tab !== '商店' &&
              <h2 className="text-base font-black">{tab} <span className="ml-1 font-mono text-xs text-slate-400" title="密集尸潮持续输出估算，含暴击、穿透、溅射增幅与处决">DPS <b className="text-amber-200">{formatNum(totalDps)}</b></span></h2>}
            {tab === '防守' && <>
              <button aria-label="伤害占比" aria-expanded={showDamage} aria-controls="damage-meter" onClick={() => setShowDamage(!showDamage)}
                title="伤害占比" className="defense-pill">📊</button>
              {!inTrial && <>
                <ChipInventory state={state} />
                <SynergyPanel state={state} />
                <TargetCommand state={state} />
                <FormationCommand state={state} />
                <button type="button" className="defense-pill" aria-keyshortcuts="X"
                  title="一键智能战术 · 按当前波次与防线血量自动切至推荐阵型与索敌 (X)"
                  onClick={state.applyRecommendedTactics}>🧠智能</button>
                {(() => {
                  const unlockPrev = previewUnlockAllUnits(state.units, state.gold);
                  const nextUnit = cheapestUnitUpgrade(state);
                  return <>
                    {unlockPrev.count > 0 && (
                      <button type="button" className="defense-pill"
                        title={`消耗 🪙${formatNum(unlockPrev.goldCost)}，一键招募：${unlockPrev.names.join('、')}`}
                        onClick={state.unlockAllAffordableUnits}>🦸集结+{unlockPrev.count}</button>
                    )}
                    <button type="button" className="defense-pill" disabled={!nextUnit}
                      title={nextUnit ? `一键升级最划算干员 ${nextUnit.def.name}（🪙${formatNum(nextUnit.cost)}）` : '金币不足以升级干员'}
                      onClick={() => { if (state.upgradeCheapestUnit()) playSfx('level'); }}>⚡均升</button>
                    {(() => {
                      const allUnits = previewUpgradeAllUnits(state.units, state.gold, 50);
                      return <button type="button" className="defense-pill" disabled={!nextUnit}
                        title={allUnits.upgrades > 0 ? `消耗 🪙${formatNum(allUnits.goldCost)}，均衡连升已解锁干员共 +${allUnits.upgrades} 级` : '按最便宜优先均衡连升全部可负担干员（单次最多 +50 级）'}
                        onClick={() => state.upgradeAllAffordableUnits(50)}>连升{allUnits.upgrades > 0 ? ` (+${allUnits.upgrades})` : ''}</button>;
                    })()}
                  </>;
                })()}
                <AutoUpgradeSwitch state={state} compact />
              </>}
            </>}
            {tab === '防守' ? <div className="buy-mode" role="group" aria-label="小队升级数量">
              {([1, 10, 'max'] as const).map((mode) => <button key={mode} aria-pressed={mode === state.buyMode}
                onClick={() => state.setBuyMode(mode)}>{mode === 'max' ? 'MAX' : `×${mode}`}</button>)}
            </div> : tab === '商店' ? <div className="shop-pages" role="group" aria-label="商店分类">
              {shopPages.map(page => <button key={page} aria-pressed={shopPage === page}
                onClick={() => { setShopPage(page); setWeaponHero(null); }}>{page}</button>)}
            </div> : tab === '天赋' ? <div className="flex items-center gap-1">
              {(() => {
                const s = getTalentSummary(state.talentLevels);
                return <span className="font-mono text-[11px] font-bold text-cyan-200/85">{s.totalLevels}/{s.maxTotalLevels}</span>;
              })()}
              <button className="talent-quick" disabled={!nextTalent} onClick={state.upgradeCheapestTalent}
                title={nextTalent ? `升级${nextTalent.def.name} · 永久提升，全队共享` : '暂无可升级天赋'}>
                ⚡ 点最划算
                {nextTalent && <span>{nextTalent.def.currency === 'gems' ? '💎' : '🪙'}{nextTalent.cost}</span>}
              </button>
              {(() => {
                const allTal = previewUpgradeAllTalents(state.talentLevels, state.gold, state.gems);
                const costParts: string[] = [];
                if (allTal.goldCost > 0) costParts.push(`🪙${formatNum(allTal.goldCost)}`);
                if (allTal.gemCost > 0) costParts.push(`💎${formatNum(allTal.gemCost)}`);
                return <button className="defense-pill" disabled={!nextTalent} onClick={state.upgradeAllAffordableTalents}
                  title={allTal.upgrades > 0 ? `消耗 ${costParts.join(' + ')}，连升永久天赋共 +${allTal.upgrades} 级` : '按最便宜优先一口气连升全部可负担的永久天赋'}>
                  全升{allTal.upgrades > 0 ? ` (+${allTal.upgrades})` : ''}
                </button>;
              })()}
            </div> : <div className="flex items-center gap-1">
              {(() => {
                const s = getSkillSummary(state.skillLevels);
                const runes = getSkillRunesOverview(state.skillLevels, state.heroBuffLevels);
                return <span className="font-mono text-[11px] font-bold text-amber-200/85"
                  title={`主动技能总等级 ${s.totalLevels}/${s.maxTotalLevels} · 全技能觉醒符文 ${runes.unlockedCount}/${runes.totalRunes} (${runes.percent}%)`}>
                  {s.totalLevels}/{s.maxTotalLevels} · 符{runes.unlockedCount}/{runes.totalRunes}
                </span>;
              })()}
              <button className="talent-quick" disabled={!nextSkill} onClick={state.upgradeCheapestSkill}
                title={nextSkill ? `升级 ${nextSkill.name} · 钻石升级，下次施放生效` : '钻石不足或全部技能已满级'}>
                ⚡ 点最划算技能
                {nextSkill && <span>💎{nextSkill.cost}</span>}
              </button>
              {(() => {
                const allSk = previewUpgradeAllSkills(state.skillLevels, state.heroBuffLevels, state.gems);
                return <button className="defense-pill" disabled={!nextSkill} onClick={state.upgradeAllAffordableSkills}
                  title={allSk.upgrades > 0 ? `消耗 💎${formatNum(allSk.gemCost)}，连升主动技能与英雄大招共 +${allSk.upgrades} 级` : '按最便宜优先一口气连升全部可负担的主动技能与英雄大招'}>
                  全升{allSk.upgrades > 0 ? ` (+${allSk.upgrades})` : ''}
                </button>;
              })()}
            </div>}
          </div>

          <div className={supplyShop ? 'card-list' : 'contents'}>
          <div className="quick-cast" data-armory={tab === '商店' && shopPage === shopPages[0]}>
            <button
              type="button"
              onClick={state.toggleAutoCast}
              className={
                'flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg border text-[10px] font-black leading-tight transition ' +
                (state.autoCast
                  ? 'border-emerald-400/70 bg-emerald-950/60 text-emerald-200'
                  : 'border-zinc-600 bg-zinc-800/80 text-zinc-400')
              }
            >
              <span>自动</span>
              <span>{state.autoCast ? '开启' : '关闭'}</span>
            </button>
            {(() => {
              const rs = countReadySkills(state.skillCooldowns, state.heroCooldowns, state.ultimateEnergy, combatNow);
              return <button
                type="button"
                aria-keyshortcuts="A"
                disabled={rs.totalReady === 0 || state.battlePaused || state.gameOver}
                title={`一键全爆发 · 当前 ${rs.totalReady} 项就绪（增益 ${rs.readyBuffs} · 技能 ${rs.readyActive}${rs.ultimateReady ? ' · 合击✓' : ''}）· 快捷键 A`}
                onClick={() => state.castAllReadySkills()}
                className={
                  'flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg border text-[10px] font-black leading-tight transition ' +
                  (rs.totalReady > 0
                    ? 'border-amber-300/60 bg-amber-950/60 text-amber-100 hover:bg-amber-900/60'
                    : 'border-zinc-700 bg-zinc-900/60 text-zinc-500')
                }
              >
                <span>💥{rs.totalReady > 0 ? rs.totalReady : ''}</span>
                <span className="text-[9px]">齐射</span>
              </button>;
            })()}

            <div className="flex items-center gap-1.5">
              {ACTIVE_SKILLS.map((sk, index) => {
                const cd = Math.max(0, Math.ceil(((state.skillCooldowns[sk.id] ?? 0) - combatNow) / 1000));
                return (
                  <button
                    key={sk.id}
                    type="button"
                    disabled={cd > 0 || state.battlePaused}
                    onClick={() => state.castSkill(sk.id)}
                    title={`${sk.description} · ${index + 1}`} aria-keyshortcuts={String(index + 1)}
                    className={
                      'relative flex h-11 w-11 items-center justify-center rounded-lg border-2 text-lg transition ' +
                      (cd > 0
                        ? 'border-zinc-700 bg-zinc-900/90 opacity-60'
                        : 'border-sky-300/70 bg-gradient-to-b from-sky-500/40 to-blue-900/70 shadow hover:brightness-110 active:scale-95')
                    }
                  >
                    <img src={`${import.meta.env.BASE_URL}assets/icons/skill_${sk.id}.png`} alt={sk.name}
                      className="size-full rounded-md [image-rendering:pixelated]" />
                    {cd > 0 && (
                      <span className="absolute inset-0 grid place-items-center rounded-md bg-black/65 font-pixel text-xs text-white">
                        {cd}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              {HERO_BUFF_SKILLS.map((hb, index) => {
                const cd = Math.max(0, Math.ceil(((state.heroCooldowns[hb.id] ?? 0) - combatNow) / 1000));
                return (
                  <button
                    key={hb.id}
                    type="button"
                    disabled={cd > 0 || state.battlePaused}
                    onClick={() => state.castHeroBuff(hb.id)}
                    title={`${hb.name} · ${hb.buffTitle}：${hb.description} · 持续 ${buffDuration(hb, state.heroBuffLevels[hb.id])} 秒 · ${'QWE'[index]}`}
                    aria-keyshortcuts={'QWE'[index]}
                    className="relative h-11 w-11 overflow-hidden rounded-full border-2 transition active:scale-95"
                    style={{ borderColor: cd > 0 ? '#52525b' : hb.color }}
                  >
                    <img src={heroPortrait(hb.heroId)} alt={hb.name} className="h-full w-full object-cover" />
                    {cd > 0 && (
                      <span className="absolute inset-0 grid place-items-center bg-black/65 font-mono text-xs font-black text-white">
                        {cd}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <UltimatePill state={state} />
          </div>

          {tutorial && tab === '防守' && <aside className="guide" aria-label="新手战术指引">
            <span aria-live="polite">{getTutorialProgress(state).label}</span>
            <button onClick={state.skipTutorial}>跳过</button>
          </aside>}
          {/* Scrollable Upgrade Cards: Wall + 5 Hero/Soldier Squads */}
          <div key={`${tab}-${showDamage}-${shopPage}`} className={supplyShop ? 'contents' : 'card-list'}>
            {tab === '技能' && <SkillCards state={state} />}
            {tab === '天赋' && <>{!inTrial && <PrestigeCard state={state} />}<TalentCards state={state} /></>}
            {tab === '商店' && <>
              {shopPage === shopPages[0] && <WeaponArmory state={state} hero={weaponHero} selectHero={setWeaponHero} />}
              {shopPage === shopPages[1] && <RelicArmory state={state} />}
              {shopPage === shopPages[2] && <><ShopCards state={state} openMap={openMap} /><VolumeControls state={state} /></>}
            </>}
            {tab === '防守' && <>
            {showDamage && <DamageMeter state={state} />}
            {/* Wall Container Upgrade Card */}
            <div className="meta-card">
              <div className="flex min-w-0 items-center gap-2">
                <div className="flex h-11 w-11 flex-col items-center justify-center rounded-lg border border-slate-600 bg-[#1a2028] text-xs font-black text-amber-200">
                  <span>🏗️</span>
                  <span className="text-[9px] text-zinc-400">{state.wallLevel}级</span>
                </div>
                <div>
                  <div className="text-sm font-black text-white">
                    集装箱城墙 <span className="text-xs font-bold text-amber-300">高 {wallHeightMeters(state.wallLevel).toFixed(1)} 米</span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[10px] text-zinc-400">
                    <span className="rounded border border-cyan-300/35 bg-cyan-300/10 px-1 font-bold text-cyan-200">
                      {['民用铁皮箱', '军工装甲堡垒', '赛博高能要塞'][getWallVisualTier(state.wallLevel) - 1]}
                    </span>叠高并修复 +2 防线
                  </div>
                </div>
              </div>
              {(() => {
                const ws = getWallUpgradeSummary(state.wallLevel, state.gold);
                return <div className="flex shrink-0 items-center gap-1">
                  <UpgradeButton
                    disabled={inTrial || wallMaxed || state.gold < wallCost}
                    onClick={() => state.upgradeWall()}
                    className="purchase"
                  >
                    {wallMaxed ? '已满级' : `🪙 ${formatNum(wallCost)}`}
                  </UpgradeButton>
                  {!wallMaxed && ws.affordableLevels >= 2 && <button type="button" disabled={inTrial}
                    className="defense-pill" title={`一口气连升 +${ws.affordableLevels} 级（共 🪙${formatNum(ws.totalAffordableCost)}）`}
                    onClick={() => { if (state.upgradeWallMax() > 0) playSfx('wall'); }}>
                    +{ws.affordableLevels}
                  </button>}
                </div>;
              })()}
            </div>

            <FacilityPanel state={state} />

            {/* 5 Squad Cards */}
            {(() => {
              const bestValue = getBestValueUnitUpgrade(state.units);
              return UNIT_DEFS.map((def) => {
              const u = state.units[def.id];
              const quote = computeBulkUnitUpgrade(def, u.level, state.gold, state.buyMode);
              const cost = quote.levels ? quote.cost : unitUpgradeCost(def, u.level);
              const attack = unitAttack(def, u, stats);
              const specs = SPECIALIZATIONS[def.heroId];
              const activeSpec = specs.find(spec => spec.id === state.heroSpecs[def.id]);
              const weapon = state.equippedWeapons[def.heroId];
              const canAfford = u.unlocked ? quote.canAfford : state.gold >= def.unlockCost;
              const isBestValue = bestValue?.unitId === def.id;
              return (
                <div key={def.id} className="meta-card flex-wrap" data-guided={def.id === guidedUnit}>
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <div className="relative shrink-0">
                      <img
                        src={heroPortrait(def.heroId)}
                        alt={def.name}
                        className="h-11 w-11 rounded-lg border border-slate-600 bg-zinc-950 object-cover"
                      />
                      {u.unlocked && (
                        <>
                          <span className="absolute -left-1 -top-1 whitespace-nowrap rounded bg-zinc-950 px-1 font-mono text-[9px] font-black text-cyan-300 ring-1 ring-cyan-400/40">
                            {['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ'][getProjectileVisualTier(u.level) - 1]}阶
                          </span>
                          <span className="absolute -bottom-1 -right-1 rounded bg-zinc-950 px-1 font-mono text-[9px] font-black text-amber-300 ring-1 ring-amber-400/40">
                            {u.level}级
                          </span>
                        </>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-black" style={{ color: def.color }}>
                          {def.name}
                        </span>
                        {u.unlocked && <span className="text-[10px] font-bold text-zinc-300">{u.count}人</span>}
                        {isBestValue && (
                          <span className="rounded bg-teal-400/20 px-1 py-0.5 text-[9px] font-black text-teal-200 ring-1 ring-teal-300/40"
                            title={`当前单金秒伤提升最高（+${formatNum(bestValue.dpsGain)} DPS / 🪙${formatNum(bestValue.cost)}）`}>
                            💎超值
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10px] text-zinc-400">
                        <span className="text-amber-300">{'★'.repeat(u.stars)}</span>
                        <span>每秒 {(def.fireRate * Math.max(1, u.count) * attack.rate).toFixed(1)} 发</span>
                        <span className="text-rose-300">
                          伤害 {attack.pellets > 1 ? `${attack.pellets}×` : ''}
                          {formatNum(attack.damage)}
                        </span>
                        <span>暴击率 {Number((attack.critChance * 100).toFixed(1))}%</span>
                        <span>暴伤 ×{Number(attack.critDamage.toFixed(2))}</span>
                        {attack.bossDamage !== 1 && <span>首领伤害 ×{Number(attack.bossDamage.toFixed(2))}</span>}
                      </div>
                    </div>
                  </div>
                  <UpgradeButton
                    disabled={!canAfford}
                    ref={def.id === guidedUnit ? guidedPurchase : null}
                    onClick={() => state.upgradeUnit(def.id)}
                    className="purchase"
                  >
                    {u.unlocked ? <>{quote.levels > 1 && <small className="block">+{quote.levels} 级</small>}🪙 {formatNum(cost)}</> : `解锁 ${formatNum(def.unlockCost)}`}
                  </UpgradeButton>
                  {u.unlocked && weapon && <button className="weapon-shortcut" style={{ color: WEAPON_RARITIES[weapon.rarity].color }}
                    aria-label={`${heroNames[def.heroId]} · ${weaponLabel(weapon)} · 打开武器库`}
                    onClick={() => { setWeaponHero(def.heroId); setShopPage(shopPages[0]); setTab('商店'); }}>
                    <span>⚔️ {WEAPON_RARITIES[weapon.rarity].label}·<WeaponName weapon={weapon} /></span>
                    <span>{hasWeaponUpgrade(state, def.heroId) ? '↑ 可提升' : '武器库'} ›</span>
                  </button>}
                  <div className="relative grid w-full grid-cols-3 gap-1">
                    {UNIT_TRAITS[def.id].map((trait) => <button key={trait.level} className="trait-pill" data-active={u.level >= trait.level}
                      aria-label={`Lv.${trait.level} ${trait.name} · ${u.level >= trait.level ? '已解锁' : '未解锁'} · ${trait.description}`}>
                      <span className="font-mono">Lv.{trait.level}</span> {trait.name}
                      <span className="trait-tip" role="tooltip">{trait.name} · {trait.description}</span>
                    </button>)}
                  </div>
                  {u.unlocked && (u.level < SPEC_UNLOCK_LEVEL ? (
                    <div className="spec-hint">Lv.{SPEC_UNLOCK_LEVEL} 解锁觉醒专精</div>
                  ) : (
                    <div className="hero-specs" role="group" aria-label={`${heroNames[def.heroId]} · 觉醒专精`}>
                      <span>专精 · 免费切换</span>
                      {specs.map(spec => <button key={spec.id} type="button" aria-pressed={activeSpec?.id === spec.id}
                        title={`${getSpecRoleTag(spec.id)} · ${spec.description}`} aria-label={`${spec.name} · ${spec.description}`}
                        onClick={() => { if (state.selectHeroSpec(def.id, spec.id)) playSfx('level'); }}>
                        {spec.icon} {spec.name}
                      </button>)}
                      <div className="spec-effect" aria-live="polite">
                        {activeSpec ? `【${getSpecRoleTag(activeSpec.id)}】${activeSpec.description}` : '选择一项专精，立即生效'}
                      </div>
                    </div>
                  ))}
                </div>
              );
            });
            })()}
            </>}
          </div>
          </div>
        </div>
        <nav className="bottom-nav" aria-label="防线管理">
          {tabs.map((item) => item === '×2狂热' ? (
            <button key={item} className="frenzy" disabled={boostLeft > 0} onClick={state.activateGoldBoost} title="开启 3 分钟双倍金币掉落">
              <strong>×2狂热</strong><small>{boostLeft > 0 ? clock(boostLeft) : '双倍金币'}</small>
            </button>
          ) : (
            <button key={item} aria-current={tab === item ? 'page' : undefined} onClick={() => setTab(item)}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
                <path d={icons[item]} />
              </svg>
              {item}
            </button>
          ))}
        </nav>
        </>}
      </div>
      {!inTrial && state.offline && <div className="settlement" role="dialog" aria-modal="true" aria-labelledby="settlement-title">
        <div className="max-h-[94dvh] overflow-y-auto">
          <div className="flex items-center justify-center gap-3 text-left">
            <img className="size-20 object-contain" src={`${import.meta.env.BASE_URL}assets/ash/advisor/whale_happy.png`} alt="鲸鱼补给官" />
            <div>
              <p className="text-xs font-bold tracking-widest text-teal-200">鲸鱼补给官 · {stageName}</p>
              <h2 id="settlement-title" className="mt-1 text-xl font-black text-white">离线坚守战报</h2>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-300">坚守 {formatOfflineDuration(state.offline.seconds)} · 最多结算 8 小时</p>
          {(() => {
            const cap = getOfflineCapProgress(state.offline.seconds);
            return <div className="mt-2">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-teal-300" style={{ width: `${cap.percent}%` }} />
              </div>
              <div className="mt-1 text-[10px] font-bold text-slate-400">
                {formatOfflineCapLabel(state.offline.seconds)}
              </div>
            </div>;
          })()}
          <dl className="my-4 grid grid-cols-2 divide-x divide-white/10 rounded-xl bg-black/30 py-3 text-xs text-slate-300">
            <div><dt>获得金币</dt><dd className="mt-1 text-lg font-black text-amber-300">🪙 +{formatNum(state.offline.gold)}</dd></div>
            <div><dt>预计击杀丧尸</dt><dd className="mt-1 text-lg font-black text-cyan-200">{formatNum(state.offline.estimatedKills)} 只</dd></div>
          </dl>
          <div className="mb-4 text-sm font-bold text-violet-200">钻石合计 +{state.offline.gems} 💎
            {supplyBonus > 0 && <p className="mt-1 text-xs text-teal-200">已含满 1 小时战备补给 +{supplyBonus} 💎</p>}
          </div>
          <button ref={claimButton} className="w-full rounded-xl bg-amber-300 py-3 font-black text-amber-950 active:scale-95" onClick={state.claimOffline}>一键领取</button>
          <button type="button" className="mt-2 w-full rounded-xl border border-cyan-300/50 bg-cyan-950/60 py-2.5 text-xs font-black text-cyan-100 active:scale-95"
            onClick={state.claimOfflineAndOptimize}>🚀 领奖并一键开机全托管（零钻损耗）</button>
        </div>
      </div>}
    </div>
  );
}
