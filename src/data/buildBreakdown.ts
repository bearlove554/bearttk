import type { Progress } from '@/engine/save';
import { getFormationDef } from './formations';
import { getGemResonance, getGlobalGemGoldBonus } from './gems';
import { isLastStandActive } from './lastStand';
import { getStageWeather } from './weather';
import type { DailyMutator } from './mutators';
import { RELIC_STEP } from './relics';
import { getActiveResonances } from './resonances';
import { activeSynergies, synergyBonuses } from './synergies';
import { chipBonuses } from './tacticalChips';
import { ACTIVE_SKILLS, applySkillCooldownBonuses, combatStats, comboBonus, goldMultiplier, hasDoubleGold, skillCooldown } from './towerData';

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
};

export function computeBuildBreakdown(state: BuildState, now = Date.now()) {
  const { talentLevels, activeBuffs = [], claimedAchievements, relicLevels, activeChips, units, equippedWeapons,
    claimedMasteryTiers, prestigeMedals, heroSpecs, skillLevels } = state;
  const mutator = state.endlessWave && !state.trialActive ? state.dailyMutator ?? null : null;
  const lastStand = isLastStandActive(state.breachHp ?? 0, state.breachMaxHp ?? 0, state.trialActive);
  const weather = getStageWeather(state.stageIndex ?? 0, state.endlessWave, state.trialActive);
  const stats = combatStats(talentLevels, activeBuffs, claimedAchievements, now, relicLevels, activeChips, units,
    equippedWeapons, mutator, claimedMasteryTiers, prestigeMedals, heroSpecs, state.claimedMedals, state.claimedWeaponCodexTiers,
    state.equippedGems, state.formationId, lastStand, weather);
  const formation = getFormationDef(state.formationId);
  const chips = chipBonuses(activeChips);
  const combo = !state.trialActive && (state.comboExpiresAt ?? 0) > now ? comboBonus(state.comboCount ?? 0) : 0;
  const doubled = hasDoubleGold(state.trialActive ? 0 : state.goldBoostUntil, activeBuffs, now);
  const gemGoldBonus = getGlobalGemGoldBonus(state.equippedGems);
  const gemResonance = getGemResonance(state.equippedGems);
  const goldDropMultiplier = goldMultiplier(talentLevels, relicLevels, equippedWeapons, prestigeMedals, undefined, state.equippedGems)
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
    goldDropMultiplier, gemGoldBonus, combo, doubled,
    bossDamageBonus: (1 + relicLevels.star * RELIC_STEP.eliteDamage / 100) * (1 + chips.bossDamage) - 1,
    resonances, synergies, mutator, formation, gemResonance, lastStand, weather,
  };
}
