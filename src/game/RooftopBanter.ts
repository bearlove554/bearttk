import type Phaser from 'phaser';
import { pickHeroBanter, type BanterSituation } from '@/data/heroBanter';
import type { HeroId } from '@/data/towerData';

type RooftopHero = { heroId: HeroId; sprite: Phaser.GameObjects.Sprite };
const nextDelay = () => 20 + Math.random() * 8;

export class RooftopBanter {
  private bubble?: Phaser.GameObjects.Container;
  private remaining = nextDelay();
  private age = 0;

  constructor(private readonly scene: Phaser.Scene) {}

  update(seconds: number, heroes: readonly RooftopHero[], blocked: boolean, situation?: BanterSituation): void {
    this.remaining -= seconds;
    if (blocked || !heroes.length) return this.clear();
    if (this.bubble) {
      this.age += seconds;
      if (this.age >= 2.4) return this.clear();
      this.bubble.setAlpha(Math.min(1, (2.4 - this.age) / 0.35));
      return;
    }
    if (this.remaining > 0) return;
    this.remaining = nextDelay();
    this.age = 0;
    const hero = heroes[Math.floor(Math.random() * heroes.length)];
    const label = this.scene.add.text(6, 3, pickHeroBanter(hero.heroId, Math.random, situation), {
      fontFamily: 'FusionPixel, Consolas, Microsoft YaHei, monospace', fontSize: '12px',
      fontStyle: 'bold', color: '#fff4d2', resolution: 2,
    });
    const width = Math.ceil(label.width) + 12;
    const height = Math.ceil(label.height) + 6;
    const center = Math.round(hero.sprite.x);
    const left = Math.max(3, Math.round(center - width / 2));
    const tail = center - left;
    const head = Math.min(...heroes.map(({ sprite }) => sprite.y - sprite.displayHeight * sprite.originY));
    const top = Math.max(35, Math.round(head - height - 4));
    const frame = this.scene.add.graphics().fillStyle(0xf4cf70)
      .fillRect(2, 0, width - 4, height).fillRect(0, 2, width, height - 4)
      .fillRect(tail - 5, height, 10, 2).fillRect(tail - 3, height + 2, 6, 2).fillRect(tail - 1, height + 4, 2, 2)
      .fillStyle(0x241b2c).fillRect(2, 2, width - 4, height - 4);
    this.bubble = this.scene.add.container(left, top, [frame, label]).setDepth(78);
  }

  clear(): void {
    this.bubble?.destroy();
    this.bubble = undefined;
  }

  reset(): void {
    this.clear();
    this.remaining = nextDelay();
  }
}
