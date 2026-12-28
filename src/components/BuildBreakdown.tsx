import { useRef, useState } from 'react';
import { evaluateBuildTips, getBuildReadinessSummary, type AdvisorActionId } from '@/data/buildAdvisor';
import { computeBuildBreakdown, computeHeroDpsShare, formatBuildSnapshot, getAttackFactorDiagnosis } from '@/data/buildBreakdown';
import { getPowerTierGap } from '@/data/powerTier';
import { getNextStreakTier } from '@/data/dailyStreak';
import { localDateKey } from '@/data/eventsAndAchievements';
import { formatGemBonus, formatGemLabel } from '@/data/gems';
import { medalCritPercent } from '@/data/medals';
import { getPrestigeBonuses } from '@/data/prestige';
import { RELIC_DEFS } from '@/data/relics';
import { getNextResonanceGoal, RESONANCE_DEFS } from '@/data/resonances';
import { activeSpec, getSpecCompletionSummary, SPECIALIZATIONS } from '@/data/specializations';
import { getNextSynergyGoal, SYNERGIES } from '@/data/synergies';
import { chipSummary, getChipLoadoutSummary, TACTICAL_CHIPS } from '@/data/tacticalChips';
import { formatNum, getNextUnitTrait, HERO_BUFF_SKILLS, TALENT_DEFS, UNIT_DEFS, UNIT_TRAITS } from '@/data/towerData';
import { formatAffix, weaponLabel } from '@/data/weapons';
import { weaponCodexCritPercent } from '@/data/weaponCodex';
import { cheapestFacilityUpgrade, cheapestRelicUpgrade, cheapestTalentUpgrade, getActivityPlan, type TowerGameState } from '@/store/towerStore';

const mult = (value: number) => `×${value.toFixed(2)}`;
const percent = (value: number) => `${Math.round(value * 100)}%`;

function BuildSheet({ state, dps, now }: { state: TowerGameState; dps: number; now: number }) {
  const [copied, setCopied] = useState(false);
  const build = computeBuildBreakdown(state, now);
  const heroShares = computeHeroDpsShare(state, now);
  const nextSynergy = getNextSynergyGoal(state.units);
  const nextResonance = getNextResonanceGoal(state.equippedWeapons, state.relicLevels);
  const specSummary = getSpecCompletionSummary(state.units, state.heroSpecs);
  const sources = build.attackSources;
  const powerTier = getPowerTierGap(dps);
  const tips = evaluateBuildTips({
    state,
    claimableActivities: getActivityPlan(state, localDateKey()).claimedCount,
    hasCheapestFacility: Boolean(cheapestFacilityUpgrade(state)),
    hasCheapestTalent: Boolean(cheapestTalentUpgrade(state)),
    hasCheapestRelic: Boolean(cheapestRelicUpgrade(state)),
    hasUnlockableUnits: UNIT_DEFS.some(def => !state.units[def.id]?.unlocked && state.gold >= def.baseCost),
  });
  const runTip = (id: AdvisorActionId) => {
    if (id === 'unlock-units') state.unlockAllAffordableUnits();
    else if (id === 'claim-activity') state.claimAllActivityRewards();
    else if (id === 'combine-gems') state.combineAllGems();
    else if (id === 'socket-gems') state.autoSocketBestGems('dps');
    else if (id === 'equip-weapons') state.autoEquipBestWeapons();
    else if (id === 'upgrade-relic') state.upgradeCheapestRelic();
    else if (id === 'upgrade-facility') state.upgradeCheapestFacility();
    else if (id === 'upgrade-talent') state.upgradeCheapestTalent();
  };
  const metrics = [
    ['总攻击', mult(build.attackMultiplier)], ['射速', mult(build.fireRateMultiplier)], ['暴击率', percent(build.critChance)],
    ['暴击伤害', percent(build.critDamage)], ['技能冷却', `-${percent(build.skillCooldownReduction)}`], ['金币掉落', mult(build.goldDropMultiplier)],
    ['首领增伤', `+${percent(build.bossDamageBonus)}`], ['武器共鸣', `${build.resonances.length}/${RESONANCE_DEFS.length}`], ['小队羁绊', `${build.synergies.length}/${SYNERGIES.length}`],
  ];
  const factors: [string, number][] = [
    ['永久成就', sources.achievements], ['传奇遗物', sources.relics], ['小队羁绊', sources.synergies],
    ['战术芯片', sources.chips], ['收藏精通', sources.mastery], ['军功勋章', sources.prestige],
    ['英雄增益', sources.buff], ['烈焰护盾专精', sources.specialization],
  ];
  if (build.formation.id !== 'balanced') factors.push([`${build.formation.icon} ${build.formation.name}`, sources.formation]);
  if (build.gemResonance.tier > 0) factors.push([`💎 ${build.gemResonance.name}`, sources.gemResonance]);
  if (build.lastStand) factors.push(['🔥 破釜沉舟', sources.lastStand]);
  if (build.weather.damageMult !== 1) factors.push([`${build.weather.icon} ${build.weather.name}`, sources.weather]);
  if (build.bossMomentumPct > 0) factors.push(['👑 首领猎手势能', sources.bossMomentum]);
  if (build.mutator) factors.push([`今日异变 · ${build.mutator.name}`, sources.mutator]);
  const effects = [
    ...TALENT_DEFS.filter(def => state.talentLevels[def.id] && def.id !== 'wallArmor')
      .map(def => `${def.name} · ${def.effect} +${def.step * state.talentLevels[def.id]}%`),
    ...RELIC_DEFS.filter(def => state.relicLevels[def.id]).map(def => `${def.name} · ${def.summary(state.relicLevels[def.id])}`),
    ...TACTICAL_CHIPS.flatMap(chip => {
      const count = state.activeChips.filter(id => id === chip.id).length;
      return count ? [`${chip.name} ×${count} · ${chipSummary(chip.id, count)}`] : [];
    }),
    ...build.synergies.map(item => `${item.name} · ${item.description}`),
    ...build.resonances.map(item => `${item.name} · ${item.description}`),
    ...state.activeBuffs.filter(buff => buff.expiresAt > now).map(buff => {
      const hero = HERO_BUFF_SKILLS.find(skill => skill.id === buff.id);
      return `${buff.title} · ${hero?.description ?? (buff.id === 'overdrive' ? '射速 ×1.6' : '射速 ×1.35 · 暴击率 +15%')}`;
    }),
  ];
  if (state.prestigeMedals) effects.push(`军功勋章 · 金币 ${mult(getPrestigeBonuses(state.prestigeMedals).goldMult)}`);
  if (state.claimedMedals.length) effects.push(`荣誉挑战勋章 ×${state.claimedMedals.length} · 全队暴击伤害 +${medalCritPercent(state.claimedMedals)}%`);
  if (state.claimedWeaponCodexTiers.length) effects.push(`专属武器图鉴 · 全队暴击率 +${weaponCodexCritPercent(state.claimedWeaponCodexTiers)}%`);
  if (build.gemGoldBonus > 0) effects.push(`赏金金钻共鸣 · 全队金币掉落 +${build.gemGoldBonus}%`);
  if (build.streakGoldBonus > 0) {
    const nextStreak = getNextStreakTier(state.streakDays);
    effects.push(`🔥 每日连签加成 (${state.streakDays}天) · 全队金币掉落 +${build.streakGoldBonus}%${nextStreak ? `（再签 ${nextStreak.daysRemaining} 天升至 +${nextStreak.bonusPct}%）` : '（已达满档）'}`);
  }
  if (build.gemResonance.tier > 0) effects.push(`💎 ${build.gemResonance.name} · ${build.gemResonance.description}`);
  if (build.lastStand) effects.push('🔥 破釜沉舟激活 · 防线 ≤ 30% 时全队伤害 +25% · 射速 +15% · 击退 +20%');
  if (build.weather.id !== 'clear') effects.push(`${build.weather.icon} 战地天气 · ${build.weather.name}：${build.weather.description}`);
  if (build.bossMomentumPct > 0) effects.push(`👑 首领猎手势能 · 本局击杀首领加成全队伤害 +${build.bossMomentumPct}%`);
  if (build.formation.id !== 'balanced') effects.push(`${build.formation.icon} ${build.formation.name} · ${build.formation.description}`);
  if (build.doubled) effects.push('双倍金币生效中 · 金币卡与冰霜领域不叠加');
  if (build.combo) effects.push(`连杀狂热 · 金币 +${build.combo}%`);
  if (build.mutator) effects.push(`${build.mutator.name} · ${build.mutator.description}`);
  return <>
    <div className="mb-2.5 rounded-xl border border-white/10 bg-slate-950/75 px-3 py-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-md px-2 py-0.5 text-sm font-black text-slate-950" style={{ background: powerTier.current.color }}>
            {powerTier.current.grade}
          </span>
          <div>
            <div className="font-black text-slate-100">{powerTier.current.title}</div>
            <div className="text-[11px] text-slate-400">
              {powerTier.next
                ? `距离 ${powerTier.next.grade} (${powerTier.next.title})：${powerTier.progressPct}% · 还差 ${formatNum(powerTier.dpsNeeded)} DPS`
                : '已达最高战力段位！'}
            </div>
          </div>
        </div>
        {powerTier.next && <span className="font-mono text-[11px] text-amber-200">目标 {formatNum(powerTier.next.minDps)}</span>}
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800" aria-hidden="true">
        <div className="h-full rounded-full transition-all" style={{ width: `${powerTier.progressPct}%`, background: powerTier.current.color }} />
      </div>
    </div>
    {!state.trialActive && <button type="button" disabled={!!state.offline}
      className="mb-2.5 w-full rounded-lg border border-amber-300/60 bg-gradient-to-r from-amber-500/20 via-teal-500/20 to-cyan-500/20 py-2 text-xs font-black text-amber-100"
      onClick={() => state.runFullOptimization()}>
      🚀 一键全能战力拉满（收菜 + 集结 + 宝石 + 换装 + 强化）
    </button>}
    {specSummary.pendingCount > 0 && !state.trialActive && <div className="mb-2.5 flex items-center justify-between gap-2 rounded-xl border border-amber-300/45 bg-amber-950/35 px-3 py-2 text-xs">
      <span className="font-bold text-amber-100">🌟 有 {specSummary.pendingCount} 名 Lv.15+ 干员未配专精</span>
      <button type="button" className="shrink-0 rounded-md border border-amber-300/60 bg-amber-300/20 px-2.5 py-1 text-[11px] font-black text-amber-100"
        onClick={() => state.applyRecommendedSpecs()}>⚡ 一键配齐</button>
    </div>}
    {(() => {
      const readiness = getBuildReadinessSummary(tips);
      return tips.length > 0 ? <div className="mb-2.5 rounded-xl border border-teal-300/30 bg-teal-950/35 p-2.5">
        <div className="mb-1.5 text-xs font-black text-teal-200">{readiness.headline}</div>
        <div className="space-y-1.5">
          {tips.map(tip => <div key={tip.id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-950/75 px-2.5 py-1.5 text-xs">
            <div className="min-w-0">
              <div className="font-bold text-slate-100">{tip.icon} {tip.title}</div>
              <div className="text-[11px] text-slate-400">{tip.detail}</div>
            </div>
            <button type="button" className="shrink-0 rounded-md border border-amber-300/50 bg-amber-300/15 px-2.5 py-1 text-[11px] font-black text-amber-100"
              onClick={() => runTip(tip.id)}>{tip.actionLabel}</button>
          </div>)}
        </div>
      </div> : <div className="mb-2.5 rounded-xl border border-emerald-300/25 bg-emerald-950/25 px-3 py-2 text-xs font-bold text-emerald-200">
        {readiness.headline}
      </div>;
    })()}
    <dl className="build-metrics">
      {metrics.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
    <h3 className="mb-1 text-xs font-black text-amber-200">全队攻击乘区 · 各项相乘</h3>
    <dl className="build-factors">
      {factors.map(([label, value]) => <div key={label} data-active={value !== 1}><dt>{label}</dt><dd>{mult(value)}</dd></div>)}
    </dl>
    <p className="mt-1 mb-2 text-[11px] font-bold text-cyan-200/90">{getAttackFactorDiagnosis(sources).hint}</p>
    {heroShares.length > 0 && <div className="my-2.5 rounded-xl border border-white/10 bg-slate-950/65 p-2.5 text-xs">
      <div className="mb-1.5 font-black text-cyan-200">📊 五雄理论秒伤贡献占比</div>
      <div className="space-y-1.5">
        {heroShares.map((entry, idx) => <div key={entry.unitId}>
          <div className="mb-0.5 flex items-center justify-between gap-2 text-[11px]">
            <span className="font-bold text-slate-100">{idx === 0 ? '👑 ' : ''}{entry.name} <small className="text-slate-400">Lv.{entry.level}</small></span>
            <span className="font-mono text-amber-200">{formatNum(entry.dps)} · {Math.round(entry.share * 100)}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div className="h-full rounded-full" style={{ width: `${Math.max(3, Math.round(entry.share * 100))}%`, background: entry.color }} />
          </div>
        </div>)}
      </div>
    </div>}
    {nextSynergy && <div className="mb-2.5 rounded-xl border border-amber-300/25 bg-amber-950/25 px-3 py-2 text-xs">
      <div className="font-black text-amber-200">🤝 下一小队羁绊 · {nextSynergy.synergy.name}</div>
      <div className="mt-0.5 text-[11px] text-slate-300">
        还差 <b className="text-cyan-200">{nextSynergy.missingCount}/{nextSynergy.totalRequired}</b> 名干员{nextSynergy.synergy.minLevel > 1 ? `达到 Lv.${nextSynergy.synergy.minLevel}` : '解锁上阵'} · 激活后：{nextSynergy.synergy.description}
      </div>
    </div>}
    {nextResonance && (() => {
      const heroName = UNIT_DEFS.find(u => u.heroId === nextResonance.resonance.heroId)?.name ?? nextResonance.resonance.heroId;
      const relicName = RELIC_DEFS.find(r => r.id === nextResonance.resonance.relicId)?.name ?? nextResonance.resonance.relicId;
      const missing: string[] = [];
      if (nextResonance.needsWeapon) missing.push(`${heroName}史诗+专属武器`);
      if (nextResonance.needsRelic) missing.push(`遗物「${relicName}」`);
      return <div className="mb-2.5 rounded-xl border border-violet-300/25 bg-violet-950/25 px-3 py-2 text-xs">
        <div className="font-black text-violet-200">✨ 下一武器共鸣 · {nextResonance.resonance.name}</div>
        <div className="mt-0.5 text-[11px] text-slate-300">
          缺 <b className="text-amber-200">{missing.join(' + ')}</b> · 激活后：{nextResonance.resonance.description}
        </div>
      </div>;
    })()}
    <details><summary>全队效果与技能冷却</summary>
      {state.activeChips.length > 0 && (() => {
        const cs = getChipLoadoutSummary(state.activeChips);
        return <div className="font-bold text-amber-200">
          本局战术芯片：共 {cs.total} 枚（{cs.unique} 种 · 史诗 {cs.epic} / 稀有 {cs.rare} / 普通 {cs.common}）
        </div>;
      })()}
      {effects.map(effect => <div key={effect}>{effect}</div>)}
      <div>含技能等级：{build.cooldowns.map(skill => `${skill.name} ${skill.seconds.toFixed(1)} 秒`).join(' · ')}</div>
    </details>
    <details><summary>个人武器、专精与特性</summary>
      {UNIT_DEFS.filter(def => state.units[def.id].unlocked).map(({ id, heroId, name }) => {
        const weapon = state.equippedWeapons[heroId];
        const gem = state.equippedGems[heroId];
        const spec = SPECIALIZATIONS[heroId].find(item => item.id === activeSpec(state.units, state.heroSpecs, id));
        return <div key={id}>
          <b className="text-teal-200">{name} · Lv.{state.units[id].level}</b>
          <div>{weapon ? `${weaponLabel(weapon)} · ${weapon.affixes.map(affix => formatAffix(affix, weapon.enhanceLevel)).join(' / ')}` : '未装备专属武器'}</div>
          <div>{gem ? `${formatGemLabel(gem.type, gem.tier)} · ${formatGemBonus(gem.type, gem.tier)}` : '未镶嵌元素宝石'}</div>
          {spec && <div>{spec.name} · {spec.description}</div>}
          {UNIT_TRAITS[id].filter(trait => trait.level <= state.units[id].level).map(trait =>
            <div key={trait.level}>{trait.name} · {trait.description}</div>)}
          {(() => {
            const nt = getNextUnitTrait(id, state.units[id].level);
            return nt
              ? <div className="text-amber-200/90">🎯 下一特性 (Lv.{nt.trait.level} · 差{nt.levelsRemaining}级)：{nt.trait.name} · {nt.trait.description}</div>
              : <div className="text-teal-300/90">🏆 全部特性已觉醒</div>;
          })()}
        </div>;
      })}
    </details>
    <button type="button" className="mt-2.5 w-full rounded-lg border border-cyan-300/40 bg-cyan-300/10 py-2 text-xs font-black text-cyan-100"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(formatBuildSnapshot(state, dps, now));
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}>
      {copied ? '✓ 已复制构筑简报！' : '📋 复制当前构筑简报'}
    </button>
  </>;
}

export default function DefensePower({ state, dps, now }: { state: TowerGameState; dps: number; now: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return <>
    <h2><button className="text-left" aria-haspopup="dialog" onClick={() => { setOpen(true); dialog.current?.showModal(); }}>
      防守 <span className="font-mono text-slate-300 underline decoration-dotted underline-offset-2">DPS ⓘ<b className="text-amber-200">{formatNum(dps)}</b></span>
    </button></h2>
    <dialog ref={dialog} className="armory tactical-dialog build-sheet" data-live-combat aria-labelledby="build-title" onClose={() => setOpen(false)}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <section>
        <button className="tactical-close" aria-label="关闭战力总览" onClick={() => dialog.current?.close()}>×</button>
        <h2 id="build-title">📈 实时战力乘区总览</h2>
        <p>{state.battlePaused || state.gameOver || state.chipOptions.length ? '战斗已暂停' : '战斗继续中'} · 实测含技能与设施，不计溢出伤害</p>
        <dl className="build-metrics build-dps">
          <div><dt>理论秒伤</dt><dd>{formatNum(dps)}</dd></div>
          <div><dt>实测近3秒秒伤</dt><dd>{formatNum(state.liveDps)}</dd></div>
        </dl>
        {open && <BuildSheet state={state} dps={dps} now={now} />}
      </section>
    </dialog>
  </>;
}
