import type { Progress } from '@/engine/save';
import { getStreakGoldBonus } from './dailyStreak';
import { getFormationDef } from './formations';
import { getGemResonance, getGlobalGemGoldBonus } from './gems';
import { isLastStandActive } from './lastStand';
import { bossMomentumBonusPct } from './bossMomentum';
import { evaluatePowerTier } from './powerTier';
import { getStageWeather } from './weather';
import type { DailyMutator } from './mutators';
import { RELIC_STEP } from './relics';
import { getActiveResonances } from './resonances';
import { activeSynergies, synergyBonuses } from './synergies';
import { chipBonuses } from './tacticalChips';
import { ACTIVE_SKILLS, applySkillCooldownBonuses, combatStats, comboBonus, goldMultiplier, hasDoubleGold, skillCooldown, UNIT_DEFS, unitAttack } from './towerData';

type BuildState = Pick<Progress, 'talentLevels' | 'claimedAchievements' | 'relicLevels' | 'activeChips' | 'units'
  | 'equippedWeapons' | 'claimedMasteryTiers' | 'claimedWeaponCodexTiers' | 'prestigeMedals' | 'heroSpecs' | 'claimedMedals'
  | 'endlessWave' | 'skillLevels' | 'goldBoostUntil'> & {
  equippedGems?: Progress['equippedGems'];
  formationId?: Progress['formationId'];
  activeBuffs?: { id: string; expiresAt: number }[];
  dailyMutator?: DailyMutator | null;
  comboCount?: number;
  comboExpiresAt?: number;
  trialActive?: boolean;
  breachHp?: number;
  breachMaxHp?: number;
  stageIndex?: number;
  streakDays?: number;
  runBossKills?: number;
};

export function computeBuildBreakdown(state: BuildState, now = Date.now()) {
  const { talentLevels, activeBuffs = [], claimedAchievements, relicLevels, activeChips, units, equippedWeapons,
    claimedMasteryTiers, prestigeMedals, heroSpecs, skillLevels } = state;
  const mutator = state.endlessWave && !state.trialActive ? state.dailyMutator ?? null : null;
  const lastStand = isLastStandActive(state.breachHp ?? 0, state.breachMaxHp ?? 0, state.trialActive);
  const weather = getStageWeather(state.stageIndex ?? 0, state.endlessWave, state.trialActive);
  const bossKillsInRun = state.trialActive ? 0 : (state.runBossKills ?? 0);
  const bossMomentumPct = bossMomentumBonusPct(bossKillsInRun);
  const stats = combatStats(talentLevels, activeBuffs, claimedAchievements, now, relicLevels, activeChips, units,
    equippedWeapons, mutator, claimedMasteryTiers, prestigeMedals, heroSpecs, state.claimedMedals, state.claimedWeaponCodexTiers,
    state.equippedGems, state.formationId, lastStand, weather, bossKillsInRun);
  const formation = getFormationDef(state.formationId);
  const chips = chipBonuses(activeChips);
  const combo = !state.trialActive && (state.comboExpiresAt ?? 0) > now ? comboBonus(state.comboCount ?? 0) : 0;
  const doubled = hasDoubleGold(state.trialActive ? 0 : state.goldBoostUntil, activeBuffs, now);
  const gemGoldBonus = getGlobalGemGoldBonus(state.equippedGems);
  const gemResonance = getGemResonance(state.equippedGems);
  const streakGoldBonus = getStreakGoldBonus(state.streakDays ?? 0);
  const goldDropMultiplier = goldMultiplier(talentLevels, relicLevels, equippedWeapons, prestigeMedals, undefined, state.equippedGems, state.streakDays ?? 0)
    * (1 + chips.gold) * (1 + synergyBonuses(units).gold) * (mutator?.modifiers.goldMultiplier ?? 1)
    * (doubled ? 2 : 1) * (1 + combo / 100);
  const resonances = getActiveResonances(equippedWeapons, relicLevels);
  const synergies = activeSynergies(units);
  return {
    attackSources: stats.attackSources,
    attackMultiplier: stats.damage,
    fireRateMultiplier: stats.rate,
    critChance: Math.min(1, stats.critChance),
    critDamage: stats.critDamage,
    skillCooldownReduction: 1 - applySkillCooldownBonuses(1, relicLevels, activeChips, units, mutator, heroSpecs, weather),
    cooldowns: ACTIVE_SKILLS.map(skill => ({ name: skill.name,
      seconds: skillCooldown(skill, skillLevels[skill.id], relicLevels, activeChips, units, mutator, heroSpecs, weather) })),
    goldDropMultiplier, gemGoldBonus, streakGoldBonus, combo, doubled,
    bossDamageBonus: (1 + relicLevels.star * RELIC_STEP.eliteDamage / 100) * (1 + chips.bossDamage) - 1,
    resonances, synergies, mutator, formation, gemResonance, lastStand, weather, bossMomentumPct,
  };
}

export function formatBuildSnapshot(state: BuildState & { peakDpsRecord?: number }, dps: number, now = Date.now()): string {
  const build = computeBuildBreakdown(state, now);
  const tier = evaluatePowerTier(dps).current;
  const topHero = computeHeroDpsShare(state, now)[0];
  const lines = [
    `【五雄末日高楼 v8.0 · ${tier.grade}级 ${tier.title} · 构筑简报】`,
    `⚔️ 理论秒伤：${Math.round(dps).toLocaleString()}　📈 历史峰值：${Math.round(state.peakDpsRecord ?? 0).toLocaleString()}`,
    `💥 总攻击 ×${build.attackMultiplier.toFixed(2)} ｜ 射速 ×${build.fireRateMultiplier.toFixed(2)} ｜ 暴击 ${Math.round(build.critChance * 100)}% / ${Math.round(build.critDamage * 100)}%`,
    `🛡️ 战术阵型：${build.formation.icon} ${build.formation.name} ｜ 宝石共鸣：${build.gemResonance.name}`,
    `✨ 套装共鸣：${build.resonances.length ? build.resonances.map(r => r.name).join('、') : '未激活'}`,
    `🤝 小队羁绊：${build.synergies.length ? build.synergies.map(s => s.name).join('、') : '未激活'}`,
  ];
  if (topHero) {
    lines.push(`👑 核心主力：${topHero.name} Lv.${topHero.level}（理论贡献 ${Math.round(topHero.share * 100)}%）`);
  }
  return lines.join('\n');
}

export interface HeroDpsShareEntry {
  unitId: (typeof UNIT_DEFS)[number]['id'];
  heroId: (typeof UNIT_DEFS)[number]['heroId'];
  name: string;
  color: string;
  level: number;
  dps: number;
  share: number;
}

export function computeHeroDpsShare(state: BuildState, now = Date.now()): HeroDpsShareEntry[] {
  const mutator = state.endlessWave && !state.trialActive ? state.dailyMutator ?? null : null;
  const lastStand = isLastStandActive(state.breachHp ?? 0, state.breachMaxHp ?? 0, state.trialActive);
  const weather = getStageWeather(state.stageIndex ?? 0, state.endlessWave, state.trialActive);
  const bossKillsInRun = state.trialActive ? 0 : (state.runBossKills ?? 0);
  const stats = combatStats(
    state.talentLevels,
    state.activeBuffs ?? [],
    state.claimedAchievements,
    now,
    state.relicLevels,
    state.activeChips,
    state.units,
    state.equippedWeapons,
    mutator,
    state.claimedMasteryTiers,
    state.prestigeMedals,
    state.heroSpecs,
    state.claimedMedals,
    state.claimedWeaponCodexTiers,
    state.equippedGems,
    state.formationId,
    lastStand,
    weather,
    bossKillsInRun,
  );
  const raw: Omit<HeroDpsShareEntry, 'share'>[] = [];
  for (const def of UNIT_DEFS) {
    const unit = state.units[def.id];
    if (!unit?.unlocked) continue;
    const attack = unitAttack(def, unit, stats);
    const expected = attack.damage + attack.critChance * (Math.round(attack.damage * attack.critDamage) - attack.damage);
    const sustainedDamage = expected * attack.corrosion * (1 + attack.burnDamage)
      / ((0.6 + 0.4 / attack.execute) * (1 - attack.executeThreshold));
    const coverage = def.splashRadius ? attack.splash / def.splashRadius : 1;
    const dps = Math.round(sustainedDamage * coverage * (1 + attack.pierce) * attack.pellets * def.fireRate * unit.count * attack.rate);
    raw.push({ unitId: def.id, heroId: def.heroId, name: def.name, color: def.color, level: unit.level, dps });
  }
  const total = raw.reduce((sum, entry) => sum + entry.dps, 0);
  return raw
    .map(entry => ({ ...entry, share: total > 0 ? entry.dps / total : 0 }))
    .sort((a, b) => b.dps - a.dps);
}

export interface AttackFactorDiagnosis {
  activeCount: number;
  totalCore: number;
  bottleneck: string | null;
  hint: string;
}

export function getAttackFactorDiagnosis(
  sources: ReturnType<typeof computeBuildBreakdown>['attackSources'],
): AttackFactorDiagnosis {
  const core: [string, number][] = [
    ['小队羁绊', sources.synergies],
    ['传奇遗物', sources.relics],
    ['永久成就', sources.achievements],
    ['战术芯片', sources.chips],
    ['收藏精通', sources.mastery],
    ['军功勋章', sources.prestige],
  ];
  const activeCount = core.filter(([, v]) => v > 1).length;
  const untapped = core.find(([, v]) => v <= 1);
  if (!untapped) {
    return {
      activeCount,
      totalCore: core.length,
      bottleneck: null,
      hint: `👑 六大核心常驻攻击乘区已全面点亮 (${activeCount}/${core.length})！`,
    };
  }
  return {
    activeCount,
    totalCore: core.length,
    bottleneck: untapped[0],
    hint: `🔍 乘区突破口：「${untapped[0]}」当前 ×1.00，优先点亮可享独立乘算暴涨！`,
  };
}
