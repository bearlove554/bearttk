import { afterEach, assert, describe, test, vi } from 'vitest';
import { battleWave, endlessWaveConfig, FINAL_STAGE } from '../src/data/stages';
import {
  MAX_WALL_LEVEL, UNIT_DEFS, computeBulkUnitUpgrade, computeBulkWallUpgrade,
  unitUpgradeCost, wallUpgradeCost, type BuyMode,
} from '../src/data/towerData';
import { newGame } from '../src/engine/save';
import { ZombieTowerScene } from '../src/game/ZombieTowerScene';
import { useTowerStore } from '../src/store/towerStore';

vi.mock('phaser', () => ({ default: { Scene: class {}, GameObjects: { Container: class {} } } }));
vi.mock('../src/engine/sfx', () => ({ playSfx: vi.fn() }));

afterEach(() => {
  vi.restoreAllMocks();
  useTowerStore.setState(useTowerStore.getInitialState(), true);
});

describe('wave pressure and rewards', () => {
  test('all 80 campaign waves retain their HP and reward curves without an oversized opener', () => {
    for (let stage = 0; stage <= FINAL_STAGE; stage++) {
      let previousCount = 0;
      let previousHp = 0;
      for (let index = 0; index < 5; index++) {
        const wave = battleWave(stage, index, 0);
        assert.isTrue([wave.hpScale, wave.goldScale, wave.count].every(Number.isFinite));
        assert.isAtLeast(wave.count, previousCount);
        assert.isAbove(wave.hpScale, previousHp);
        if (stage > 0) {
          const prior = battleWave(stage - 1, index, 0);
          assert.isAbove(wave.hpScale, prior.hpScale);
          assert.isAbove(wave.goldScale, prior.goldScale);
          assert.isAtMost(wave.hpScale / prior.hpScale, 1.45);
          assert.isAtMost(wave.goldScale / prior.goldScale, 1.3);
        }
        assert.equal(wave.boss, index === 4);
        previousCount = wave.count;
        previousHp = wave.hpScale;
      }
      const bossWave = battleWave(stage, 4, 0);
      assert.equal(bossWave.hpScale / battleWave(stage, 0, 0).hpScale, 2);
    }
    assert.equal(battleWave(0, 0, 0).count, 45);
    assert.equal(battleWave(1, 0, 0).count, 68);
    assert.equal(battleWave(FINAL_STAGE, 0, 0).count, 238);
  });

  test('endless starts at the campaign finale and ramps without a reward reset', () => {
    const finale = battleWave(FINAL_STAGE, 4, 0);
    const first = endlessWaveConfig(1);
    assert.equal(first.hpScale, finale.hpScale);
    assert.equal(first.goldScale, finale.goldScale);
    let previous = first;
    for (let depth = 0; depth < 100; depth++) {
      const wave = endlessWaveConfig(depth + 1);
      assert.isTrue([wave.hpScale, wave.goldScale, wave.count].every(Number.isFinite));
      assert.equal(wave.boss, (depth + 1) % 5 === 0);
      if (depth > 0) {
        assert.isAbove(wave.hpScale, previous.hpScale);
        assert.isAbove(wave.goldScale, previous.goldScale);
        assert.isAbove(wave.count, previous.count);
        assert.isAtMost(wave.hpScale / previous.hpScale, 1.07);
        assert.isAtMost(wave.goldScale / previous.goldScale, 1.05);
      }
      previous = wave;
    }
  });

  function openingScene(roll: number) {
    vi.spyOn(Math, 'random').mockReturnValue(roll);
    useTowerStore.setState({ ...newGame(), titleSplashOpen: false });
    const scene = new ZombieTowerScene();
    const sprite = (x: number, y: number) => ({
      x, y, displayWidth: 0,
      setDisplaySize(width: number) { this.displayWidth = width; return this; },
      setName() { return this; }, setFlipX() { return this; }, setOrigin() { return this; },
      setDepth() { return this; }, play() { return this; },
    });
    Object.assign(scene, { time: { now: 0 }, add: { sprite, graphics: () => ({ setDepth: vi.fn() }) } });
    scene['beginWave'](0);
    return scene;
  }

  test.each(Array.from({ length: FINAL_STAGE + 1 }, (_, index) => index))('stage %i ends with one boss at the intended mob HP ratios', stageIndex => {
    const scene = openingScene(0.9);
    useTowerStore.setState({ stageIndex });
    scene['beginWave'](4);
    let seed = 42;
    vi.mocked(Math.random).mockImplementation(() => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    });
    const count = battleWave(stageIndex, 4, 0).count;
    for (let spawned = 0; spawned < count; spawned += 3) scene['updateSpawning'](0.4);
    const zombies = scene['zombies'];
    assert.lengthOf(zombies, count);
    assert.lengthOf(zombies.filter(zombie => zombie.isBoss), 1);
    const boss = zombies[count - 1];
    assert.isTrue(boss.isBoss);
    const wave = battleWave(stageIndex, 4, 0);
    assert.equal(boss.maxHp, Math.round(1400 * wave.hpScale));
    assert.equal(boss.gold, Math.round(220 * wave.goldScale));
    const dps = useTowerStore.getState().getTotalDps();
    const bossSeconds = boss.maxHp / dps;
    for (const kind of ['walker', 'runner', 'brute', 'shield', 'spitter', 'flyer']) {
      const mob = zombies.find(zombie => zombie.kind === kind);
      assert.ok(mob, kind);
      assert.isAbove(boss.maxHp, mob.maxHp);
      assert.isAbove(boss.gold, mob.gold);
      const killTimeRatio = bossSeconds / (mob.maxHp / dps);
      assert.isAtLeast(killTimeRatio, 9.9, kind);
      assert.isAtMost(killTimeRatio, 37, kind);
    }
  });

  test.each([[0, 1, 0], [1, 0, 0], [FINAL_STAGE, 0, 1]])('normal entry for stage %i wave %i endless %i', (stageIndex, waveIndex, endlessWave) => {
    const scene = openingScene(0.9);
    useTowerStore.setState({ stageIndex, endlessWave });
    scene['beginWave'](waveIndex);
    scene['updateSpawning'](0.049);
    assert.lengthOf(scene['zombies'], 0);
    scene['updateSpawning'](0.002);
    assert.isAbove(scene['zombies'][0].x, 440);
  });

  test('the first active frame creates a fully visible enemy and keeps the normal batch cadence', () => {
    const scene = openingScene(0.35);
    scene['updateSpawning'](1 / 60);
    const zombies = scene['zombies'];
    assert.lengthOf(zombies, 2);
    const lead = zombies[0];
    assert.equal(lead.kind, 'brute');
    assert.isAtMost(lead.sprite.x + lead.sprite.displayWidth / 2, 440);
    assert.isAbove(lead.sprite.x - lead.sprite.displayWidth / 2, 134);
    assert.isAbove(zombies[1].x, 440);
    scene['updateSpawning'](0.7);
    assert.lengthOf(zombies, 2);
    scene['updateSpawning'](0.03);
    assert.lengthOf(zombies, 4);
  });

  test('starter gold funds both tutorial purchases and base first-wave gold reaches double shot', () => {
    const scene = openingScene(0.9);
    const { getState } = useTowerStore;
    assert.equal(getState().getTotalDps(), 94);
    assert.isTrue(getState().upgradeUnit('rifleman'));
    assert.isTrue(getState().upgradeUnit('shotgunner'));
    assert.equal(getState().gold, 15);
    assert.equal(getState().getTotalDps(), 225);
    for (let batch = 0; batch < 23; batch++) scene['updateSpawning'](0.72);
    assert.lengthOf(scene['zombies'], 45);
    const budget = scene['zombies'].reduce((gold, zombie) => gold + zombie.gold, getState().gold);
    assert.isAtLeast(computeBulkUnitUpgrade(UNIT_DEFS[0], 2, budget, 'max').levels, 8);
  });
});

describe('bulk upgrade economy', () => {
  function checkQuotes(price: (level: number) => number, quote: (level: number, gold: number, mode: BuyMode) =>
    ReturnType<typeof computeBulkWallUpgrade>) {
    let fullCost = 0;
    const previous = { 1: 0, 10: 0, max: 0 };
    for (let level = 1; level <= 200; level++) {
      assert.isAbove(price(level), level === 1 ? 0 : price(level - 1));
      if (level < 200) fullCost += price(level);
      for (const mode of [1, 10, 'max'] as const) {
        const levels = mode === 'max' ? 7 : mode;
        let cost = 0;
        for (let offset = 0; offset < levels; offset++) cost += price(level + offset);
        const actual = quote(level, cost, mode);
        assert.isTrue(Number.isFinite(actual.cost));
        assert.isAbove(actual.cost, previous[mode]);
        assert.deepEqual(actual, { cost, levels, canAfford: true });
        previous[mode] = actual.cost;
        const short = quote(level, cost - Math.max(1, cost * Number.EPSILON), mode);
        if (mode === 'max') assert.equal(short.levels, levels - 1);
        else assert.isFalse(short.canAfford);
      }
    }
    assert.deepEqual(quote(1, fullCost, 'max'), { levels: 199, cost: fullCost, canAfford: true });
  }

  test.each(UNIT_DEFS)('$id x1/x10/max matches sequential prices through level 200', def => {
    checkQuotes(level => unitUpgradeCost(def, level), (level, gold, mode) => computeBulkUnitUpgrade(def, level, gold, mode));
  });

  test('wall x1/x10/max gives positive quotes at level 200 without changing the live cap', () => {
    checkQuotes(wallUpgradeCost, (level, gold, mode) => computeBulkWallUpgrade(level, gold, mode, 210));
    assert.equal(MAX_WALL_LEVEL, 11);
    for (const mode of [1, 10, 'max'] as const) {
      assert.deepEqual(computeBulkWallUpgrade(10, Infinity, mode), { levels: 1, cost: wallUpgradeCost(10), canAfford: true });
      assert.deepEqual(computeBulkWallUpgrade(11, Infinity, mode), { levels: 0, cost: 0, canAfford: false });
    }
  });
});
