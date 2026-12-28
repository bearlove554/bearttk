import Phaser from 'phaser';
import {
  ACTIVE_SKILLS,
  HERO_BUFF_SKILLS,
  UNIT_DEFS,
  combatStats,
  formatNum,
  skillMultiplier,
  unitAttack,
  wallHeightMeters,
  type ActiveSkillDef,
  type BuffId,
  type HeroId,
  type UnitDef,
} from '@/data/towerData';
import { useTowerStore, type TowerGameState } from '@/store/towerStore';
import { setBgmTempo } from '@/engine/bgm';
import { triggerHaptic } from '@/engine/haptics';
import { playSfx } from '@/engine/sfx';
import { BOSS_DEFS, targetDamage } from '@/data/relics';
import { BOSS_ABILITIES, computeBossHealAmount, computeBossShieldHp, getBossAbility, resolveBossShieldHit } from '@/data/bossAbilities';
import { getFacilityStats } from '@/data/facilities';
import { getSkillRuneModifiers, runeEffects } from '@/data/skillRunes';
import { battleWave, isEliteWave, waveSpawnPace } from '@/data/stages';
import { pickFieldEvent } from '@/data/fieldEvents';
import type { ThemeId } from '@/data/themes';
import { WALL_SKINS } from '@/data/wallSkins';
import { nextStory } from '@/data/storyComics';
import { applyStatusDamage, synergyBonuses } from '@/data/synergies';
import { chipBonuses } from '@/data/tacticalChips';
import { selectTargetZombie } from '@/data/targeting';
import { isLastStandActive } from '@/data/lastStand';
import { getStageWeather } from '@/data/weather';
import { clampUltimateEnergy, computeUltimateDamage, ULTIMATE_MAX_ENERGY } from '@/data/ultimate';
import { WEAPON_RARITIES, type Weapon } from '@/data/weapons';
import { SupplyDrop } from './SupplyDrop';
import { RooftopBanter } from './RooftopBanter';
import { BossMeteor } from './BossMeteor';
import { drawDrone, drawGrid, drawTurret } from './facilityVisuals';
import { formatCompactDamage, getProjectileVisualTier, getWallVisualTier, PROJECTILE_COLORS, SKILL_CALLOUTS } from './combatVisuals';

export { getProjectileVisualTier, SKILL_CALLOUTS } from './combatVisuals';

const battleOverlayOpen = (state: TowerGameState) => state.titleSplashOpen || !!state.activeStoryId || !!nextStory(state);
const battlePaused = (state: TowerGameState) => state.battlePaused || !!state.trialResult || state.gameOver || !!state.offline || state.chipOptions.length > 0
  || document.hidden || !!document.querySelector('dialog[open]:not([data-live-combat])');
const DPS_WINDOW_SECONDS = 3;
const TRIAL_SCENE = 'DpsTrialArena';

const W = 440;
const H = 430;
const GROUND_Y = 406;
const TOWER_LEFT = 76;
const TOWER_W = 58;
const WALL_RIGHT = TOWER_LEFT + TOWER_W; // 134
const TURRET_X = WALL_RIGHT + 10;
const TURRET_HIT = {
  splash: 0, knockback: 0, slowMs: 0, corrosion: 1, execute: 1, bossDamage: 1, healEvery: 0,
  eliteDamage: 1, shockDamage: 0, burnDamage: 0, slowBonus: 0, freezeChance: 0, slowCritBonus: 0,
  executeThreshold: 0, killEnergy: 0, critKillGold: 0,
};
const BURN_SOURCES = ['shotgunner', 'sniper', 'skill'] as const;
const BURN_TICKS = 4;
const BURN_INTERVAL = 250;
const DEFAULT_DROP_POINT = { x: (WALL_RIGHT + W) / 2, y: GROUND_Y - 18 };
const nextFieldDelay = () => 75 + Math.random() * 20;
const STRIKE_WIDTH = (W - WALL_RIGHT) / 4;
const PX_PER_METER = 10.6; // 30m = 318px tall!

const CHAPTERS = [
  { background: 'bg_oldtown', sheet: 'boss_ch1_hd', flip: false, weather: 'embers', moonX: 366, moonY: 110 },
  { background: 'bg_harbor', sheet: 'boss_ch2_hd', flip: true, weather: 'rain', moonX: 374, moonY: 208 },
  { background: 'bg_refinery', sheet: 'boss_ch3_hd', flip: true, weather: 'forge', moonX: 319, moonY: 114 },
  { background: 'bg_dam', sheet: 'boss_ch4_hd', flip: true, weather: 'snow', moonX: 304, moonY: 108 },
];
const SPOTLIGHTS: Record<ThemeId, { lamp: number; outer: number; core: number }> = {
  'cyber-night': { lamp: 0xfef9c3, outer: 0x7be6ff, core: 0xffd373 },
  'blood-moon': { lamp: 0xff384d, outer: 0xff284c, core: 0xffba53 },
  'aurora-frost': { lamp: 0x59dfff, outer: 0x50caff, core: 0xaafff6 },
};
const MOBS = {
  walker: { name: '行尸', hp: 58, speed: 48, gold: 10, size: 40, flip: true, fps: 7 },
  runner: { name: '疾行尸', hp: 42, speed: 76, gold: 10, size: 36, flip: true, fps: 12 },
  brute: { name: '巨尸', hp: 140, speed: 32, gold: 22, size: 55, flip: true, fps: 5 },
  shield: { name: '防爆盾尸', hp: 96, speed: 34, gold: 18, size: 47, flip: false, fps: 6 },
  spitter: { name: '酸液自爆尸', hp: 64, speed: 54, gold: 14, size: 42, flip: false, fps: 8 },
  flyer: { name: '尖啸飞蝠', hp: 38, speed: 65, gold: 14, size: 46, flip: true, fps: 11 },
};
const AURAS: Record<HeroId, string> = {
  yanxiong: 'aura_might', laopeng: 'aura_bulwark', laosi: 'aura_zealot',
  xiaoshuo: 'aura_fire', wangmengxin: 'aura_verdict',
};
const ESCORTS = [['runner', 'runner'], ['runner', 'shield'], ['shield', 'spitter'], ['flyer', 'shield']] as const;
const ASH_SHEETS = [
  ...UNIT_DEFS.map(({ heroId }) => ({ key: `hero_${heroId}_hd`, size: 96, fps: 6 })),
  ...Object.entries(MOBS).map(([kind, { fps }]) => ({ key: `mob_${kind}_hd`, size: 96, fps })),
  ...CHAPTERS.map(({ sheet }) => ({ key: sheet, size: 144, fps: 5 })),
];
const PIXEL_FONT = 'FusionPixel, Consolas, Microsoft YaHei, monospace';
const POPUP_LIMIT = { high: 24, smooth: 12 };
const IMPACT_COLORS = [0xfffcdf, 0xffc354, 0xff8d32];
const SHIELD_COLORS = [0xffffff, 0x95e8ff, 0xffdc75];
const ASH_COLORS = [0x242233, 0x553841, 0xb54830, 0xff8248];
const ELITE_ASH = [0xffdf58, 0xba78ff, 0xfff2af];
const BOSS_ASH = [0xff3655, 0xffbc47, 0xe63872];
const POPUP_PRIORITY = { normal: 0, zap: 1, slayer: 2, reward: 3, heavy: 3, notice: 4 };
type PopupKind = keyof typeof POPUP_PRIORITY;
type HitEffect = 'normal' | 'zap' | 'execute' | 'slayer';

interface CombatPopup {
  label: Phaser.GameObjects.Text;
  priority: number;
  startY: number;
  age: number;
  duration: number;
  punch: boolean;
}
const SKILL_FX = {
  missile: { fps: 16, originX: 0.5, originY: 0.79 },
  lightning: { fps: 13, originX: 0.59, originY: 0.89 },
  barrage: { fps: 16, originX: 0.5, originY: 0.7 },
  frost: { fps: 17, originX: 0.5, originY: 0.59 },
  shockwave: { fps: 16, originX: 0.5, originY: 0.5 },
};
type SkillFx = keyof typeof SKILL_FX;
type VisualTier = ReturnType<typeof getProjectileVisualTier>;
const SHOT_SOUNDS: Record<string, Parameters<typeof playSfx>[0]> = {
  rifleman: 'rifle', shotgunner: 'shotgun', frostmage: 'frost', rocket: 'rocket', sniper: 'sniper',
};

interface GunEffect {
  golden: boolean;
  x: number;
  y: number;
  angle: number;
  age: number;
  velocity: number;
}

interface RoofHero {
  unitId: string;
  heroId: HeroId;
  sprite: Phaser.GameObjects.Sprite;
  aura: Phaser.GameObjects.Sprite;
  fireTimer: number;
}

interface Zombie {
  id: number;
  kind: keyof typeof MOBS | 'boss';
  type: Zombie['kind'] | 'golden';
  isElite: boolean;
  isBoss: boolean;
  elite?: { aura: Phaser.GameObjects.Graphics; tag: Phaser.GameObjects.Text };
  treasureTag?: Phaser.GameObjects.Text;
  enraged: boolean;
  sprite: Phaser.GameObjects.Sprite;
  hpBar: Phaser.GameObjects.Graphics;
  x: number;
  y: number;
  vy: number;
  hp: number;
  maxHp: number;
  speed: number;
  gold: number;
  slowUntil: number;
  deepSlowUntil: number;
  slowBonus: number;
  frozenUntil: number;
  chillUntil: number;
  flashUntil: number;
  critFlashUntil: number;
  burnUntil: number;
  burns?: Partial<Record<typeof BURN_SOURCES[number], { damage: number; ticks: number; next: number; healEvery: number }>>;
  alive: boolean;
}

interface Boss extends Zombie {
  ability: ReturnType<typeof getBossAbility>;
  cooldownMs: number;
  phase: NonNullable<TowerGameState['bossHud']>['phase'];
  phaseMs: number;
  shieldHp: number;
  healed: number;
  telegraph?: Phaser.GameObjects.Text;
  meteor?: BossMeteor;
}

interface Bullet {
  unitId: string;
  tier: VisualTier;
  gfx: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  critical: boolean;
  attack: Pick<ReturnType<typeof unitAttack>, 'damage' | keyof typeof TURRET_HIT>;
  hitsLeft: number;
  hitIds: Set<number>;
  color: number;
  life: number;
}

interface FlyingCoin {
  gfx: Phaser.GameObjects.Graphics;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

type DropPoint = { x: number; y: number };

export class ZombieTowerScene extends Phaser.Scene {
  private backdrop!: Phaser.GameObjects.Image;
  private themeSky!: Phaser.GameObjects.Graphics;
  private themeId?: ThemeId;
  private weather!: Phaser.GameObjects.Graphics;
  private graphicsQuality?: TowerGameState['graphicsQuality'];
  private sceneTime = 0;
  private nextWeatherFrame = 0;
  private nextFacilityFrame = 0;
  private gunGfx!: Phaser.GameObjects.Graphics;
  private readonly flecks = Array.from({ length: 160 }, () => ({
    x: 0, y: 0, vx: 0, vy: 0, age: 0, duration: 0, size: 0, color: 0,
  }));
  private fleckCount = 0;
  private gunEffects: GunEffect[] = [];
  private sparks: { x: number; y: number; color: number; age: number }[] = [];
  private sceneEngine?: TowerGameState['engine'];
  private boss?: Boss;
  private nextBossSync = 0;
  private wallGfx!: Phaser.GameObjects.Graphics;
  private facilityGfx!: Phaser.GameObjects.Graphics;
  private gridTimer = 0;
  private turretTimer = 0;
  private repairTimer = 0;
  private turretAngle = 0.25;
  private zapPoints: DropPoint[] = [];
  private zapUntil = 0;
  private beamUntil = 0;
  private nextCritNova = 0;
  private nextCritBurst = 0;
  private nextLegendBurst = 0;
  private skillEffects!: Phaser.GameObjects.Group;
  private readonly skillTimers = new Set<Phaser.Time.TimerEvent>();
  private callouts!: HTMLDivElement;
  private ultimateBanner?: HTMLDivElement;
  private calloutRows = 1;
  private sniperKills = 0;
  private spotlightGfx!: Phaser.GameObjects.Graphics;
  private energyGfx!: Phaser.GameObjects.Graphics;
  private aegisGfx!: Phaser.GameObjects.Graphics;
  private nextEnergyFrame = 0;
  private rulerTexts: Phaser.GameObjects.Text[] = [];
  private roofHeroes: RoofHero[] = [];
  private zombies: Zombie[] = [];
  private zombiesDirty = false;
  private bullets: Bullet[] = [];
  private coins: FlyingCoin[] = [];
  private pileHeightText!: Phaser.GameObjects.Text;

  private nextZombieId = 1;
  private spawnTimer = 0.05;
  private openingWave = false;
  private wave = battleWave(0, 0, 0);
  private drop?: SupplyDrop;
  private dropTimer = 0;
  private fieldTimer = 0;
  private readonly banter = new RooftopBanter(this);
  private airstrike?: {
    shadow: Phaser.GameObjects.Graphics; elapsed: number; next: number; damage: number; lanes: Zombie[][];
  };
  private readonly strikeFx = new Set<Phaser.GameObjects.Sprite>();
  private lastKillPoint?: DropPoint;
  private weaponDrops: { weapon: Weapon; point: DropPoint }[] = [];
  private weaponFx?: { beam: Phaser.GameObjects.Graphics; label: Phaser.GameObjects.Text; color: number; age: number };
  private waveZombiesSpawned = 0;
  private autoCastTimer = 0.8;
  private autoUpgradeElapsed = 0;
  private activePopups: CombatPopup[] = [];
  private popupPool: Phaser.GameObjects.Text[] = [];
  private pendingDamage: Record<string, number> | null = null;
  private dpsTime = 0;
  private nextDpsSync = 0;
  private dpsSamples: { time: number; damage: number }[] = [];
  private nextDamageSync = 0;

  public constructor(private readonly campaignEngine?: TowerGameState['engine']) {
    super(campaignEngine ? TRIAL_SCENE : 'ZombieTowerScene');
  }

  public preload(): void {
    if (this.campaignEngine) return;
    const assets = `${import.meta.env.BASE_URL}assets`;
    for (const { background } of CHAPTERS) {
      this.load.image(background, `${assets}/bg/${background}.png`);
    }
    for (const { key, size } of ASH_SHEETS) {
      this.load.spritesheet(key, `${assets}/ash/sprites/${key}.webp`, { frameWidth: size, frameHeight: size });
    }
    for (const key of Object.values(AURAS)) {
      const frame = key === 'aura_bulwark' ? { frameWidth: 72, frameHeight: 22 } : { frameWidth: 60, frameHeight: 18 };
      this.load.spritesheet(key, `${assets}/ash/fx/${key}.webp`, frame);
    }
    this.load.spritesheet('nova_impact', `${assets}/ash/fx/nova_impact.webp`, { frameWidth: 456, frameHeight: 144 });
    for (const name of Object.keys(SKILL_FX)) {
      this.load.spritesheet(`fx-${name}`, `${assets}/ash/fx/fx_${name}.webp`, { frameWidth: 128, frameHeight: 128 });
    }
  }

  public create(): void {
    for (const { key, fps } of ASH_SHEETS) this.createAnimation(key, fps);
    for (const key of Object.values(AURAS)) this.createAnimation(key, 10);
    this.createAnimation('nova_impact', 10, 0);
    for (const [name, { fps }] of Object.entries(SKILL_FX)) this.createAnimation(`fx-${name}`, fps, 0);
    this.skillEffects = this.add.group();
    this.callouts = document.createElement('div');
    this.callouts.className = 'skill-callouts';
    this.game.canvas.parentElement?.append(this.callouts);
    const chapter = CHAPTERS[0];
    this.backdrop = this.add.image(0, 0, chapter.background).setOrigin(0).setDisplaySize(W, H).setDepth(-100);
    this.themeSky = this.add.graphics().setDepth(-95);
    this.weather = this.add.graphics().setDepth(-90);
    this.gunGfx = this.add.graphics().setDepth(46);
    this.spotlightGfx = this.add.graphics().setDepth(12).setBlendMode(Phaser.BlendModes.ADD);
    this.wallGfx = this.add.graphics().setDepth(20);
    this.energyGfx = this.add.graphics().setDepth(28).setBlendMode(Phaser.BlendModes.ADD);
    this.aegisGfx = this.add.graphics().setDepth(48).setVisible(false);
    this.facilityGfx = this.add.graphics().setDepth(41);
    this.pileHeightText = this.add
      .text(WALL_RIGHT + 14, GROUND_Y - 14, '', {
        color: '#fde68a',
        fontFamily: PIXEL_FONT,
        fontSize: '10px',
        fontStyle: 'bold',
        stroke: '#0d121a',
        strokeThickness: 3,
      })
      .setDepth(55);

    const engine: TowerGameState['engine'] = {
      onWallUpgraded: () => {
        this.rebuildContainerWall();
        const state = useTowerStore.getState();
        if (state.battlePaused) {
          const smooth = state.graphicsQuality === 'smooth';
          this.drawFacilities(smooth);
          if (getWallVisualTier(state.wallLevel) === 3) this.drawEnergyWall(this.sceneTime, smooth);
          if (state.wallAegisUntil > state.getCombatTime()) this.drawWallAegis(this.sceneTime, smooth);
          return;
        }
        this.spawnBlast(TOWER_LEFT + TOWER_W / 2, this.getRoofY(), 78, 0xffcd32, true);
      },
      onUnitsChanged: () => {
        const { units, battlePaused, graphicsQuality } = useTowerStore.getState();
        if (UNIT_DEFS.some(def => units[def.id]?.unlocked && !this.roofHeroes.some(actor => actor.unitId === def.id))) {
          this.rebuildRoofSquad();
        } else if (battlePaused) {
          this.updateRoofEffects(this.sceneTime, graphicsQuality === 'smooth');
        }
      },
      onSkill: (skillId) => this.executeActiveSkill(skillId),
      onHeroBuff: (buffId) => this.showHeroBuff(buffId),
      onWallAegis: () => this.activateWallAegis(),
      onUltimate: () => this.executeUltimate(),
      onWeaponDrop: (weapon, point = DEFAULT_DROP_POINT) => this.weaponDrops.push({ weapon, point }),
      onRestart: () => this.resetScene(),
      onResetDamage: () => this.flushDamage(),
      onTrialChange: active => {
        this.resetLiveDps();
        if (this.campaignEngine) {
          if (active) this.resetScene();
          else this.campaignEngine.onTrialChange?.(false);
        } else if (active) {
          this.flushDamage();
          this.resetFieldEvents();
          this.callouts.replaceChildren();
          this.ultimateBanner?.remove();
          this.ultimateBanner = undefined;
          this.game.scene.sleep(this);
          this.game.scene.add(TRIAL_SCENE, new ZombieTowerScene(engine), true);
        } else {
          useTowerStore.getState().registerEngine(engine);
          this.game.scene.remove(TRIAL_SCENE);
          this.game.scene.wake(this);
          engine.onUnitsChanged?.();
        }
      },
    };
    this.sceneEngine = engine;
    useTowerStore.getState().registerEngine(engine);

    const resetTempo = () => {
      if (useTowerStore.getState().engine === engine) setBgmTempo(1);
    };
    const syncPause = () => {
      const state = useTowerStore.getState();
      if (state.engine !== engine) return;
      if (state.battlePaused && this.sys.isActive()) {
        this.sys.pause();
        this.flushDamage();
        if (!this.campaignEngine) state.pauseOverclock(true);
      } else if (!state.battlePaused && this.sys.isPaused()) {
        this.tweens.getDelta(true);
        this.sys.resume();
        if (!this.campaignEngine) state.pauseOverclock(battlePaused(state) || battleOverlayOpen(state));
      } else return;
      const playState = state.battlePaused ? 'paused' : 'running';
      this.callouts.querySelectorAll('span').forEach(label => { label.style.animationPlayState = playState; });
      if (this.ultimateBanner) this.ultimateBanner.style.animationPlayState = playState;
    };
    this.events.once(Phaser.Scenes.Events.CREATE, syncPause);
    this.events.on(Phaser.Scenes.Events.WAKE, syncPause);
    this.events.on(Phaser.Scenes.Events.PAUSE, resetTempo);
    this.events.on(Phaser.Scenes.Events.SLEEP, resetTempo);
    this.game.events.on(Phaser.Core.Events.PAUSE, resetTempo);
    const unsubscribe = useTowerStore.subscribe((state, previous) => {
      if (state.wallSkinId !== previous.wallSkinId) this.paintContainerWall();
      if (previous.engine === engine && (state.engine !== engine || state.stageIndex !== previous.stageIndex ||
          state.endlessWave !== previous.endlessWave || state.trialActive !== previous.trialActive ||
          state.tabAway !== previous.tabAway || state.gameOver !== previous.gameOver)) setBgmTempo(1);
      if (state.engine !== engine) return;
      if (state.battlePaused !== previous.battlePaused) syncPause();
      if (state.battlePaused && state.facilityLevels !== previous.facilityLevels) {
        this.nextFacilityFrame = 0;
        this.drawFacilities(state.graphicsQuality === 'smooth');
      }
    });

    const detach = () => {
      unsubscribe();
      this.events.off(Phaser.Scenes.Events.WAKE, syncPause);
      this.events.off(Phaser.Scenes.Events.PAUSE, resetTempo);
      this.events.off(Phaser.Scenes.Events.SLEEP, resetTempo);
      this.game.events.off(Phaser.Core.Events.PAUSE, resetTempo);
      this.events.off(Phaser.Scenes.Events.SHUTDOWN, detach);
      this.events.off(Phaser.Scenes.Events.DESTROY, detach);
      const state = useTowerStore.getState();
      if (state.engine === engine) {
        setBgmTempo(1);
        this.flushDamage();
        if (state.bossHud) state.setBossHud(undefined);
        state.registerEngine({});
      }
      this.releaseBattle();
      this.roofHeroes.length = this.rulerTexts.length = 0;
      this.callouts.remove();
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, detach);
    this.events.once(Phaser.Scenes.Events.DESTROY, detach);
    this.resetScene();
    if (!this.campaignEngine && useTowerStore.getState().trialActive) engine.onTrialChange?.(true);
    void document.fonts.ready.then(() => {
      if (useTowerStore.getState().engine !== engine) return;
      for (const label of this.rulerTexts) {
        if (label.active) label.updateText();
      }
    });
  }

  private createAnimation(key: string, frameRate: number, repeat = -1): void {
    if (!this.anims.exists(key)) {
      this.anims.create({ key, frames: this.anims.generateFrameNumbers(key), frameRate, repeat });
    }
  }

  public update(_time: number, frameDelta: number): void {
    const state = useTowerStore.getState();
    if (state.battlePaused || document.hidden) return;
    const delta = Math.min(50, frameDelta);
    this.sceneTime += delta;
    const time = this.sceneTime;
    const chapter = this.wave.chapter;
    const texture = CHAPTERS[chapter].background;
    const chapterChanged = this.backdrop.texture.key !== texture;
    if (chapterChanged) {
      this.backdrop.setTexture(texture).setDisplaySize(W, H);
    }
    const smooth = state.graphicsQuality === 'smooth';
    const qualityChanged = this.graphicsQuality !== state.graphicsQuality;
    const themeId = state.themeId;
    const sceneryChanged = chapterChanged || qualityChanged || this.themeId !== themeId;
    this.themeId = themeId;
    if (qualityChanged) {
      this.graphicsQuality = state.graphicsQuality;
      this.nextEnergyFrame = this.nextWeatherFrame = this.nextFacilityFrame = 0;
      if (smooth) {
        this.cameras.main.shakeEffect.reset();
        this.clearCoins();
        this.fleckCount = 0;
        this.gunEffects.length = this.sparks.length = 0;
        this.gunGfx.clear();
      }
    }
    this.updatePopups(delta, POPUP_LIMIT[state.graphicsQuality]);
    const overlayOpen = battleOverlayOpen(state);
    const showWeather = !smooth || (overlayOpen && themeId === 'cyber-night');
    if (this.weather.visible !== showWeather) {
      this.weather.setVisible(showWeather).clear();
      this.nextWeatherFrame = 0;
    }
    const paused = battlePaused(state);
    if (this.boss?.enraged) this.syncBossTempo(state, paused || overlayOpen);
    if (!this.campaignEngine && state.wallAegisUntil > state.getCombatTime()) this.drawWallAegis(time, smooth);
    else if (this.aegisGfx.visible) this.aegisGfx.setVisible(false);
    if (!this.campaignEngine) state.pauseOverclock(paused || overlayOpen);
    if (!state.advisorEnabled || state.gameOver) this.banter.clear();
    if (this.pendingDamage && (paused || overlayOpen)) this.flushDamage();
    if (overlayOpen) {
      const drift = 4 + 3 * Math.sin(time / 4000);
      this.backdrop.setDisplaySize(W + 8, H + 8).setPosition(-drift, -4);
    } else {
      if (this.backdrop.x !== 0) this.backdrop.setDisplaySize(W, H).setPosition(0, 0);
      if (paused && !sceneryChanged) return;
    }
    if (sceneryChanged || (showWeather && time >= this.nextWeatherFrame)) {
      const skyTime = smooth ? 0 : time / 1000;
      if (sceneryChanged || themeId !== 'cyber-night') {
        this.drawThemeSky(themeId, chapter, skyTime, smooth);
        this.drawSpotlights(themeId, skyTime);
      }
      if (showWeather) this.drawWeather(chapter, time / 1000, themeId);
      this.nextWeatherFrame = time + (smooth ? 100 : themeId === 'cyber-night' ? 33 : 50);
    }
    this.updateRoofEffects(time, smooth, delta);
    if (getWallVisualTier(state.wallLevel) === 3 && time >= this.nextEnergyFrame) this.drawEnergyWall(time, smooth);
    if (overlayOpen || paused) {
      this.drawFacilities(smooth);
      return;
    }

    const seconds = delta / 1000;
    const dt = Math.min(seconds * state.gameSpeed, state.trialActive ? state.trialTimeLeft : Infinity);

    if (state.trialActive) {
      this.time.timeScale = state.gameSpeed;
    } else {
      this.updateWeaponDrops(seconds, smooth);
      this.updateSupply(seconds);
      this.updateSpawning(dt);
    }
    const current = useTowerStore.getState();
    if (current !== state && (battleOverlayOpen(current) || battlePaused(current))) {
      this.flushDamage();
      return;
    }
    if (!state.trialActive) this.updateFieldEvents(seconds, current);
    this.updateWallFacilities(dt);
    this.updateRoofFiring(dt);
    this.drawFacilities(smooth);
    this.updateBullets(dt);
    this.updateZombieMountain(dt);
    if (this.boss && !useTowerStore.getState().gameOver) this.updateBoss(this.boss, dt * 1000, seconds * 1000);
    this.drawGunEffects(delta / 1000, smooth);
    if (useTowerStore.getState().gameOver) {
      this.flushDamage();
      return;
    }
    if (this.coins.length) this.updateCoins(delta / 1000);
    this.updateAutoCast(dt);
    this.updateLiveDps(dt);
    if (state.trialActive) {
      state.tickDpsTrial(dt);
      return;
    }
    this.autoUpgradeElapsed = state.autoUpgradeEnabled ? this.autoUpgradeElapsed + seconds : 0;
    if (this.autoUpgradeElapsed >= 2.5) {
      this.autoUpgradeElapsed = 0;
      state.runAutoUpgrade();
    }
    if (this.pendingDamage && time >= this.nextDamageSync) {
      this.flushDamage();
      this.nextDamageSync = time + 250;
    }
    if (this.boss && time >= this.nextBossSync) this.syncBossHud();
  }

  private activateWallAegis(): void {
    if (useTowerStore.getState().battlePaused) return;
    for (const zombie of this.zombies) {
      if (!zombie.alive || zombie.x > WALL_RIGHT + 140) continue;
      if (zombie.isBoss) this.interruptCharge();
      zombie.x = Math.min(W - 8, zombie.x + 112);
    }
    const center = (GROUND_Y + this.getRoofY()) / 2;
    this.playSkillFx('shockwave', WALL_RIGHT + 24, center, 296)?.setTint(0x62efff);
    this.impact(0.004);
    playSfx('block');
  }

  private drawWallAegis(time: number, smooth: boolean): void {
    const dome = this.aegisGfx.setVisible(true).clear();
    const center = TOWER_LEFT + TOWER_W / 2;
    const height = GROUND_Y - this.getRoofY() + 58;
    const pulse = 0.5 + 0.5 * Math.sin(time / 140);
    const radius = 85 + 3 * pulse;
    dome.beginPath();
    for (let step = 0; step <= 40; step++) {
      const angle = step * Math.PI / 40;
      const left = center + radius * Math.cos(angle);
      const top = GROUND_Y - height * Math.sin(angle);
      if (step === 0) dome.moveTo(left, top);
      else dome.lineTo(left, top);
    }
    dome.fillStyle(0x008bff, 0.14 + pulse * 0.07).fillPath();
    dome.lineStyle(8, 0x19cfff, 0.25).strokePath();
    dome.lineStyle(2, 0x9fffff, 0.85 + pulse * 0.15).strokePath();
    if (smooth) return;
    for (let offset = (time / 16) % 24; offset < height; offset += 24) {
      const halfWidth = radius * Math.sqrt(1 - (offset / height) ** 2);
      dome.lineStyle(1, 0x60eeff, 0.28).lineBetween(center - halfWidth, GROUND_Y - offset, center + halfWidth, GROUND_Y - offset);
      dome.fillStyle(0xe0ffff, 0.9).fillCircle(center + halfWidth, GROUND_Y - offset, 1.8);
    }
  }

  private drawEnergyWall(time: number, smooth: boolean): void {
    this.nextEnergyFrame = time + (smooth ? 100 : 33);
    const glow = this.energyGfx.clear();
    const roofY = this.getRoofY();
    const mast = this.getPlatformLeft() - 4;
    const dish = roofY - 39;
    const sweep = Math.cos(time / 1350);
    glow.lineStyle(2, 0x97cae0, 0.9).lineBetween(mast, roofY - 6, mast, dish);
    glow.fillStyle(0x42dfee, 0.6).fillTriangle(mast - 8 * sweep, dish - 4, mast + 8 * sweep, dish - 4, mast, dish + 2);
    glow.lineStyle(1, 0xd9ffff).lineBetween(mast, dish, mast + 6 * sweep, dish - 8);
    glow.fillStyle(0xffbd43).fillCircle(mast + 6 * sweep, dish - 8, 1.7);

    const front = WALL_RIGHT + 5;
    const pulse = 0.5 + 0.5 * Math.sin(time / 480);
    glow.fillStyle(0x28caff, 0.05 + pulse * 0.05).fillRect(WALL_RIGHT, roofY, 6, GROUND_Y - roofY);
    glow.lineStyle(1, 0x67e8f9, 0.22 + pulse * 0.23).lineBetween(front, roofY, front, GROUND_Y);
    if (!smooth) {
      for (let top = roofY + (time / 38) % 36; top < GROUND_Y; top += 36) {
        glow.lineStyle(2, 0x9ffaff, 0.45).lineBetween(front, top, front, Math.min(top + 9, GROUND_Y));
      }
    }
  }

  private drawThemeSky(themeId: ThemeId, chapter: number, seconds: number, smooth: boolean): void {
    const sky = this.themeSky.clear();
    if (themeId === 'cyber-night') return;
    if (themeId === 'blood-moon') {
      const { moonX, moonY } = CHAPTERS[chapter];
      sky.fillStyle(0x950c2b, 0.32).fillRect(0, 0, W, H);
      const pulse = Math.sin(seconds * 1.4);
      sky.fillStyle(0xff243d, 0.09).fillCircle(moonX, moonY, 76 + pulse * 4);
      sky.fillStyle(0xff452a, 0.2).fillCircle(moonX, moonY, 53 + pulse * 2);
      sky.fillStyle(0xff9154).fillCircle(moonX, moonY, 37);
      sky.fillStyle(0xe73335).fillCircle(moonX - 1, moonY - 2, 35);
      sky.fillStyle(0x981630, 0.55).fillCircle(moonX - 12, moonY - 9, 10)
        .fillCircle(moonX - 2, moonY - 18, 5).fillCircle(moonX + 15, moonY + 8, 7);
      const cloud = moonX - 84 + Math.sin(seconds * 0.45) * 16;
      sky.fillStyle(0x430f29, 0.58).fillRect(cloud, moonY + 9, 89, 5)
        .fillRect(cloud + 25, moonY + 6, 39, 3).fillRect(cloud + 64, moonY + 23, 85, 4);
      return;
    }

    sky.fillStyle(0x07579b, 0.32).fillRect(0, 0, W, H);
    const step = smooth ? 8 : 5;
    for (let left = 0; left < W; left += step) {
      const phase = left / 56 + seconds * 0.46;
      const edge = Math.round(108 + 25 * Math.sin(phase) + 9 * Math.sin(left / 24 - seconds * 0.6));
      const height = Math.round(50 + 17 * Math.cos(phase * 2) + 8 * Math.sin(left * 0.69 + seconds));
      const shimmer = 0.09 + 0.035 * Math.sin(left * 0.17 + seconds * 1.3);
      for (let layer = 5; layer > 0; layer--) {
        const depth = Math.round(height * layer / 5);
        sky.fillStyle(layer > 3 ? 0x50aaff : 0x37ffc5, shimmer).fillRect(left, edge - depth, step, depth);
      }
      sky.fillStyle(0x64ffea, 0.25).fillRect(left, edge - 7, step, 7);
      if (!smooth) sky.fillStyle(0xb9fff3, 0.44).fillRect(left, edge - 2, step, 2);
    }
  }

  private drawWeather(chapter: number, seconds: number, themeId: ThemeId): void {
    const kind = themeId === 'blood-moon' ? 'forge' : themeId === 'aurora-frost' ? 'snow' : CHAPTERS[chapter].weather;
    const weather = this.weather.clear();
    if (kind === 'rain') {
      weather.lineStyle(1, 0x7ceaff, 0.48);
      for (let index = 0; index < 32; index++) {
        const left = (index * 79 + seconds * 52) % W;
        const top = (index * 113 + seconds * 260) % GROUND_Y;
        weather.lineBetween(left, top, left + 3, top + 12);
      }
      return;
    }

    const snow = kind === 'snow';
    const forge = kind === 'forge';
    const count = snow ? 32 : forge ? 28 : 18;
    const color = themeId === 'blood-moon' ? 0xff5539 : snow ? 0xe0f6ff : forge ? 0xff8526 : 0xffbd57;
    weather.fillStyle(color, forge ? 0.9 : 0.68);
    for (let index = 0; index < count; index++) {
      const ash = forge && index >= 21;
      if (forge && index === 21) weather.fillStyle(0xccc1b4, 0.55);
      const drift = Math.sin(seconds + index) * 9;
      const speed = (snow ? 18 : forge && !ash ? 42 : 7) + index % 7 * 2;
      const height = (index * 113 + seconds * speed) % GROUND_Y;
      const left = Math.round((index * 79 + seconds * (snow ? 5 : 18) + drift + W) % W);
      const top = Math.round(snow || ash ? height : GROUND_Y - height);
      const size = index % 3 === 0 ? 2 : 1;
      if (snow && index % 5 === 0) {
        weather.fillRect(left - 1, top, 3, 1).fillRect(left, top - 1, 1, 3);
      } else weather.fillRect(left, top, size, forge && !ash ? size + 2 : size);
    }
  }

  private getRoofY(): number {
    const meters = wallHeightMeters(useTowerStore.getState().wallLevel);
    return Math.round(GROUND_Y - meters * PX_PER_METER);
  }

  private getPlatformLeft(): number {
    return TOWER_LEFT - (useTowerStore.getState().wallLevel >= 10 ? 42 : 4);
  }

  private releaseBattle(): void {
    this.resetFieldEvents();
    this.fleckCount = 0;
    this.skillTimers.clear();
    this.activePopups.length = this.popupPool.length = 0;
    this.gunEffects.length = this.sparks.length = this.zapPoints.length = 0;
    this.zombies.length = this.bullets.length = this.coins.length = 0;
    this.zombiesDirty = false;
    this.boss = this.drop = this.lastKillPoint = undefined;
    this.weaponDrops.length = 0;
    this.weaponFx = undefined;
    this.pendingDamage = null;
    this.callouts.replaceChildren();
    this.ultimateBanner?.remove();
    this.ultimateBanner = undefined;
  }

  private clearVolley(): void {
    this.fleckCount = 0;
    this.time.removeEvent([...this.skillTimers]);
    this.skillTimers.clear();
    for (const bullet of this.bullets) bullet.gfx.destroy();
    this.bullets.length = 0;
    this.gunEffects.length = this.sparks.length = this.zapPoints.length = 0;
    this.zapUntil = this.beamUntil = this.nextFacilityFrame = 0;
    this.gunGfx.clear();
  }

  private resetScene(): void {
    this.clearVolley();
    this.tweens.killAll();
    this.skillEffects.clear(true, true);
    for (const zombie of this.zombies) {
      if (zombie.alive) this.removeZombie(zombie);
    }
    this.clearCoins();
    this.weaponFx?.beam.destroy();
    this.weaponFx?.label.destroy();
    this.drop?.destroy();
    this.releaseBattle();
    this.graphicsQuality = undefined;
    this.cameras.main.shakeEffect.reset();
    this.pileHeightText.setText('');
    this.nextZombieId = 1;
    this.sniperKills = 0;
    this.nextDamageSync = 0;
    this.autoCastTimer = 0.8;
    this.autoUpgradeElapsed = 0;
    this.gridTimer = this.turretTimer = this.repairTimer = 0;
    this.turretAngle = 0.25;
    this.facilityGfx.clear();
    this.nextCritBurst = this.nextLegendBurst = this.nextCritNova = 0;
    this.weather.clear();
    this.dropTimer = Phaser.Math.Between(45, 60);
    if (this.campaignEngine) {
      const state = useTowerStore.getState();
      this.wave = battleWave(state.stageIndex, state.waveIndex, state.endlessWave, state.dailyMutator);
      this.spawnZombie('boss', (WALL_RIGHT + W) / 2);
    } else {
      this.syncBossHud();
      this.beginWave(0);
    }
    this.rebuildContainerWall();
  }

  private beginWave(waveIndex: number): void {
    if (waveIndex === 0) this.resetLiveDps();
    const state = useTowerStore.getState();
    this.lastKillPoint = undefined;
    this.wave = battleWave(state.stageIndex, waveIndex, state.endlessWave, state.dailyMutator);
    this.waveZombiesSpawned = 0;
    this.openingWave = state.stageIndex === 0 && waveIndex === 0 && !state.endlessWave;
    this.spawnTimer = this.openingWave ? 0 : 0.05;
    if (state.waveIndex !== waveIndex || state.zombiesRemaining !== this.wave.count) state.setWaveProgress(waveIndex, this.wave.count);
  }

  private resetFieldEvents(): void {
    this.fieldTimer = nextFieldDelay();
    this.banter.reset();
    this.airstrike?.shadow.destroy();
    this.airstrike = undefined;
    for (const sprite of this.strikeFx) sprite.destroy();
    this.strikeFx.clear();
    for (const zombie of this.zombies) {
      if (zombie.alive && zombie.treasureTag) this.removeZombie(zombie);
    }
    this.compactZombies();
  }

  private updateFieldEvents(seconds: number, state: TowerGameState): void {
    if (state.advisorEnabled) {
      const blocked = !!this.callouts.childElementCount || !!this.ultimateBanner;
      const lastStand = state.breachMaxHp > 0 && state.breachHp / state.breachMaxHp <= 0.3;
      const situation = lastStand ? 'lastStand' : this.boss ? 'boss' : state.comboCount >= 50 ? 'combo' : undefined;
      this.banter.update(seconds, this.roofHeroes, blocked, situation);
    }
    this.fieldTimer -= seconds;
    if (this.fieldTimer <= 0) {
      const event = pickFieldEvent();
      if (!state.triggerFieldEvent(event.id)) return;
      this.fieldTimer = nextFieldDelay();
      this.spawnPopup(W / 2, 205, `${event.icon} ${event.name}`, event.color, 18, 'notice', true);
      if (event.id === 'golden-raider') this.spawnZombie('runner', W - 34, false, true);
      if (event.id === 'allied-airstrike') this.startAirstrike(state.getTotalDps());
      if (event.id === 'ammo-overclock') this.spawnPopup(W / 2, 232, '全队射速 +35% · 暴击率 +15%', event.color, 13);
    }
    if (this.airstrike) this.updateAirstrike(seconds);
  }

  private startAirstrike(teamDps: number): void {
    const shadow = this.add.graphics().setDepth(44).setAlpha(0.74).fillStyle(0x080f20);
    shadow.fillRect(-34, -5, 65, 10).fillRect(31, -3, 7, 6).fillRect(-28, -15, 6, 30);
    for (const side of [-1, 1]) {
      for (let step = 0; step < 8; step++) {
        shadow.fillRect(-5 - step * 2, side * (7 + step * 4) - 2, 21 - step * 2, 4);
      }
      shadow.fillRect(-6, side * 14 - 2, 17, 5).fillRect(-11, side * 24 - 2, 15, 5);
    }
    const lanes: Zombie[][] = [[], [], [], []];
    for (const zombie of this.zombies) {
      const lane = Math.floor((zombie.x - WALL_RIGHT) / STRIKE_WIDTH);
      if (zombie.alive) lanes[Math.max(0, Math.min(3, lane))].push(zombie);
    }
    this.airstrike = { shadow, elapsed: 0, next: 0, damage: Math.max(180, teamDps * 5), lanes };
  }

  private updateAirstrike(seconds: number): void {
    const strike = this.airstrike!;
    strike.elapsed += seconds;
    const left = -40 + strike.elapsed * 540;
    strike.shadow.setPosition(Math.round(left), Math.round(220 + left * 0.22));
    while (strike.next < strike.lanes.length) {
      const center = WALL_RIGHT + (strike.next + 0.5) * STRIKE_WIDTH;
      if (left < center) break;
      const blast = this.playSkillFx('missile', center, GROUND_Y - 8, 158);
      if (blast) {
        this.strikeFx.add(blast);
        blast.once('destroy', () => this.strikeFx.delete(blast));
      }
      playSfx('missile');
      this.impact(0.003);
      for (const target of strike.lanes[strike.next++]) this.hitZombie(target, 'skill', strike.damage, 115, 0);
    }
    if (left > W + 40) {
      strike.shadow.destroy();
      this.airstrike = undefined;
    }
  }

  private updateSupply(seconds: number): void {
    const { activeChips, dailyMutator } = useTowerStore.getState();
    const intervalScale = (1 - chipBonuses(activeChips).dropInterval) * (dailyMutator?.modifiers.dropIntervalMultiplier ?? 1);
    this.dropTimer -= seconds / intervalScale;
    if (!this.drop && this.dropTimer <= 0) {
      this.dropTimer = Phaser.Math.Between(45, 60);
      this.drop = new SupplyDrop(this, GROUND_Y, () => this.collectSupply(false));
    }
    if (this.drop?.advance(seconds)) this.collectSupply(true);
  }

  private collectSupply(automatic: boolean): void {
    const state = useTowerStore.getState();
    if (!this.drop || battleOverlayOpen(state) || battlePaused(state)) return;
    const { x, y } = this.drop;
    this.drop.destroy();
    this.drop = undefined;
    this.spawnNova(x, y, 158, 0xffcc36);
    this.spawnBlast(x, y, 44, 0xffc52c, true);
    this.spawnPopup(Math.min(W - 100, x), Math.max(158, y - 24), state.openDrop(automatic, { x, y }), '#ffdf69', 15);
  }

  private rebuildContainerWall(): void {
    this.energyGfx.clear();
    this.nextEnergyFrame = this.nextFacilityFrame = 0;
    this.paintContainerWall();
    const state = useTowerStore.getState();
    this.drawSpotlights(state.themeId, state.graphicsQuality === 'smooth' ? 0 : this.sceneTime / 1000);
    this.rebuildRoofSquad();
  }

  private paintContainerWall(): void {
    const state = useTowerStore.getState();
    const skin = WALL_SKINS.find(entry => entry.id === state.wallSkinId) ?? WALL_SKINS[0];
    const classic = skin.id === 'classic';
    const meters = wallHeightMeters(state.wallLevel);
    const roofY = this.getRoofY();
    const wallPx = GROUND_Y - roofY;
    const tier = getWallVisualTier(state.wallLevel);

    this.wallGfx.clear();
    this.rulerTexts.forEach((t) => t.destroy());
    this.rulerTexts = [];

    const containerCount = Math.max(2, state.wallLevel);
    const ch = wallPx / containerCount;
    for (let i = 0; i < containerCount; i += 1) {
      const cy = GROUND_Y - (i + 1) * ch;
      const color = skin.bodyColors[i % skin.bodyColors.length];
      this.wallGfx.fillStyle(color, 1).fillRect(TOWER_LEFT, cy, TOWER_W, ch - 1);
      // Corrugated metal vertical ribs
      this.wallGfx.fillStyle(skin.ribColor, classic ? 0.16 : 0.32);
      for (let rx = TOWER_LEFT + 6; rx < WALL_RIGHT - 4; rx += 8) {
        this.wallGfx.fillRect(rx, cy + 2, 2, ch - 5);
      }
      this.wallGfx.lineStyle(1, 0x0f172a, 0.7).strokeRect(TOWER_LEFT, cy, TOWER_W, ch - 1);
      if (skin.seamColor !== null) {
        const seam = skin.id === 'cyber-neon' && i % 2 ? skin.hazardColor : skin.seamColor;
        this.wallGfx.fillStyle(seam, 0.22).fillRect(TOWER_LEFT, cy, TOWER_W, 4);
        this.wallGfx.fillStyle(seam).fillRect(TOWER_LEFT, cy, TOWER_W, 1.5);
        this.wallGfx.fillStyle(skin.trimColor).fillRect(TOWER_LEFT, cy, 2, ch - 1);
        this.wallGfx.fillStyle(skin.hazardColor).fillRect(WALL_RIGHT - 2, cy, 2, ch - 1);
      } else if (skin.id === 'obsidian') {
        this.wallGfx.fillStyle(skin.trimColor, 0.8).fillRect(TOWER_LEFT, cy, TOWER_W, 1);
        this.wallGfx.fillStyle(skin.hazardColor);
        for (let left = TOWER_LEFT + 10; left < TOWER_LEFT + 34; left += 8) {
          this.wallGfx.fillTriangle(left, cy + 6, left + 4, cy + 1, left + 8, cy + 1);
          this.wallGfx.fillTriangle(left, cy + 6, left + 4, cy + 6, left + 8, cy + 1);
        }
      }
      if (tier >= 2) {
        for (const edge of [TOWER_LEFT, WALL_RIGHT]) {
          const plate = edge === TOWER_LEFT ? edge - 2 : edge - 6;
          this.wallGfx.fillStyle(0x192433).fillRect(edge - 2, cy, 4, ch - 1);
          for (const top of [cy, cy + ch - 7]) {
            this.wallGfx.fillStyle(0x303e50).fillRect(plate, top, 8, 6);
            this.wallGfx.lineStyle(1, skin.trimColor, 0.85).lineBetween(plate, top, plate + 8, top);
            this.wallGfx.fillStyle(0xb7c2cb).fillCircle(plate + 4, top + 3, 1.2);
          }
          if (tier === 3) {
            const conduit = edge === TOWER_LEFT ? (classic ? 0xffba40 : skin.hazardColor) : (classic ? 0x58f6ff : skin.trimColor);
            this.wallGfx.fillStyle(conduit, 0.24).fillRect(edge - 3, cy + 2, 6, ch - 5);
            this.wallGfx.fillStyle(conduit).fillRect(edge - 1, cy + 4, 2, ch - 9);
          }
        }
      }
      const stampY = Math.round(cy + ch / 2);
      this.wallGfx.fillStyle(0x0b1521, 0.75).fillRect(WALL_RIGHT - 31, stampY - 7, 28, 14);
      const stamp = this.add.text(WALL_RIGHT - 17, stampY, `C-${String(i + 1).padStart(2, '0')}`, {
        fontFamily: PIXEL_FONT, fontSize: '12px', color: '#fff4d2',
      }).setOrigin(0.5).setDepth(26);
      this.rulerTexts.push(stamp);
    }

    // Meter ruler ticks (5米, 10米, 15米, 20米, 25米, 30米) right on the container wall!
    for (let m = 5; m <= Math.floor(meters); m += 5) {
      const ty = GROUND_Y - m * PX_PER_METER;
      this.wallGfx.lineStyle(1, 0xfde68a, 0.7).lineBetween(TOWER_LEFT, ty, TOWER_LEFT + 12, ty);
      const label = this.add
        .text(TOWER_LEFT + 3, ty + 1, `${m}米`, {
          color: '#fde68a',
          fontFamily: 'Microsoft YaHei, sans-serif',
          fontSize: '9px',
          fontStyle: 'bold',
          stroke: '#0f172a',
          strokeThickness: 2,
        })
        .setDepth(26);
      this.rulerTexts.push(label);
    }

    const platformLeft = this.getPlatformLeft();
    this.wallGfx.fillStyle(0x11151e).fillRect(platformLeft, roofY - 5, WALL_RIGHT + 6 - platformLeft, 7);
    this.wallGfx.fillStyle(skin.hazardColor);
    for (let left = platformLeft + 1; left < WALL_RIGHT; left += 12) {
      this.wallGfx.fillTriangle(left, roofY + 1, left + 5, roofY - 4, left + 10, roofY - 4);
      this.wallGfx.fillTriangle(left, roofY + 1, left + 5, roofY + 1, left + 10, roofY - 4);
    }
    if (tier === 1) {
      this.wallGfx.lineStyle(2.5, classic ? 0xf59e0b : skin.trimColor, 0.95);
      this.wallGfx.lineBetween(platformLeft + 6, roofY - 5, platformLeft + 6, roofY - 30);
      this.wallGfx.lineBetween(platformLeft + 2, roofY - 30, WALL_RIGHT + 6, roofY - 30);
    } else {
      const trim = classic ? (tier === 3 ? 0x66f9ff : 0xffca51) : skin.trimColor;
      this.wallGfx.fillStyle(0x162130).fillRect(platformLeft, roofY - 14, WALL_RIGHT + 6 - platformLeft, 9);
      for (let left = platformLeft; left < WALL_RIGHT; left += 17) {
        this.wallGfx.fillStyle(0x43546a).fillRect(left, roofY - 18, 14, 12);
        this.wallGfx.fillStyle(trim).fillRect(left + 2, roofY - 17, 10, 2);
      }
      this.wallGfx.lineStyle(3, 0x586779).lineBetween(platformLeft, roofY - 31, WALL_RIGHT + 5, roofY - 31);
      if (state.wallLevel >= 10) this.wallGfx.lineBetween(platformLeft + 3, roofY + 2, TOWER_LEFT, roofY + 24);
      this.wallGfx.fillStyle(0xfff2bd).fillRect(WALL_RIGHT + 3, roofY - 14, 5, 8);
    }
  }

  private drawSpotlights(themeId: ThemeId, seconds: number): void {
    const light = this.spotlightGfx.clear();
    const { lamp, outer, core } = SPOTLIGHTS[themeId];
    const top = this.getRoofY() - 10;
    const sweep = themeId === 'cyber-night' ? 0 : Math.sin(seconds * 0.8) * 18;
    const reach = WALL_RIGHT + sweep;
    if (getWallVisualTier(useTowerStore.getState().wallLevel) === 1) {
      light.fillStyle(lamp, 0.12).fillTriangle(WALL_RIGHT - 2, top, reach + 20, GROUND_Y, reach + 140, GROUND_Y);
      if (themeId !== 'cyber-night') {
        light.fillStyle(core, 0.13).fillTriangle(WALL_RIGHT - 2, top, reach + 45, GROUND_Y, reach + 114, GROUND_Y);
      }
    } else {
      light.fillStyle(outer, 0.14).fillTriangle(WALL_RIGHT + 6, top, WALL_RIGHT + 5, GROUND_Y, reach + 185, GROUND_Y);
      light.fillStyle(core, 0.13).fillTriangle(WALL_RIGHT + 6, top, reach + 30, GROUND_Y, reach + 125, GROUND_Y);
    }
  }

  private rebuildRoofSquad(): void {
    this.banter.clear();
    for (const { sprite, aura } of this.roofHeroes) {
      sprite.destroy();
      aura.destroy();
    }
    this.roofHeroes = [];
    const state = useTowerStore.getState();
    const roofY = this.getRoofY();
    const unlockedDefs = UNIT_DEFS.filter((def) => state.units[def.id]?.unlocked);

    const left = this.getPlatformLeft();
    const width = WALL_RIGHT + 6 - left;
    const columns = state.wallLevel >= 10 ? 5 : 3;
    const size = unlockedDefs.length <= 2 && state.wallLevel < 10 ? 46 : 36;
    unlockedDefs.forEach((def, index) => {
      const upper = index >= columns;
      const rowCount = upper ? unlockedDefs.length - columns : Math.min(unlockedDefs.length, columns);
      const spacing = Math.min(30, width / rowCount);
      const center = left + width / 2 + (index % columns - (rowCount - 1) / 2) * spacing;
      const feet = roofY - (upper ? 31 : 5);
      const key = `hero_${def.heroId}_hd`;
      const auraKey = AURAS[def.heroId];
      const aura = this.add.sprite(center, feet, auraKey).setDepth(29).setBlendMode(Phaser.BlendModes.ADD).play(auraKey);
      const sprite = this.add.sprite(center, feet, key).setOrigin(0.5, 88 / 96).setDisplaySize(size, size)
        .setDepth(upper ? 30 : 31).play(key);
      this.roofHeroes.push({ unitId: def.id, heroId: def.heroId, sprite, aura, fireTimer: 0.1 + index * 0.08 });
    });
    this.updateRoofEffects(this.sceneTime, state.graphicsQuality === 'smooth');
    const headY = Math.min(roofY, ...this.roofHeroes.map(({ sprite }) => sprite.y - sprite.displayHeight * sprite.originY));
    this.callouts.style.bottom = `${(H - headY + 2) / H * 100}%`;
    this.callouts.classList.toggle('compact', headY < 75);
    this.calloutRows = Math.max(2, Math.floor((headY - 20) / 27));
  }

  private updateRoofEffects(time: number, smooth: boolean, delta = 0): void {
    const { units, activeBuffs, getCombatTime } = useTowerStore.getState();
    const now = getCombatTime();
    const recoil = Math.exp(-delta / 44);
    for (const { unitId, heroId, aura, sprite } of this.roofHeroes) {
      const buffed = activeBuffs.some(buff => buff.heroId === heroId && buff.expiresAt > now);
      const bright = units[unitId].stars >= 3 || buffed;
      const pulse = Math.sin(time / 330 + aura.x);
      const width = sprite.displayWidth * (bright ? 0.78 : 0.58);
      aura.anims.timeScale = smooth ? 0.5 : 1;
      aura.setScale(width / aura.width * (1 + pulse * (smooth ? 0.025 : 0.08)))
        .setAlpha((buffed ? 0.88 : bright ? 0.72 : 0.36) + pulse * 0.1);
      sprite.x = aura.x + (sprite.x - aura.x) * recoil;
      sprite.angle *= recoil;
    }
  }

  private updateSpawning(dt: number): void {
    const state = useTowerStore.getState();
    this.compactZombies();
    const remaining = this.wave.count - this.waveZombiesSpawned + this.zombies.length;
    if (remaining !== state.zombiesRemaining) {
      state.setWaveProgress(state.waveIndex, remaining);
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.waveZombiesSpawned < this.wave.count) {
      const pace = waveSpawnPace(state.waveIndex, state.endlessWave);
      const batch = Math.min(this.wave.count - this.waveZombiesSpawned, pace.batch);
      for (let i = 0; i < batch; i += 1) {
        const isBoss = this.wave.boss && this.waveZombiesSpawned === this.wave.count - 1;
        const visibleEntry = this.openingWave && this.waveZombiesSpawned === 0;
        const elite = this.waveZombiesSpawned === Math.floor(this.wave.count / 2) && isEliteWave(state.waveIndex, state.endlessWave);
        this.spawnZombie(isBoss ? 'boss' : elite ? 'brute' : undefined, visibleEntry || elite ? W - 32 : undefined, elite);
        this.waveZombiesSpawned += 1;
      }
      this.spawnTimer = pace.interval;
    }

    if (remaining === 0) {
      const point = this.lastKillPoint ?? DEFAULT_DROP_POINT;
      if (state.endlessWave || state.waveIndex === 4) {
        this.clearVolley();
        this.drawFacilities(state.graphicsQuality === 'smooth');
      }
      if (state.endlessWave) {
        const reward = this.wave.boss && state.endlessWave > state.bestEndlessWave;
        state.advanceStage(point);
        this.beginWave(0);
        const suffix = reward ? ' · 💎 +10' : this.wave.boss ? ' · 尸王压境！' : '';
        this.spawnPopup(W / 2, 180, `无尽 第 ${state.endlessWave + 1} 波${suffix}`, '#d8b4fe', 16);
        if (reward) playSfx('coin');
      } else if (state.waveIndex < 4) {
        const nextWave = state.waveIndex + 1;
        this.beginWave(nextWave);
        this.spawnPopup(W / 2, 130, nextWave === 4 ? '💀 决战时刻来临 · 尸王压境！' : `🌊 第 ${nextWave + 1} 波尸潮来袭！`, '#fbbf24', 15);
      } else {
        this.resetFieldEvents();
        state.advanceStage(point);
        this.beginWave(0);
        const unlocked = !state.endlessUnlocked && useTowerStore.getState().endlessUnlocked;
        this.spawnPopup(W / 2, 180, unlocked ? '无尽深渊已解锁！点击地图进入' : '🎉 守住防线！', '#6ee7b7', 16);
        playSfx('wall');
      }
    }
  }

  private spawnZombie(forcedKind?: Zombie['kind'], spawnX?: number, elite = false, raider = false): void {
    const roll = Math.random();
    const kind = forcedKind ?? (roll < 0.08 ? 'flyer' : roll < 0.18 ? 'spitter' : roll < 0.28 ? 'shield'
      : roll < 0.44 ? 'brute' : roll < 0.69 ? 'runner' : 'walker');
    const isBoss = kind === 'boss';
    const chapter = CHAPTERS[this.wave.chapter];
    const def = kind === 'boss'
      ? { name: BOSS_DEFS[this.wave.chapter].name, hp: 1400, speed: 24, gold: 220, size: 40 * 1.75, flip: chapter.flip }
      : MOBS[kind];
    const bossHpScale = isBoss ? (useTowerStore.getState().dailyMutator?.modifiers.bossHpMultiplier ?? 1) : 1;
    const maxHp = Math.round(def.hp * this.wave.hpScale * bossHpScale * (elite ? 2.6 : raider ? 1.8 : 1));
    const size = def.size * (elite ? 1.28 : raider ? 1.25 : 1);
    const gold = Math.round(def.gold * this.wave.goldScale);

    const x = spawnX ?? (isBoss ? W - 8 : W + 12 + Math.random() * 28);
    const y = kind === 'flyer' ? 120 + Math.random() * 90 : GROUND_Y - (isBoss ? 28 : 13);
    const key = kind === 'boss' ? chapter.sheet : `mob_${kind}_hd`;
    const feet = isBoss ? 1 : kind === 'flyer' ? 0.5 : 0.94;
    const sprite = this.add.sprite(x, y, key).setName(def.name).setFlipX(def.flip).setOrigin(0.5, feet)
      .setDisplaySize(size, size).setDepth(isBoss ? 38 : elite || raider ? 36 : 26).play(key);
    const hpBar = this.add.graphics().setDepth(40);

    const zombie: Zombie = {
      id: this.nextZombieId++,
      kind,
      type: raider ? 'golden' : kind,
      isElite: elite,
      isBoss,
      enraged: false,
      sprite,
      hpBar,
      x,
      y,
      vy: 0,
      hp: maxHp,
      maxHp,
      speed: def.speed * (raider ? 1.35 : 1),
      gold,
      slowUntil: 0,
      deepSlowUntil: 0,
      slowBonus: 0,
      frozenUntil: 0,
      chillUntil: 0,
      flashUntil: 0,
      critFlashUntil: 0,
      burnUntil: 0,
      alive: true,
    };
    this.zombies.push(zombie);
    if (this.campaignEngine) {
      zombie.speed = 0;
      zombie.hp = zombie.maxHp = Infinity;
      zombie.y = GROUND_Y - 53;
      sprite.setName('🎯 末日钢铁靶魔').setDisplaySize(114, 114).setY(GROUND_Y);
      const label = this.add.text(x, zombie.y - 133, sprite.name, {
        fontFamily: PIXEL_FONT, fontSize: '15px', fontStyle: 'bold', resolution: 2,
        color: '#ffe291', stroke: '#082031', strokeThickness: 4,
        backgroundColor: '#062434df', padding: { x: 8, y: 4 },
      }).setOrigin(0.5).setDepth(58);
      this.skillEffects.add(label);
      return;
    }
    if (zombie.type !== 'boss') useTowerStore.getState().encounterMob(zombie.type);
    if (raider) {
      sprite.setName('💰 财宝尸').setTint(0xffcc45);
      zombie.treasureTag = this.add.text(x, y - size, sprite.name, {
        fontFamily: PIXEL_FONT, fontSize: '12px', fontStyle: 'bold', resolution: 2,
        color: '#ffe577', stroke: '#49230b', strokeThickness: 4,
      }).setOrigin(0.5, 1).setDepth(43);
    }
    if (elite) {
      sprite.setName('⭐ 变异精英');
      zombie.elite = {
        aura: this.add.graphics().setDepth(25).setBlendMode(Phaser.BlendModes.ADD),
        tag: this.add.text(x, y - size, '⭐ 精英', {
          fontFamily: PIXEL_FONT, fontSize: '12px', fontStyle: 'bold', resolution: 2,
          color: '#ffe883', stroke: '#361153', strokeThickness: 4,
        }).setOrigin(0.5, 1).setDepth(43),
      };
    }
    if (isBoss) {
      playSfx('boss');
      useTowerStore.getState().encounterBoss(this.wave.chapter);
      useTowerStore.getState().broadcast('incoming');
      const ability = getBossAbility(this.wave.chapter);
      this.boss = Object.assign(zombie, {
        ability, cooldownMs: ability.cooldownMs, phase: 'idle' as const, phaseMs: 0, shieldHp: 0, healed: 0,
      });
      this.syncBossHud();
    }
  }

  private setBossPhase(boss: Boss, phase: Boss['phase'], duration = 0, text = '', color = '#ffda79'): void {
    if (phase === 'weakened' || phase === 'shattered') {
      useTowerStore.setState(state => ({ bossBreaks: state.bossBreaks + 1 }));
      triggerHaptic('heavy');
    }
    boss.phase = phase;
    boss.phaseMs = duration;
    boss.telegraph ??= this.add.text(0, 0, '', {
      fontFamily: PIXEL_FONT, fontSize: '15px', fontStyle: 'bold', resolution: 2,
      backgroundColor: '#190d18ed', padding: { x: 6, y: 3 },
    }).setOrigin(0.5, 1).setDepth(70);
    boss.telegraph.setText(text).setColor(color).setVisible(!!text);
    this.positionTelegraph(boss);
    this.syncBossHud();
  }

  private positionTelegraph(boss: Boss): void {
    if (!boss.telegraph?.visible) return;
    const inset = boss.telegraph.width / 2 + 4;
    boss.telegraph.setPosition(Phaser.Math.Clamp(boss.x, inset, W - inset), Math.max(178, boss.y - 82));
  }

  private updateBoss(boss: Boss, elapsedMs: number, realMs: number): void {
    const { ability } = boss;
    boss.cooldownMs -= elapsedMs;
    if (boss.phaseMs > 0) {
      boss.phaseMs = Math.max(0, boss.phaseMs - (boss.phase === 'surging' ? elapsedMs : realMs));
      this.positionTelegraph(boss);
      if (boss.meteor && ability.id === 'ch3') {
        boss.meteor.advance(1 - boss.phaseMs / ability.flightMs);
        if (boss.phaseMs <= ability.flightMs - 1000) boss.telegraph?.setVisible(false);
        if (!boss.phaseMs) this.resolveMeteor(false);
      } else if (!boss.phaseMs) {
        if (boss.phase === 'charging' && ability.id === 'ch1') {
          this.setBossPhase(boss, 'surging', ability.surgeMs, '钢铁冲锋！', '#ff8366');
          this.playSkillFx('shockwave', boss.x, boss.y, 116);
        } else if (boss.shieldHp) boss.telegraph?.setVisible(false);
        else this.setBossPhase(boss, 'idle');
      }
    }
    if (boss.cooldownMs > 0 || boss.phaseMs > 0) return;
    boss.cooldownMs = ability.cooldownMs;
    switch (ability.id) {
      case 'ch1':
        this.setBossPhase(boss, 'charging', ability.chargeMs, '⚠️ 钢铁冲锋蓄力!');
        break;
      case 'ch2': {
        const suppressed = Math.max(boss.chillUntil, boss.frozenUntil, boss.burnUntil) > this.sceneTime;
        const budget = Math.round(boss.maxHp * ability.maxHealPercent / 100) - boss.healed;
        const heal = Math.min(budget, boss.maxHp - boss.hp, computeBossHealAmount(boss.maxHp, suppressed));
        boss.healed += heal;
        boss.hp += heal;
        this.setBossPhase(boss, 'roaring', 1300, '⚠️ 潮汐呼啸!');
        this.spawnNova(boss.x, boss.y, 170, 0x4de9ef);
        if (heal > 0) this.spawnPopup(boss.x, boss.y - 32, `${suppressed ? '❄️🔥 抑制回复 ' : ''}+${formatNum(heal)}`, '#80ffbc', 15);
        const entry = Math.min(W - 54, boss.x + 20);
        this.spawnZombie('runner', entry);
        this.spawnZombie('runner', entry + 30);
        break;
      }
      case 'ch3':
        boss.meteor = new BossMeteor(this, Math.min(W - 42, boss.x), Math.max(194, boss.y - 20),
          WALL_RIGHT, (GROUND_Y + this.getRoofY()) / 2, () => this.resolveMeteor(true));
        this.setBossPhase(boss, 'meteor', ability.flightMs, '🔥 熔岩陨石', '#ff9856');
        break;
      case 'ch4':
        boss.shieldHp = computeBossShieldHp(boss.maxHp);
        this.setBossPhase(boss, 'shielded', 1500, '❄️ 寒霜护盾', '#87f7ff');
        break;
    }
  }

  private resolveMeteor(shattered: boolean): void {
    const boss = this.boss;
    if (!boss?.meteor || boss.ability.id !== 'ch3') return;
    const state = useTowerStore.getState();
    if (battlePaused(state) || battleOverlayOpen(state)) return;
    const { x, y } = boss.meteor;
    const { gold, energy, breachDamage } = boss.ability;
    boss.meteor.destroy();
    boss.meteor = undefined;
    this.setBossPhase(boss, 'idle');
    this.playSkillFx('missile', x, y, 124);
    if (shattered) {
      useTowerStore.setState({ gold: state.gold + gold, ultimateEnergy: clampUltimateEnergy(state.ultimateEnergy + energy),
        meteorsIntercepted: state.meteorsIntercepted + 1 });
      this.spawnPopup(x, y, `击碎！🪙 +${gold}  ⚡ +${energy}`, '#ffdf75', 16);
      playSfx('coin');
    } else if (state.wallAegisUntil > state.getCombatTime()) {
      this.spawnPopup(x, y, '🛡️ 陨石抵挡', '#7dfaff', 16);
    } else {
      state.damageBreach(breachDamage);
      this.spawnPopup(x, y, state.damageNumberMode === 'off' ? '🔥 陨石命中' : `🔥 陨石命中 -${breachDamage}`, '#ff815f', 16);
      this.impact(0.004);
    }
  }

  private interruptCharge(): void {
    const boss = this.boss;
    if (!boss || boss.phase !== 'charging' || boss.ability.id !== 'ch1') return;
    this.setBossPhase(boss, 'weakened', boss.ability.vulnerableMs, '💥 破招打断！', '#a4ffcb');
    this.playSkillFx('shockwave', boss.x, boss.y, 142);
  }

  private syncBossHud(): void {
    const { bossHud, setBossHud } = useTowerStore.getState();
    this.nextBossSync = this.sceneTime + 120;
    if (this.boss) {
      const { sprite, hp, maxHp, enraged, shieldHp, phase } = this.boss;
      const chapter = this.wave.chapter;
      if (bossHud?.hp !== hp || bossHud.enraged !== enraged || bossHud.shieldHp !== shieldHp ||
        bossHud.phase !== phase || bossHud.chapter !== chapter) {
        setBossHud({ name: sprite.name, hp, maxHp, enraged, chapter, shieldHp, phase });
      }
    } else if (bossHud) {
      setBossHud(undefined);
    }
  }

  private removeZombie(zombie: Zombie): void {
    zombie.alive = false;
    this.zombiesDirty = true;
    zombie.sprite.destroy();
    zombie.hpBar.destroy();
    zombie.treasureTag?.destroy();
    zombie.elite?.tag.destroy();
    zombie.elite?.aura.destroy();
    if (zombie === this.boss) {
      this.boss.telegraph?.destroy();
      this.boss.meteor?.destroy();
      this.boss = undefined;
      this.syncBossTempo(useTowerStore.getState(), true);
      this.syncBossHud();
    }
  }

  private compactZombies(): void {
    if (!this.zombiesDirty) return;
    let count = 0;
    for (const zombie of this.zombies) {
      if (zombie.alive) this.zombies[count++] = zombie;
    }
    this.zombies.length = count;
    this.zombiesDirty = false;
  }

  private tracerTexture(def: UnitDef | 'sentryTurret', tier: VisualTier): string {
    const key = `tracer-${def === 'sentryTurret' ? def : def.heroId}-${tier}`;
    if (this.textures.exists(key)) return key;

    const [tail, core] = def === 'sentryTurret' ? [0xff7128, 0xffe476]
      : tier >= 3 ? PROJECTILE_COLORS[def.heroId] : [def.tint, def.tint];
    const length = [14, 23, 31, 39][tier - 1];
    const tip = 40;
    const tracer = this.make.graphics({});
    if (tier >= 2) {
      tracer.fillStyle(tail, 0.22).fillRect(tip - length, 4, length + 2, 6);
      tracer.fillStyle(tail, 0.8).fillRect(tip - length, 6, length, 2);
    }
    if (tier >= 3) {
      tracer.fillStyle(tail).fillRect(14, 4, 19, 1).fillRect(14, 9, 19, 1);
    }
    if (tier === 4) {
      tracer.fillStyle(core, 0.26).fillRect(23, 2, 20, 10);
      tracer.fillStyle(core).fillRect(29, 3, 13, 8).fillRect(36, 0, 2, 14);
    }
    const width = def !== 'sentryTurret' && def.splashRadius ? 3 : 2;
    tracer.fillStyle(core).fillRect(tip - 14, 6, 15, width);
    tracer.fillStyle(0xffffff).fillRect(39, 5, 4, 4);
    if (tier >= 2) tracer.fillRect(40 - tier * 5, 6, tier * 5, tier === 4 ? 3 : 1);
    tracer.generateTexture(key, 44, 14).destroy();
    return key;
  }

  private updateWallFacilities(dt: number): void {
    const state = useTowerStore.getState();
    const { repairDrone, teslaGrid } = state.facilityLevels;
    if (repairDrone && !state.trialActive) {
      const drone = getFacilityStats('repairDrone', repairDrone);
      this.repairTimer += dt;
      if (this.repairTimer >= drone.interval) {
        this.repairTimer %= drone.interval;
        const restored = Math.min(drone.repairHp, state.breachMaxHp - state.breachHp);
        if (restored > 0) {
          state.restoreBreach(restored);
          this.beamUntil = this.sceneTime + 420;
          this.spawnPopup(WALL_RIGHT + 38, this.getRoofY() - 10, `+${restored} 城防`, '#61ffac', 14);
        }
      }
    }
    if (!teslaGrid) return;
    const grid = getFacilityStats('teslaGrid', teslaGrid);
    this.gridTimer += dt;
    if (this.gridTimer < grid.interval) return;
    const roofY = this.getRoofY();
    const nearWall = this.zombies.filter(target => target.alive && (state.trialActive || (target.x <= WALL_RIGHT + 86 && target.y >= roofY - 12)));
    if (!nearWall.length) {
      this.gridTimer = grid.interval;
      return;
    }
    this.gridTimer %= grid.interval;
    nearWall.sort((first, second) => first.y - second.y || first.x - second.x);
    this.zapUntil = this.sceneTime + 165;
    this.zapPoints.length = 0;
    const gridDamage = Math.round(grid.damage * (state.dailyMutator?.modifiers.gridDamageMultiplier ?? 1));
    for (const target of nearWall.slice(0, grid.targets)) {
      const { x, y } = target;
      this.zapPoints.push({ x, y });
      this.hitZombie(target, 'teslaGrid', gridDamage, 0, grid.slowMs, 'zap');
    }
  }

  private drawFacilities(smooth: boolean): void {
    const { teslaGrid, sentryTurret, repairDrone } = useTowerStore.getState().facilityLevels;
    if (!teslaGrid && !sentryTurret && !repairDrone) return;
    const now = this.sceneTime;
    if (smooth && now < this.nextFacilityFrame) return;
    this.nextFacilityFrame = now + 50;
    const gfx = this.facilityGfx.clear();
    const roofY = this.getRoofY();
    if (teslaGrid) {
      if (now >= this.zapUntil) this.zapPoints.length = 0;
      drawGrid(gfx, WALL_RIGHT, roofY, GROUND_Y, now, this.zapPoints, smooth);
    }
    if (sentryTurret) drawTurret(gfx, TURRET_X, roofY - 10, this.turretAngle);
    if (repairDrone) drawDrone(gfx, WALL_RIGHT, roofY, now, now < this.beamUntil, smooth);
  }

  private fireTurret(target: Zombie, roofY: number, dt: number, level: number, stats: ReturnType<typeof combatStats>): void {
    const originY = roofY - 10;
    const angle = Math.atan2(target.y - originY, target.x - TURRET_X);
    this.turretAngle = angle;
    this.turretTimer -= dt;
    if (this.turretTimer > 0) return;
    const turret = getFacilityStats('sentryTurret', level);
    this.turretTimer += 1 / turret.shotsPerSecond;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const muzzleX = TURRET_X + dx * 15;
    const muzzleY = originY + dy * 15;
    this.flashMuzzle(muzzleX, muzzleY, angle, false);
    const critical = Math.random() < stats.critChance;
    const damage = Math.round(turret.damage * stats.damage);
    const gfx = this.add.image(muzzleX, muzzleY, this.tracerTexture('sentryTurret', 2))
      .setOrigin(40 / 44, 0.5).setRotation(angle).setDepth(45);
    this.bullets.push({
      unitId: 'sentryTurret', tier: 2, gfx, x: muzzleX, y: muzzleY, vx: dx * 820, vy: dy * 820,
      damage: critical ? Math.round(damage * stats.critDamage) : damage,
      critical, attack: { ...TURRET_HIT, damage }, hitsLeft: 1, hitIds: new Set(), color: 0xffe476, life: 0.7,
    });
  }

  private updateRoofFiring(dt: number): void {
    const state = useTowerStore.getState();
    this.compactZombies();
    const primaryTarget = selectTargetZombie(this.zombies, state.targetPriority);
    if (!primaryTarget) return;

    const roofY = this.getRoofY();
    for (const actor of this.roofHeroes) actor.fireTimer -= dt;
    if (!state.facilityLevels.sentryTurret && !this.roofHeroes.some(actor => actor.fireTimer <= 0)) return;
    const now = state.getCombatTime();
    const stats = combatStats(state.talentLevels, state.activeBuffs, state.claimedAchievements, now,
      state.relicLevels, state.activeChips, state.units, state.equippedWeapons, state.dailyMutator, state.claimedMasteryTiers,
      state.prestigeMedals, state.heroSpecs, state.claimedMedals, state.claimedWeaponCodexTiers, state.equippedGems, state.formationId,
      isLastStandActive(state.breachHp, state.breachMaxHp, state.trialActive),
      getStageWeather(state.stageIndex, state.endlessWave, state.trialActive),
      state.trialActive ? 0 : state.runBossKills);

    if (state.facilityLevels.sentryTurret) this.fireTurret(primaryTarget, roofY, dt, state.facilityLevels.sentryTurret, stats);
    const golden = state.activeBuffs.some(buff => buff.id === 'laosi' && buff.expiresAt > now);

    for (const actor of this.roofHeroes) {
      if (actor.fireTimer > 0) continue;
      const def = UNIT_DEFS.find((u) => u.id === actor.unitId);
      const uState = state.units[actor.unitId];
      if (!def || !uState?.unlocked) continue;

      const attack = unitAttack(def, uState, stats);
      const totalRate = def.fireRate * uState.count * attack.rate;
      const shots = 1 + Math.floor(-actor.fireTimer * totalRate);
      actor.fireTimer += shots / totalRate;

      actor.sprite.setX(actor.aura.x - (def.id === 'rocket' ? 4 : 2)).setAngle(-5);

      const originX = actor.aura.x + actor.sprite.displayWidth * 0.26;
      const originY = actor.sprite.y - actor.sprite.displayHeight * 0.38;
      const baseAngle = Math.atan2(primaryTarget.y - originY, primaryTarget.x - originX);
      this.flashMuzzle(originX, originY, baseAngle, golden);
      const tier = getProjectileVisualTier(uState.level);
      const texture = this.tracerTexture(def, tier);

      for (let i = 0; i < attack.pellets * shots; i += 1) {
        const critical = Math.random() < attack.critChance;
        const spread = def.id === 'shotgunner' ? (i % attack.pellets - (attack.pellets - 1) / 2) * 0.08 : (Math.random() - 0.5) * 0.04;
        const a = baseAngle + (state.trialActive ? spread * 0.28 : spread);
        const gfx = this.add.image(originX, originY, texture).setOrigin(40 / 44, 0.5).setRotation(a).setDepth(45);
        this.bullets.push({
          unitId: def.id,
          tier,
          gfx,
          x: originX,
          y: originY,
          vx: Math.cos(a) * 680,
          vy: Math.sin(a) * 680,
          damage: critical ? Math.round(attack.damage * attack.critDamage) : attack.damage,
          critical,
          attack,
          hitsLeft: attack.pierce + 1,
          hitIds: new Set(),
          color: tier >= 3 ? PROJECTILE_COLORS[def.heroId][1] : def.tint,
          life: 1.4,
        });
      }
      playSfx(SHOT_SOUNDS[def.id]);
    }
  }

  private flashMuzzle(x: number, y: number, angle: number, golden: boolean): void {
    if (this.gunEffects.length >= 20) this.gunEffects.shift();
    this.gunEffects.push({ x, y, angle, golden, age: 0, velocity: 65 + Math.random() * 55 });
  }

  private scatterPixels(target: Zombie, bullet?: Bullet): void {
    const shield = target.kind === 'shield';
    const colors = bullet ? (shield ? SHIELD_COLORS : IMPACT_COLORS) : target.isBoss ? BOSS_ASH : target.elite ? ELITE_ASH : ASH_COLORS;
    const count = bullet ? 2 + Number(shield || bullet.critical) : target.isBoss || target.elite ? 6 : 4 + Math.floor(Math.random() * 3);
    const direction = bullet ? Math.atan2(bullet.vy, bullet.vx) + (shield ? Math.PI : 0) : -Math.PI;
    const limit = bullet ? this.flecks.length - 48 : this.flecks.length;
    for (let index = 0; index < count && this.fleckCount < limit; index++) {
      const pixel = this.flecks[this.fleckCount++];
      const spread = (index + Math.random()) / count;
      const angle = direction + (bullet ? (spread - 0.5) * 2.1 : spread * Math.PI);
      const speed = bullet ? 105 + Math.random() * 110 : 50 + Math.random() * 62;
      pixel.x = target.x;
      pixel.y = target.y - (bullet ? 0 : 6);
      pixel.vx = Math.cos(angle) * speed;
      pixel.vy = Math.sin(angle) * speed - (bullet ? 0 : 26);
      pixel.age = 0;
      pixel.duration = bullet ? 0.12 : 0.35;
      pixel.size = bullet ? 2 : 2 + index % 2;
      pixel.color = colors[index % colors.length];
    }
  }

  private drawGunEffects(seconds: number, smooth: boolean): void {
    const gfx = this.gunGfx.clear();
    for (let index = this.fleckCount - 1; index >= 0; index--) {
      const pixel = this.flecks[index];
      pixel.age += seconds;
      if (pixel.age >= pixel.duration) {
        this.flecks[index] = this.flecks[--this.fleckCount];
        this.flecks[this.fleckCount] = pixel;
        continue;
      }
      pixel.x += pixel.vx * seconds;
      pixel.y += pixel.vy * seconds;
      pixel.vy += 440 * seconds;
      gfx.fillStyle(pixel.color, 1 - pixel.age / pixel.duration)
        .fillRect(Math.round(pixel.x), Math.round(pixel.y), pixel.size, pixel.size);
    }
    for (let index = this.sparks.length - 1; index >= 0; index--) {
      const spark = this.sparks[index];
      const { x, y, color, age } = spark;
      const radius = 3 + age * 95;
      gfx.lineStyle(2, color, 1 - age * 10).lineBetween(x - radius, y, x + radius, y)
        .lineBetween(x, y - radius, x, y + radius);
      gfx.fillStyle(0xffffff, 1 - age * 10).fillRect(x - 2, y - 2, 4, 4);
      spark.age += seconds;
      if (spark.age >= 0.1) this.sparks.splice(index, 1);
    }
    for (let index = this.gunEffects.length - 1; index >= 0; index--) {
      const effect = this.gunEffects[index];
      const { x, y, angle, age, velocity, golden } = effect;
      if (age < 0.05) {
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        const reach = golden ? 18 : 10;
        gfx.fillStyle(golden ? 0xffcb18 : 0xff9b22, 0.4).fillCircle(x, y, golden ? 9 : 5);
        gfx.fillStyle(0xffdf53).fillTriangle(x - dy * 3, y + dx * 3, x + dy * 3, y - dx * 3, x + dx * reach, y + dy * reach);
        if (golden) gfx.lineStyle(2, 0xfff6ae).lineBetween(x - dy * 7, y + dx * 7, x + dy * 7, y - dx * 7);
        gfx.fillStyle(0xfffbe6).fillCircle(x, y, 2);
      }
      if (!smooth) {
        const brassX = x - 6 - velocity * age;
        const brassY = y - 100 * age + 325 * age * age;
        gfx.lineStyle(2, 0xffcd58).lineBetween(brassX, brassY, brassX + 4 * Math.cos(age * 30), brassY + 4 * Math.sin(age * 30));
      }
      effect.age += seconds;
      if (effect.age >= (smooth ? 0.065 : 0.4)) this.gunEffects.splice(index, 1);
    }
  }

  private updateBullets(dt: number): void {
    if (dt <= 0 || !this.bullets.length) return;
    const { graphicsQuality, activeBuffs, getCombatTime } = useTowerStore.getState();
    const high = graphicsQuality === 'high';
    const now = getCombatTime();
    const overdrive = activeBuffs.some(buff => buff.id === 'laosi' && buff.expiresAt > now);
    const targetCount = this.zombies.length;
    const contacts: { target: Zombie; along: number }[] = [];
    for (let index = this.bullets.length - 1; index >= 0; index--) {
      const bullet = this.bullets[index];
      const dx = bullet.vx * dt;
      const dy = bullet.vy * dt;
      const lengthSquared = dx * dx + dy * dy;
      contacts.length = 0;
      for (let targetIndex = 0; targetIndex < targetCount; targetIndex++) {
        const target = this.zombies[targetIndex];
        if (!target.alive || (bullet.hitIds.size && bullet.hitIds.has(target.id))) continue;
        const offsetX = target.x - bullet.x;
        const offsetY = target.y - bullet.y;
        const radius = target.isBoss ? 28 : target.elite ? 20 : 16;
        if (Math.abs(offsetX) > Math.abs(dx) + radius || Math.abs(offsetY) > Math.abs(dy) + radius) continue;
        const along = Math.min(1, Math.max(0, (offsetX * dx + offsetY * dy) / lengthSquared));
        if ((offsetX - dx * along) ** 2 + (offsetY - dy * along) ** 2 <= radius ** 2) {
          contacts.push({ target, along });
        }
      }
      if (contacts.length > 1) contacts.sort((first, second) => first.along - second.along);
      for (const { target } of contacts) {
        if (bullet.hitIds.has(target.id)) continue;
        const { x, y } = target;
        const { splash } = bullet.attack;
        if (high) this.scatterPixels(target, bullet);
        if (bullet.tier === 4) {
          if (this.sparks.length < (high ? 16 : 7)) this.sparks.push({ x, y, color: bullet.color, age: 0 });
          if (high && bullet.critical && this.sceneTime >= this.nextLegendBurst) {
            this.playSkillFx(bullet.unitId === 'frostmage' ? 'frost' : 'shockwave', x, y, 52);
            this.nextLegendBurst = this.sceneTime + 85;
          }
        }
        if (overdrive && bullet.critical && this.sceneTime >= this.nextCritBurst) {
          this.playSkillFx('barrage', x, y, 52);
          this.nextCritBurst = this.sceneTime + (high ? 75 : 160);
        }
        this.applyBulletHit(bullet, target, true);
        playSfx(splash >= 68 ? 'boom' : 'hit');
        if (splash) {
          if (bullet.unitId === 'rocket') {
            this.impact(0.002);
            this.playSkillFx('missile', x, y, Math.min(124, splash));
          } else if (bullet.unitId === 'frostmage') {
            this.playSkillFx('frost', x, y, splash * 1.8);
          } else this.spawnBlast(x, y, splash, bullet.color);
          for (let nearIndex = 0; nearIndex < targetCount; nearIndex++) {
            const near = this.zombies[nearIndex];
            if (near.alive && !bullet.hitIds.has(near.id) && (near.x - x) ** 2 + (near.y - y) ** 2 <= splash ** 2) {
              this.applyBulletHit(bullet, near, false);
            }
          }
        }
        if (--bullet.hitsLeft === 0) break;
      }
      bullet.life -= dt;
      bullet.x += dx;
      bullet.y += dy;
      if (!bullet.hitsLeft || bullet.life <= 0 || bullet.y >= GROUND_Y + 6 || bullet.x > W + 20) {
        bullet.gfx.destroy();
        this.bullets.splice(index, 1);
      } else {
        bullet.gfx.setPosition(bullet.x, bullet.y);
      }
    }
  }

  private resetLiveDps(): void {
    this.dpsTime = this.nextDpsSync = 0;
    this.dpsSamples.length = 0;
  }

  private updateLiveDps(dt: number): void {
    this.dpsTime += dt;
    if (this.dpsTime < this.nextDpsSync) return;
    this.nextDpsSync = this.dpsTime + 0.1;
    const cutoff = this.dpsTime - DPS_WINDOW_SECONDS;
    while (this.dpsSamples.length && this.dpsSamples[0].time <= cutoff) this.dpsSamples.shift();
    const damage = this.dpsSamples.reduce((total, sample) => total + sample.damage, 0);
    const liveDps = Math.round(damage / DPS_WINDOW_SECONDS);
    if (liveDps !== useTowerStore.getState().liveDps) useTowerStore.getState().recordLiveDps(liveDps);
  }

  private flushDamage(): void {
    if (!this.pendingDamage) return;
    const damage = this.pendingDamage;
    this.pendingDamage = null;
    useTowerStore.getState().addUnitDamage(damage);
  }

  private get statusTime(): number {
    return this.campaignEngine ? useTowerStore.getState().getCombatTime() : this.sceneTime;
  }

  private applyBulletHit(bullet: Bullet, target: Zombie, direct: boolean): void {
    bullet.hitIds.add(target.id);
    const { attack } = bullet;
    const now = this.statusTime;
    const chilled = Math.max(target.slowUntil, target.chillUntil, target.frozenUntil) > now;
    const weakened = chilled || target.hp < target.maxHp || !!this.campaignEngine;
    const armor = target.kind === 'shield' && !attack.splash ? 0.6 : 1;
    const bossMultiplier = target.isBoss ? attack.bossDamage : target.elite ? attack.eliteDamage : 1;
    const execute = target.hp < target.maxHp * 0.4 && attack.execute > 1;
    const shatter = bullet.critical && chilled ? attack.damage * attack.slowCritBonus : 0;
    const baseDamage = Math.round((bullet.damage + shatter) * armor * bossMultiplier * (weakened ? attack.corrosion : 1)
      * (execute ? attack.execute : 1) * (direct ? 1 : 1 + attack.shockDamage));
    const effect = execute ? 'execute' : bossMultiplier > 1 ? 'slayer' : 'normal';
    const damage = this.hitZombie(target, bullet.unitId, baseDamage, attack.knockback, attack.slowMs, effect, bullet.critical, attack);
    if (target.alive && attack.slowBonus) {
      target.deepSlowUntil = now + attack.slowMs;
      target.slowBonus = attack.slowBonus;
      if (!target.isBoss && Math.random() < attack.freezeChance) {
        target.frozenUntil = Math.max(target.frozenUntil, now + 1000);
        target.sprite.anims.pause();
      }
    }
    const source = bullet.unitId;
    if (target.isBoss && source === 'frostmage') target.chillUntil = Math.max(target.chillUntil, now + attack.slowMs);
    if (target.alive && attack.burnDamage && (source === 'shotgunner' || source === 'sniper')) {
      target.burns ??= {};
      const burn = target.burns[source] ??= { damage: 0, ticks: 0, next: 0, healEvery: attack.healEvery };
      if (!burn.ticks) burn.next = now + BURN_INTERVAL;
      burn.damage += Math.round(baseDamage * attack.burnDamage);
      burn.ticks = BURN_TICKS;
      target.burnUntil = Math.max(target.burnUntil, now + BURN_INTERVAL * BURN_TICKS);
    } else if (source === 'rocket' || (source === 'shotgunner' && attack.splash > 24 && !attack.shockDamage)) {
      target.burnUntil = Math.max(target.burnUntil, now + 460);
    }
    if (direct && bullet.critical) {
      playSfx('crit');
      if (bullet.tier < 4 && bullet.unitId !== 'rocket' && damage >= attack.damage * 3 && this.sceneTime >= this.nextCritNova) {
        this.spawnNova(target.x, target.y, 88);
        this.nextCritNova = this.sceneTime + (useTowerStore.getState().graphicsQuality === 'smooth' ? 300 : 120);
      }
    }
    if (!target.alive) this.checkSniperHeal(attack.healEvery);
  }

  private tickBurns(target: Zombie, now: number): void {
    if (!target.burns) return;
    for (const source of BURN_SOURCES) {
      const burn = target.burns[source];
      if (!burn || !burn.ticks || now < burn.next) continue;
      const amount = Math.ceil(burn.damage / burn.ticks);
      burn.damage -= amount;
      burn.ticks--;
      burn.next += BURN_INTERVAL;
      this.hitZombie(target, source, amount, 0, 0);
      if (!target.alive) {
        this.checkSniperHeal(burn.healEvery);
        return;
      }
    }
  }

  private checkSniperHeal(healEvery: number): void {
    if (healEvery && ++this.sniperKills >= healEvery) {
      this.sniperKills = 0;
      const state = useTowerStore.getState();
      if (state.breachHp < state.breachMaxHp) {
        state.restoreBreach();
        this.spawnPopup(WALL_RIGHT, this.getRoofY() - 30, '晨曦庇护 +1', '#6ee7b7', 13);
      }
    }
  }

  private updateZombieMountain(dt: number): void {
    const now = this.sceneTime;
    if (this.campaignEngine) {
      const target = this.zombies[0];
      this.tickBurns(target, this.statusTime);
      this.drawTrialTarget(target, now);
      return;
    }
    const roofY = this.getRoofY();
    const ground = this.zombies.filter(zombie => zombie.alive && zombie.kind !== 'flyer');
    const { activeChips, dailyMutator } = useTowerStore.getState();
    const chill = chipBonuses(activeChips).slow;
    const modifiers = dailyMutator?.modifiers;
    const enemySpeed = modifiers?.enemySpeedMultiplier ?? 1;
    const bossSpeed = enemySpeed * (modifiers?.bossSpeedMultiplier ?? 1);
    const slowStrength = modifiers?.slowMultiplier ?? 1;
    let highestPileY = GROUND_Y;

    for (const z of this.zombies) {
      if (!z.alive) continue;
      if (z.burns) {
        this.tickBurns(z, now);
        if (!z.alive) continue;
      }
      const slow = (z.slowUntil > now ? 0.45 : 0) + (z.deepSlowUntil > now ? z.slowBonus : 0) + (z.chillUntil > now ? chill : 0);
      const boss = z === this.boss ? this.boss : undefined;
      const charge = BOSS_ABILITIES[0];
      const stunned = boss?.phase === 'weakened' && boss.phaseMs > charge.vulnerableMs - charge.stunMs;
      const frozen = z.frozenUntil > now || stunned;
      const surge = boss?.phase === 'surging' ? charge.speedMultiplier : 1;
      const speedFactor = frozen ? 0 : (boss ? bossSpeed * surge : enemySpeed) * Math.max(0.15, 1 - slow * slowStrength);
      if (!frozen && z.sprite.anims.isPaused) z.sprite.anims.resume();
      if (z.kind === 'flyer') {
        const dx = WALL_RIGHT - z.x;
        const dy = roofY - z.y;
        const step = Math.min(1, z.speed * speedFactor * dt / Math.max(1, Math.hypot(dx, dy)));
        z.x += dx * step;
        z.y += dy * step;
      } else {
        if (!frozen && boss?.phase !== 'charging') this.moveGroundZombie(z, ground, speedFactor, dt);
        if (z.treasureTag) z.y = Math.max(z.y, roofY + 10);
        if (z.x <= WALL_RIGHT + 42 && z.y < highestPileY) highestPileY = z.y;
      }

      if (!z.treasureTag && z.y <= roofY + 8 && z.x <= WALL_RIGHT + 26) {
        const state = useTowerStore.getState();
        if (state.wallAegisUntil > state.getCombatTime()) {
          z.x = WALL_RIGHT + 112;
          this.playSkillFx('shockwave', WALL_RIGHT + 22, roofY, 92)?.setTint(0x62efff);
          continue;
        }
        const loss = z.isBoss ? 5 : 1;
        this.removeZombie(z);
        state.damageBreach(loss);
        this.impact(z.isBoss ? 0.005 : 0.002);
        this.spawnPopup(WALL_RIGHT + 12, roofY, state.damageNumberMode === 'off' ? '⚠️ 突破防线' : `⚠️ 突破防线 -${loss}`, '#fb7185', 13);
        if (useTowerStore.getState().gameOver) break;
        continue;
      }

      const offset = z.kind === 'flyer' ? -5 + (frozen ? 0 : Math.sin(now / 230 + z.id) * 4) : z.isBoss ? 28 : 13;
      z.sprite.setPosition(z.x, z.y + offset);
      if (z.critFlashUntil > now) z.sprite.setTintFill(z.critFlashUntil - now > 45 ? 0xfffdf0 : 0xffd45c);
      else if (z.flashUntil > now) z.sprite.setTintFill(z.enraged ? 0xff8899 : 0xfff4db);
      else if (z.treasureTag) z.sprite.setTint(0xffcf45);
      else if (frozen) z.sprite.setTint(0x8eeaff);
      else if (z.enraged) {
        const pulse = Math.round(110 + Math.sin(now / 110) * 50);
        z.sprite.setTint(Phaser.Display.Color.GetColor(255, pulse, pulse));
      } else if (z.burnUntil > now) z.sprite.setTint(0xff8844);
      else if (z.slowUntil > now || z.chillUntil > now) z.sprite.setTint(0x7dd3fc);
      else z.sprite.clearTint();
      this.drawZombieBar(z);
    }

    const pileMeters = Math.max(0, (GROUND_Y - highestPileY - 12) / PX_PER_METER);
    this.pileHeightText.setText(pileMeters >= 0.4 ? `尸山 ${pileMeters.toFixed(1)}米` : '');
    this.pileHeightText.setPosition(WALL_RIGHT + 12, Math.max(roofY + 4, highestPileY - 14));

    this.compactZombies();
  }

  private moveGroundZombie(z: Zombie, ground: Zombie[], speedFactor: number, dt: number): void {
    const speed = z.speed * speedFactor;
    const groundY = GROUND_Y - (z.isBoss ? 28 : 13);
    const blockedAhead = !z.isBoss && z.x < WALL_RIGHT + 86 && ground.some(
      (other) => other !== z && other.x < z.x + 4 && z.x - other.x < 18 && Math.abs(other.y - z.y) < 18,
    );

    if (z.x > WALL_RIGHT + 10) {
      if (blockedAhead) {
        z.y -= 42 * dt * speedFactor;
        z.x -= speed * 0.45 * dt;
        z.vy = 0;
      } else {
        z.x = Math.max(WALL_RIGHT + 8, z.x - speed * dt);
      }
    } else if (blockedAhead || z.y < groundY || z.isBoss) {
      z.y -= 28 * dt * speedFactor * (z.enraged ? 1.35 : 1);
    }

    if (z.y < groundY) {
      const supported = z.x <= WALL_RIGHT + 12 || ground.some(
        (other) => other !== z && Math.abs(other.x - z.x) < 20 && other.y > z.y + 6 && other.y - z.y < 24,
      );
      if (!supported) {
        z.vy += 380 * dt;
        z.y = Math.min(groundY, z.y + z.vy * dt);
        if (z.y >= groundY) z.vy = 0;
      } else {
        z.vy = 0;
      }
    }
  }

  private syncBossTempo(state: TowerGameState, blocked: boolean): void {
    if (state.engine !== this.sceneEngine) return;
    const surge = this.boss?.enraged && !this.campaignEngine && !state.trialActive && !blocked;
    setBgmTempo(surge ? 1.07 : 1);
  }

  private enrage(boss: Zombie): void {
    boss.enraged = true;
    boss.speed *= 1.35;
    const state = useTowerStore.getState();
    this.syncBossTempo(state, battlePaused(state) || battleOverlayOpen(state));
    this.syncBossHud();
    this.spawnNova(boss.x, boss.y, 260, 0xff143c);
    this.spawnBlast(boss.x, boss.y, 85, 0xff153c, true);
    this.impact(0.005);
    this.spawnPopup(Math.min(W - 58, boss.x), boss.y - 55, '💢 狂暴！', '#ff5369', 20);
    playSfx('death');
    useTowerStore.getState().broadcast('enrage');
    ESCORTS[this.wave.chapter].forEach((kind, index) => {
      this.spawnZombie(kind, Math.min(W - 56, boss.x + 20) + index * 30);
    });
  }

  private hitZombie(z: Zombie, source: string, amount: number, knockback: number, slowMs = 2200, effect: HitEffect = 'normal',
    critical = false, attack?: Bullet['attack']): number {
    if (!z.alive) return 0;
    const state = useTowerStore.getState();
    const bonus = chipBonuses(state.activeChips);
    const now = this.statusTime;
    const vulnerability = state.activeBuffs.find(buff => buff.id === 'laopeng' && buff.expiresAt > state.getCombatTime())?.runes?.vulnerability ?? 1;
    const adjusted = applyStatusDamage(Math.round(amount * vulnerability), z, now, synergyBonuses(state.units).statusDamage);
    let damage = targetDamage(adjusted, z.kind, state.relicLevels, bonus.bossDamage);
    if (z === this.boss) {
      const boss = this.boss;
      if (knockback >= BOSS_ABILITIES[0].heavyKnockback) this.interruptCharge();
      if (boss.phase === 'weakened') damage = Math.round(damage * BOSS_ABILITIES[0].damageMultiplier);
      if (boss.shieldHp > 0) {
        const hit = resolveBossShieldHit(boss.maxHp, boss.shieldHp, damage);
        damage = hit.damage;
        boss.shieldHp = hit.shieldHp;
        if (!boss.shieldHp) {
          if (effect === 'normal') effect = 'slayer';
          this.setBossPhase(boss, 'shattered', 1500, '💥 破盾虚弱！', '#8cfcff');
          this.playSkillFx('frost', boss.x, boss.y, 184);
        }
      }
    }
    if (!this.campaignEngine && !z.treasureTag && attack?.executeThreshold && damage < z.hp && z.hp - damage <= z.maxHp * attack.executeThreshold) {
      damage = z.hp;
      effect = 'execute';
    }
    if (z.kind === 'shield') playSfx('block');
    z.flashUntil = this.sceneTime + 55;
    if (critical && state.graphicsQuality === 'high') z.critFlashUntil = this.sceneTime + 95;
    if (slowMs > 0) z.slowUntil = Math.max(z.slowUntil, now + slowMs);
    if (bonus.slow) z.chillUntil = now + Math.max(2200, slowMs);
    if (effect === 'normal' && (z.isBoss || z.kind === 'brute' || z.kind === 'shield') && (bonus.bossDamage || state.relicLevels.star)) {
      effect = 'slayer';
    }
    this.showDamage(z, damage, effect, critical);
    const dealt = Math.min(z.hp, damage);
    const sample = this.dpsSamples.at(-1);
    if (sample?.time === this.dpsTime) sample.damage += dealt;
    else this.dpsSamples.push({ time: this.dpsTime, damage: dealt });
    if (this.campaignEngine) {
      state.addTrialDamage(damage, source, critical);
      return damage;
    }
    if (source !== 'skill') {
      this.pendingDamage ??= {};
      this.pendingDamage[source] = (this.pendingDamage[source] ?? 0) + dealt;
    }
    z.hp -= damage;
    if (knockback > 0) z.x = Math.min(W - 8, z.x + knockback * (z.isBoss ? 0.15 : 0.65));

    if (z.hp <= 0) {
      if (z.type !== 'boss') state.encounterMob(z.type);
      if (state.graphicsQuality === 'high') this.scatterPixels(z);
      this.removeZombie(z);
      if (z.isBoss) {
        this.impact(0.005);
        this.spawnNova(z.x, z.y, 240);
        this.spawnPopup(W / 2, state.bossCutIn ? 132 : 248, '✨ 首领掉落传奇遗物！碎片 +1', '#ffe478', 18);
        playSfx('death');
      } else if (z.kind === 'spitter') this.spawnBlast(z.x, z.y, 38, 0x77ff16, true);
      else this.spawnBlast(z.x, z.y, 14, 0x86efac);
      if (z.treasureTag) {
        this.spawnNova(z.x, z.y, 145, 0xffd342);
        this.spawnCoins(z.x, z.y, state.graphicsQuality === 'smooth' ? 12 : 22, 52);
        playSfx('coin');
      } else if (z.elite) this.spawnCoins(z.x, z.y, state.graphicsQuality === 'smooth' ? 4 : 6);
      else if (state.graphicsQuality === 'high') this.spawnCoins(z.x, z.y, z.isBoss ? 8 : 3, z.isBoss ? 30 : 24);
      if (z.isBoss || z.kind === 'brute' || z.kind === 'shield') playSfx('coin');
      this.lastKillPoint = { x: z.x, y: z.y };
      const earned = state.addGoldAndKill(z.treasureTag ? 'golden-raider' : z.gold, true, z.isBoss, this.lastKillPoint, !!z.elite, attack, critical);
      if (z.treasureTag) {
        this.spawnPopup(z.x, z.y - 40, `💰 财宝尸 +${formatNum(earned)} 金币  +2 💎`, '#ffe477', 16);
      } else if (z.elite && !state.eliteGemClaimed) {
        this.spawnPopup(z.x, z.y - 12, `⭐ 变异精英 +${earned}  💎 +1`, '#ffe47a', 15);
      } else this.spawnPopup(z.x, z.y - 12, `+${earned}`, '#fde047', 11, 'reward');
    } else if (z.isBoss && !z.enraged && z.hp <= z.maxHp / 2) {
      this.enrage(z);
    }
    return damage;
  }

  private updateWeaponDrops(seconds: number, smooth: boolean): void {
    if (!this.weaponDrops.length) return;
    const { weapon, point } = this.weaponDrops[0];
    const rarity = WEAPON_RARITIES[weapon.rarity];
    if (!this.weaponFx) {
      const left = Math.round(Math.max(24, Math.min(W - 24, point.x)));
      const top = Math.round(Math.max(76, Math.min(GROUND_Y, point.y)));
      const beam = this.add.graphics().setPosition(left, top).setDepth(66);
      const label = this.add.text(0, 0, `⚔️ ${rarity.label}武器掉落！${weapon.name}`, {
        fontFamily: PIXEL_FONT, fontSize: '15px', fontStyle: 'bold', color: rarity.color,
        stroke: '#080c15', strokeThickness: 2,
      }).setOrigin(0.5).setDepth(67);
      this.weaponFx = { beam, label, color: parseInt(rarity.color.slice(1), 16), age: 0 };
    }

    this.weaponFx.age += seconds;
    const { beam, label, color, age } = this.weaponFx;
    const duration = 1.5 + rarity.count * 0.2;
    if (age >= duration) {
      beam.destroy();
      label.destroy();
      this.weaponFx = undefined;
      this.weaponDrops.shift();
      return;
    }

    const fade = Math.min(1, (duration - age) / 0.38);
    const launch = 1 - Math.pow(1 - Math.min(1, age / 0.22), 3);
    const pulse = (1 + Math.sin(age * 11)) / 2;
    const below = beam.y < 220;
    const height = Math.min(108 + rarity.count * 18, beam.y - (below ? 10 : 78));
    const rise = Math.round(height * launch);
    const width = 7 + rarity.count * 2 + pulse * 2;
    beam.clear().setAlpha(fade);
    beam.fillStyle(color, 0.18).fillTriangle(-width * 2, -rise, width * 2, -rise, 0, 0);
    beam.fillStyle(color, 0.36).fillRect(-width, -rise, width * 2, rise);
    beam.fillStyle(color, 0.94).fillRect(-5, -rise, 10, rise);
    beam.fillStyle(0xffffff, 0.8 + pulse * 0.2).fillRect(-2, -rise, 4, rise);
    beam.fillStyle(color, 0.85).fillEllipse(0, 0, 44 + pulse * 8, 11);
    beam.fillStyle(0xffffff).fillEllipse(0, 0, 29, 5);
    if (!smooth) {
      const wave = (age * 1.6) % 1;
      beam.lineStyle(2, color, 1 - wave).strokeEllipse(0, 0, 32 + wave * 58, 8 + wave * 14);
      for (const side of [-1, 1]) {
        beam.lineStyle(1, color, 0.8).lineBetween(side * 9, 0, side * (18 + pulse * 4), -rise);
      }
    }

    const stars = (smooth ? 4 : 10) + rarity.count * 2;
    for (let index = 0; index < stars; index++) {
      const phase = (index / stars + age * 0.83) % 1;
      const side = index % 2 ? 1 : -1;
      const left = Math.round(side * (10 + 19 * phase + 6 * Math.sin(index * 7 + age * 5)));
      const top = -Math.round(phase * rise);
      const size = Math.round((index % 3 ? 3 : 5) * Math.sin(phase * Math.PI));
      beam.fillStyle(index % 3 ? color : 0xffffff, 0.95);
      beam.fillRect(left - size, top, size * 2 + 1, 1).fillRect(left, top - size, 1, size * 2 + 1);
    }

    const half = Math.ceil(label.width / 2) + 10;
    const center = Math.max(half + 5, Math.min(W - half - 82, beam.x));
    const offset = Math.round((below ? 38 : -height - 18) + (1 - launch) * 16 - (1 - fade) * 9);
    const edge = center - beam.x - half;
    beam.fillStyle(0x0a1020, 0.96).fillRect(edge, offset - 15, half * 2, 30);
    beam.lineStyle(2, color).strokeRect(edge, offset - 15, half * 2, 30);
    label.setPosition(center, beam.y + offset).setAlpha(launch * fade);
  }

  private scheduleSkill(delay: number, callback: () => void): void {
    const timer = this.time.delayedCall(delay, () => {
      if (!this.skillTimers.delete(timer)) return;
      const state = useTowerStore.getState();
      if (!battleOverlayOpen(state) && !battlePaused(state)) callback();
    });
    this.skillTimers.add(timer);
  }

  private playSkillFx(name: SkillFx, x: number, y: number, size: number, delay = 0): Phaser.GameObjects.Sprite | undefined {
    if (delay) {
      this.scheduleSkill(delay, () => this.playSkillFx(name, x, y, size));
      return;
    }
    const high = useTowerStore.getState().graphicsQuality === 'high';
    const { originX, originY } = SKILL_FX[name];
    const key = `fx-${name}`;
    const scale = size * (high ? 1 : 0.8) / 128;
    const sprite = this.add.sprite(Math.round(x), Math.round(y), key).setDepth(52)
      .setOrigin(originX, originY).setScale(scale).setAlpha(high ? 1 : 0.86);
    this.skillEffects.add(sprite);
    if (name === 'shockwave') {
      sprite.setScale(scale * 0.45).setBlendMode(Phaser.BlendModes.ADD);
      sprite.on('animationupdate', () => sprite.setScale(scale * (0.45 + sprite.anims.getProgress() * 0.65)));
    }
    sprite.once('animationcomplete', () => sprite.destroy());
    sprite.play(key);
    return sprite;
  }

  private showCallout(id: keyof typeof SKILL_CALLOUTS): void {
    this.banter.clear();
    const { text, color } = SKILL_CALLOUTS[id];
    const label = document.createElement('span');
    label.textContent = text;
    label.style.color = color;
    label.addEventListener('animationend', () => {
      label.remove();
      this.callouts.querySelector<HTMLElement>('[hidden]')?.removeAttribute('hidden');
    }, { once: true });
    label.hidden = this.callouts.childElementCount >= this.calloutRows;
    this.callouts.append(label);
  }

  private showHeroBuff(id: BuffId): void {
    const state = useTowerStore.getState();
    if (state.battlePaused || battleOverlayOpen(state)) return;
    this.showCallout(id);
    const high = state.graphicsQuality === 'high';
    if (id === 'laosi') {
      for (const { sprite } of this.roofHeroes) {
        this.flashMuzzle(sprite.x + sprite.displayWidth * 0.26, sprite.y - sprite.displayHeight * 0.38, 0, true);
      }
      return;
    }
    const front = this.zombies.filter(zombie => zombie.alive && zombie.x <= W).sort((first, second) => first.x - second.x);
    if (id === 'yanxiong') {
      this.interruptCharge();
      const { push } = runeEffects(id, state.heroBuffLevels[id]);
      if (push && !this.campaignEngine) {
        for (const target of front) target.x = Math.min(W - 8, target.x + push);
        this.playSkillFx('shockwave', (WALL_RIGHT + W) / 2, GROUND_Y - 36, 320);
      }
      this.playSkillFx('shockwave', (this.getPlatformLeft() + WALL_RIGHT) / 2, this.getRoofY() - 10, 172);
      this.playSkillFx('shockwave', front[0]?.x ?? WALL_RIGHT + 46, front[0]?.y ?? GROUND_Y - 24, 216, 90);
      this.spawnBlast(WALL_RIGHT, this.getRoofY() - 8, high ? 62 : 44, 0xffb22e, true);
      this.impact(0.003);
      return;
    }
    const { freezeMs } = runeEffects(id, state.heroBuffLevels[id]);
    const now = this.statusTime;
    if (freezeMs) {
      for (const target of front) {
        if (target.isBoss) continue;
        target.frozenUntil = Math.max(target.frozenUntil, now + freezeMs);
        target.sprite.anims.pause();
      }
    }
    const chilled = front.filter(zombie => Math.max(zombie.slowUntil, zombie.chillUntil, zombie.frozenUntil) > now);
    const targets = chilled.length ? chilled : front;
    this.playSkillFx('frost', WALL_RIGHT - 26, this.getRoofY() - 4, 136);
    this.playAlongLane('frost', targets, high ? 7 : 4);
  }

  private playAlongLane(name: 'lightning' | 'frost', targets: Zombie[], limit: number): void {
    const count = targets.length ? Math.min(limit, targets.length) : 3;
    const lightning = name === 'lightning';
    const chain = lightning && count > 1 ? this.add.graphics().setDepth(51) : null;
    chain?.lineStyle(2, 0xaffff2, 0.9).beginPath();
    for (let index = 0; index < count; index++) {
      const fraction = count === 1 ? 0 : index / (count - 1);
      const target = targets[Math.round(fraction * (targets.length - 1))];
      const x = target?.x ?? WALL_RIGHT + 45 + fraction * 215;
      const y = target?.y ?? GROUND_Y - 18;
      if (index === 0) chain?.moveTo(x, y);
      else chain?.lineTo(x, y);
      this.playSkillFx(name, x, y + 5, lightning ? 146 : 158, index * (lightning ? 26 : 42));
    }
    if (chain) {
      this.skillEffects.add(chain);
      chain.strokePath();
      this.tweens.add({ targets: chain, alpha: 0, duration: 310, onComplete: () => chain.destroy() });
    }
  }

  private showUltimateBanner(heroes: UnitDef[]): void {
    this.banter.clear();
    this.ultimateBanner?.remove();
    const banner = document.createElement('div');
    banner.className = 'ultimate-banner';
    banner.setAttribute('role', 'status');
    const portraits = document.createElement('div');
    for (const { heroId, color } of heroes) {
      const portrait = new Image();
      portrait.src = `${import.meta.env.BASE_URL}assets/ash/sprites/portrait_${heroId}_hd.png`;
      portrait.alt = '';
      portrait.style.borderColor = color;
      portraits.append(portrait);
    }
    banner.append(portraits, '⚡【五雄终极合击 · 末日审判】⚡');
    banner.addEventListener('animationend', () => {
      banner.remove();
      if (this.ultimateBanner === banner) this.ultimateBanner = undefined;
    }, { once: true });
    this.callouts.after(banner);
    this.ultimateBanner = banner;
  }

  private executeUltimate(): void {
    const state = useTowerStore.getState();
    if (state.battlePaused || battleOverlayOpen(state)) return;
    this.resolveMeteor(true);
    const heroes = UNIT_DEFS.filter(hero => state.units[hero.id].unlocked);
    const damage = computeUltimateDamage(state.getTotalDps(), heroes.length);
    const targets = this.zombies.filter(zombie => zombie.alive);
    this.showUltimateBanner(heroes);
    playSfx('lightning');
    playSfx('death');
    this.impact(0.006);
    const strikes = state.graphicsQuality === 'high' ? 5 : 3;
    this.playSkillFx('shockwave', WALL_RIGHT + 40, GROUND_Y - 38, 242);
    for (let index = 0; index < strikes; index++) {
      const center = WALL_RIGHT + (index + 0.5) * (W - WALL_RIGHT) / strikes;
      const delay = index * 65;
      this.playSkillFx('frost', center, GROUND_Y - 24, 152, delay);
      this.playSkillFx('lightning', center, GROUND_Y - 20, 192, delay + 85);
      this.playSkillFx('missile', center, GROUND_Y - 8, 140, delay + 165);
    }
    for (const target of targets) {
      this.hitZombie(target, 'ultimate', damage, target.isBoss ? 0 : 160, 0, 'slayer');
      if (target.alive && !target.isBoss) {
        target.frozenUntil = this.statusTime + 2000;
        target.sprite.anims.pause();
      }
    }
  }

  private executeActiveSkill(skillId: ActiveSkillDef['id']): void {
    const state = useTowerStore.getState();
    if (state.battlePaused || battleOverlayOpen(state)) return;
    this.showCallout(skillId);
    const high = state.graphicsQuality === 'high';
    const alive = this.zombies.filter((z) => z.alive);
    const damage = Math.round(state.getTotalDps() * skillMultiplier(skillId, state.skillLevels[skillId]));
    const { missile, lightning, barrage } = getSkillRuneModifiers(state.skillLevels, state.heroBuffLevels);
    const { knockback, critChance, critDamage } = combatStats(state.talentLevels, state.activeBuffs, state.claimedAchievements, state.getCombatTime(),
      state.relicLevels, state.activeChips, state.units, state.equippedWeapons, state.dailyMutator, state.claimedMasteryTiers,
      state.prestigeMedals, state.heroSpecs, state.claimedMedals, state.claimedWeaponCodexTiers, state.equippedGems, state.formationId,
      isLastStandActive(state.breachHp, state.breachMaxHp, state.trialActive),
      getStageWeather(state.stageIndex, state.endlessWave, state.trialActive),
      state.trialActive ? 0 : state.runBossKills);
    playSfx(skillId);

    if (skillId === 'missile') {
      this.resolveMeteor(true);
      this.impact(0.004);
      const strike = () => {
        const target = alive.find(zombie => zombie.alive);
        const bx = target?.x ?? WALL_RIGHT + 70;
        const by = target?.y ?? GROUND_Y - 24;
        this.playSkillFx('missile', bx, by, missile.radius * 1.5);
        if (high && missile.shots === 1) {
          this.playSkillFx('missile', bx - 48, by - 8, 94, 65);
          this.playSkillFx('missile', bx + 48, by + 4, 108, 120);
        }
        for (const zombie of alive) {
          if (!zombie.alive || Math.hypot(zombie.x - bx, zombie.y - by) > missile.radius) continue;
          const heavy = zombie.isBoss || zombie.kind === 'shield';
          const amount = Math.round(damage * (heavy ? missile.heavyMultiplier : 1));
          this.hitZombie(zombie, 'skill', amount, 75 * knockback);
          if (!missile.burnMs || !zombie.alive) continue;
          const now = this.statusTime;
          zombie.burns ??= {};
          const burn = zombie.burns.skill ??= { damage: 0, ticks: 0, next: 0, healEvery: 0 };
          burn.damage += Math.round(amount * missile.burnRatio);
          burn.ticks = missile.burnMs / BURN_INTERVAL;
          burn.next = now + BURN_INTERVAL;
          zombie.burnUntil = Math.max(zombie.burnUntil, now + missile.burnMs);
        }
      };
      strike();
      for (let shot = 1; shot < missile.shots; shot++) this.scheduleSkill(shot * 120, strike);
    } else if (skillId === 'lightning') {
      this.interruptCharge();
      const chain = alive.filter(zombie => zombie.x <= W)
        .sort((first, second) => Number(second.isBoss) - Number(first.isBoss) || first.x - second.x)
        .slice(0, lightning.targets);
      this.playAlongLane('lightning', chain, high ? lightning.targets : 5);
      for (const target of chain) {
        const hits = target.isBoss ? lightning.bossHits : 1;
        for (let hit = 0; hit < hits && target.alive; hit++) {
          if (hit) this.playSkillFx('lightning', target.x, target.y, 186, 110);
          this.hitZombie(target, 'skill', damage, 30 * knockback, lightning.slowMs, 'zap');
        }
      }
    } else {
      for (let wave = 0; wave < barrage.waves; wave++) {
        this.scheduleSkill(wave * 55, () => {
          const bx = state.trialActive ? alive[0].x + (Math.random() - 0.5) * 92 : WALL_RIGHT + 24 + Math.random() * (W - WALL_RIGHT - 40);
          const by = GROUND_Y - 20 - Math.random() * 50;
          this.playSkillFx('barrage', bx, by, 146);
          for (const target of this.zombies) {
            if (!target.alive || Math.hypot(target.x - bx, target.y - by) > 75) continue;
            const armor = target.kind === 'shield' && !barrage.pierceShield ? 0.6 : 1;
            const critical = Math.random() < critChance + barrage.critBonus;
            const amount = Math.round(damage * armor * (critical ? critDamage : 1));
            this.hitZombie(target, 'skill', amount, barrage.knockback * knockback, 2200, 'normal', critical);
          }
        });
      }
    }
  }

  private updateAutoCast(dt: number): void {
    const state = useTowerStore.getState();
    if (!state.autoCast) return;
    if (state.ultimateEnergy >= ULTIMATE_MAX_ENERGY && this.zombies.length) {
      state.castUltimate();
      return;
    }
    this.autoCastTimer -= dt;
    if (this.autoCastTimer > 0) return;
    this.autoCastTimer = 0.9;

    if (!state.trialActive && this.zombies.length < 4) return;
    const now = state.getCombatTime();
    for (const sk of ACTIVE_SKILLS) {
      if ((state.skillCooldowns[sk.id] ?? 0) <= now) {
        state.castSkill(sk.id);
        return;
      }
    }
    for (const hb of HERO_BUFF_SKILLS) {
      if ((state.heroCooldowns[hb.id] ?? 0) <= now) {
        state.castHeroBuff(hb.id);
        return;
      }
    }
  }

  private impact(intensity: number): void {
    const state = useTowerStore.getState();
    if (state.graphicsQuality === 'high' && !state.lowPowerMode) this.cameras.main.shake(110, intensity, false);
  }

  private clearCoins(): void {
    this.coins.forEach(coin => coin.gfx.destroy());
    this.coins.length = 0;
  }

  private spawnCoins(left: number, top: number, count: number, limit = 30): void {
    const lowPower = useTowerStore.getState().lowPowerMode;
    const maxCount = lowPower ? Math.min(count, 2) : count;
    const maxLimit = lowPower ? Math.min(limit, 8) : limit;
    for (let index = 0; index < maxCount && this.coins.length < maxLimit; index++) {
      const gfx = this.add.graphics().setDepth(48).setPosition(left, top);
      gfx.fillStyle(0xb76809).fillCircle(0, 1, 3.5);
      gfx.fillStyle(0xffc629).fillCircle(0, 0, 3);
      gfx.fillStyle(0xfffac0).fillRect(-1, -2, 1.5, 3);
      const vx = (index / (count - 1) - 0.5) * 170;
      this.coins.push({ gfx, x: left, y: top, vx, vy: -115 - Math.random() * 90, life: 0.75 });
    }
  }

  private updateCoins(dt: number): void {
    const targetX = TOWER_LEFT + TOWER_W / 2;
    const targetY = this.getRoofY();
    for (let i = this.coins.length - 1; i >= 0; i -= 1) {
      const c = this.coins[i];
      c.life -= dt;
      if (c.life > 0.5) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 490 * dt;
      } else {
        c.x += (targetX - c.x) * Math.min(1, dt * 7);
        c.y += (targetY - c.y) * Math.min(1, dt * 7);
        c.gfx.setAlpha(Math.min(1, c.life * 6));
      }
      c.gfx.setPosition(c.x, c.y);
      if (c.life <= 0) {
        c.gfx.destroy();
        this.coins.splice(i, 1);
      }
    }
  }

  private drawTrialTarget(target: Zombie, now: number): void {
    const { x, y, sprite, hpBar } = target;
    const pulse = (1 + Math.sin(now / 235)) / 2;
    const impact = Math.max(0, (target.flashUntil - now) / 55);
    const critical = target.critFlashUntil > now;
    const radius = 51 + pulse * 3 + impact * 4;
    const gold = 0xffcf59;
    const cyan = 0x5ff6ff;
    sprite.setDisplaySize(114 + impact * 6, 114 - impact * 4);
    if (impact > 0.6) sprite.setTint(critical ? gold : 0xbcfaff);
    else sprite.clearTint();
    hpBar.clear().setPosition(x, y);
    hpBar.lineStyle(8, cyan, 0.1 + pulse * 0.12).strokeCircle(0, 0, radius);
    hpBar.lineStyle(2, cyan, 0.85).strokeCircle(0, 0, radius);
    hpBar.lineStyle(2, gold, 0.9).strokeCircle(0, 0, 14 + impact * 5);
    hpBar.fillStyle(gold).fillCircle(0, 0, 3);
    for (let index = 0; index < 4; index++) {
      const angle = index * Math.PI / 2;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      hpBar.lineStyle(3, gold).lineBetween(dx * 36, dy * 36, dx * 59, dy * 59);
      hpBar.beginPath().arc(0, 0, radius - 5, angle - 0.32, angle + 0.32).strokePath();
    }
  }

  private drawZombieBar(z: Zombie): void {
    z.hpBar.clear();
    if (z === this.boss && this.boss.shieldHp > 0) {
      const pulse = Math.sin(this.sceneTime / 170);
      z.hpBar.fillStyle(0x53eaff, 0.14 + 0.05 * pulse).fillEllipse(z.x, z.y - 9, 74, 90);
      z.hpBar.lineStyle(2, 0x9cfbff, 0.8 + 0.2 * pulse).strokeEllipse(z.x, z.y - 9, 74, 90);
    }
    if (z.enraged) {
      const pulse = Math.sin(this.sceneTime / 110);
      z.hpBar.lineStyle(3, 0xff1744, 0.55 + 0.25 * pulse).strokeEllipse(z.x, z.sprite.y - 4, 65 + pulse * 10, 16);
    }
    if (z.kind === 'spitter') {
      z.hpBar.fillStyle(0x72ff1c, 0.17 + 0.07 * Math.sin(this.sceneTime / 130)).fillCircle(z.x, z.y, 16);
      z.hpBar.fillStyle(0xc3ff42).fillCircle(z.x - 6, z.y + 3, 2);
    }
    if (z.hp >= z.maxHp && !z.isBoss && !z.elite && !z.treasureTag) return;
    const w = z.isBoss ? 48 : z.elite || z.treasureTag ? 36 : 22;
    const visible = z.isBoss ? 0.95 : z.kind === 'flyer' ? 0.28 : z.kind === 'runner' || z.kind === 'spitter' ? 0.48 : 0.71;
    const top = Math.round(z.sprite.y - z.sprite.displayHeight * visible) - 5;
    if (z.treasureTag) {
      z.treasureTag.setPosition(Math.min(W - 32, Math.round(z.x)), top - 2);
      const left = Math.round(z.x + 9);
      const base = Math.round(z.sprite.y - 11);
      const pulse = Math.sin(this.sceneTime / 125);
      z.hpBar.fillStyle(0xffcf29, 0.35 + pulse * 0.12).fillCircle(left, base, 12 + pulse * 2);
      z.hpBar.fillStyle(0x88430c).fillRect(left - 7, base - 5, 14, 12).fillRect(left - 4, base - 10, 8, 5);
      z.hpBar.fillStyle(0xffba23).fillRect(left - 6, base - 4, 12, 9).fillRect(left - 3, base - 10, 6, 3);
      z.hpBar.fillStyle(0xfff6ad).fillRect(left - 4, base - 3, 3, 5).fillRect(left - 4, base - 6, 8, 1);
      for (let index = 0; index < 4; index++) {
        const phase = (this.sceneTime / 730 + index / 4) % 1;
        const sparkX = Math.round(z.x + (index % 2 ? 1 : -1) * (15 + 5 * phase));
        const sparkY = Math.round(z.sprite.y - phase * 30);
        z.hpBar.fillStyle(0xfff5ac, Math.sin(phase * Math.PI)).fillRect(sparkX - 2, sparkY, 5, 1).fillRect(sparkX, sparkY - 2, 1, 5);
      }
    }
    if (z.elite) {
      const pulse = Math.sin(this.sceneTime / 155);
      const width = 51 + pulse * 5;
      const aura = z.elite.aura.clear().setPosition(z.x, z.sprite.y - 3);
      aura.lineStyle(8, 0x9933ff, 0.34 + pulse * 0.12).strokeEllipse(0, 0, width, 14);
      aura.lineStyle(3, 0xc981ff, 0.9).strokeEllipse(0, 0, width, 14);
      aura.lineStyle(1.5, 0xffd55a, 0.95).strokeEllipse(0, 0, width - 7, 10);
      z.elite.tag.setPosition(Math.round(z.x), top - 1);
    }
    z.hpBar.fillStyle(0x0f172a, 0.85).fillRect(z.x - w / 2, top, w, 3);
    z.hpBar.fillStyle(z.treasureTag ? 0xffdc40 : z.isBoss ? 0xf59e0b : z.elite ? 0xd786ff : 0xf43f5e, 1)
      .fillRect(z.x - w / 2, top, w * Math.max(0, z.hp / z.maxHp), 3);
  }

  private spawnNova(x: number, y: number, width: number, tint = 0xffffff): void {
    const smooth = useTowerStore.getState().graphicsQuality === 'smooth';
    const nova = this.add.sprite(x, Math.min(GROUND_Y, y + 12), 'nova_impact').setOrigin(0.5, 0.9)
      .setDepth(52).setTint(tint).setBlendMode(Phaser.BlendModes.ADD).play('nova_impact');
    const scale = width / nova.width;
    this.skillEffects.add(nova);
    nova.setScale(scale * 0.42);
    this.tweens.add({
      targets: nova, scale, alpha: 0, duration: smooth ? 260 : 420, ease: 'Quad.easeOut',
      onComplete: () => nova.destroy(),
    });
  }

  private spawnBlast(x: number, y: number, r: number, color: number, expand = false): void {
    const g = this.add.graphics().setPosition(x, y).setDepth(52).setBlendMode(Phaser.BlendModes.ADD);
    this.skillEffects.add(g);
    g.fillStyle(color, expand ? 0.55 : 0.28).fillCircle(0, 0, r * 0.65);
    g.lineStyle(expand ? 4 : 2.5, color, 0.95).strokeCircle(0, 0, r);
    if (expand) g.setScale(0.2);
    this.tweens.add({ targets: g, scale: 1, alpha: 0, duration: expand ? 380 : 200, onComplete: () => g.destroy() });
  }

  private showDamage(target: Zombie, damage: number, effect: HitEffect, critical: boolean): void {
    const mode = useTowerStore.getState().damageNumberMode;
    if (mode === 'off' || (mode === 'crit-only' && !critical && effect === 'normal')) return;
    const heavy = effect === 'execute' || effect === 'slayer';
    const chilled = Math.max(target.slowUntil, target.chillUntil) > this.statusTime;
    const color = heavy ? '#ff4261' : effect === 'zap' ? '#419aff' : critical ? (chilled ? '#79faff' : '#ffc337') : '#fff5df';
    const top = target.y - (target.elite ? 80 : target.isBoss ? 64 : 38);
    const kind = critical || effect === 'execute' ? 'heavy' : effect;
    const width = critical ? 118 : heavy ? 92 : 62;
    const left = this.damageLane(target.x, top, width, POPUP_PRIORITY[kind]);
    if (left === undefined) return;
    const prefix = critical ? '⚡暴击 ' : effect === 'execute' ? '处决 ' : effect === 'zap' ? 'ϟ ' : '';
    this.spawnPopup(left, top, `${prefix}${formatCompactDamage(damage)}`,
      color, critical ? 16 : heavy ? 14 : effect === 'zap' ? 13 : 12, kind, critical);
  }

  private damageLane(origin: number, top: number, width: number, priority: number): number | undefined {
    const inset = width / 2 + 3;
    const first = Phaser.Math.Clamp(origin, inset, W - inset);
    const second = first + (first > W / 2 ? -width : width);
    for (const left of [first, second]) {
      const blocked = this.activePopups.some(({ label, priority: existing }) => existing >= priority &&
        label.alpha > 0.35 && Math.abs(label.y - top) < 23 && Math.abs(label.x - left) < (label.width + width) / 2);
      if (!blocked) return left;
    }
  }

  private recyclePopup(index: number): void {
    const [popup] = this.activePopups.splice(index, 1);
    this.popupPool.push(popup.label.setVisible(false).setActive(false));
  }

  private trimPopups(limit: number, priority: number): boolean {
    while (this.activePopups.length > limit) {
      let oldest = 0;
      for (let index = 1; index < this.activePopups.length; index++) {
        if (this.activePopups[index].priority < this.activePopups[oldest].priority) oldest = index;
      }
      if (this.activePopups[oldest].priority > priority) return false;
      this.recyclePopup(oldest);
    }
    return true;
  }

  private updatePopups(delta: number, limit: number): void {
    for (let index = this.activePopups.length - 1; index >= 0; index--) {
      const popup = this.activePopups[index];
      popup.age += delta;
      const progress = popup.age / popup.duration;
      if (progress >= 1) {
        this.recyclePopup(index);
        continue;
      }
      const rise = popup.priority === POPUP_PRIORITY.notice ? 38 * progress : popup.age * 0.105;
      popup.label.setY(Math.round(popup.startY - rise)).setAlpha(Math.min(1, (1 - progress) * 2));
      if (popup.punch) {
        popup.label.setScale(1.35 - 0.35 * Phaser.Math.Easing.Elastic.Out(Math.min(1, popup.age / 220)));
        if (popup.age >= 220) popup.punch = false;
      }
    }
    this.trimPopups(limit, POPUP_PRIORITY.notice);
  }

  private spawnPopup(x: number, y: number, text: string, color: string, size = 12, kind: PopupKind = 'notice', punch = false): void {
    const priority = POPUP_PRIORITY[kind];
    if (!this.trimPopups(POPUP_LIMIT[useTowerStore.getState().graphicsQuality] - 1, priority)) return;
    let label = this.popupPool.pop();
    if (!label) {
      label = this.add.text(0, 0, '', {
        fontFamily: PIXEL_FONT, fontStyle: 'bold', stroke: '#0d121a', strokeThickness: 3, resolution: 2,
      }).setOrigin(0.5);
      this.skillEffects.add(label);
    }
    const fontSize = `${size}px`;
    if (label.style.color !== color || label.style.fontSize !== fontSize) {
      label.style.setStyle({ color, fontSize }, label.style.fontSize !== fontSize || label.text === text);
    }
    const scale = punch ? 1.35 : 1;
    label.setText(text).setVisible(true).setActive(true).setAlpha(1).setScale(scale).setDepth(62 + priority);
    const inset = Math.ceil(label.displayWidth / 2) + 2;
    const startY = Math.max(30, Math.round(y));
    label.setPosition(Phaser.Math.Clamp(Math.round(x), inset, W - inset), startY);
    const duration = kind === 'notice' ? 1050 : kind === 'heavy' ? 650 : 510;
    this.activePopups.push({ label, priority, startY, age: 0, duration, punch });
  }
}
