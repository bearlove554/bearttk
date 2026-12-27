import Phaser from 'phaser';

export class BossMeteor extends Phaser.GameObjects.Container {
  private readonly halo: Phaser.GameObjects.Graphics;
  private readonly trail: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, private readonly startX: number, private readonly startY: number,
    private readonly wallX: number, private readonly wallY: number, shatter: () => void) {
    super(scene, startX, startY);
    scene.add.existing(this);
    this.setDepth(72).setSize(96, 104).setInteractive({ useHandCursor: true }).on('pointerdown', shatter);
    this.trail = scene.add.graphics();
    for (let step = 6; step > 0; step--) {
      this.trail.fillStyle(step > 3 ? 0xff4325 : 0xffaf24, 0.9 - step * 0.1).fillCircle(step * 7, 0, 15 - step * 2);
    }
    this.halo = scene.add.graphics().fillStyle(0xff5016, 0.32).fillCircle(0, 0, 27)
      .lineStyle(2, 0xfff4ac).strokeCircle(0, 0, 25).lineStyle(2, 0xff812a).strokeCircle(0, 0, 28);
    const core = scene.add.graphics().fillStyle(0xff4820).fillCircle(0, 0, 16)
      .fillStyle(0xffba27).fillCircle(0, 0, 12).fillStyle(0xfff7b2).fillCircle(-2, -2, 8);
    const prompt = scene.add.text(0, 38, '点击击碎', {
      fontFamily: 'FusionPixel, Microsoft YaHei, sans-serif', fontSize: '14px', fontStyle: 'bold', resolution: 2,
      color: '#fff3b4', backgroundColor: '#5a180aee', padding: { x: 6, y: 3 },
    }).setOrigin(0.5);
    this.add([this.trail, this.halo, core, prompt]);
    this.advance(0);
  }

  advance(progress: number): void {
    const lift = Math.min(155, (this.startY + this.wallY) / 2 - 194);
    const arc = 4 * progress * (1 - progress);
    const horizontal = this.startX - this.wallX;
    const vertical = this.wallY - this.startY;
    const outward = Math.max(0, 80 - horizontal / 2);
    this.setPosition(this.startX - horizontal * progress + outward * arc, this.startY + vertical * progress - lift * arc);
    const slope = 4 * (1 - 2 * progress);
    this.trail.setRotation(Math.atan2(lift * slope - vertical, horizontal - outward * slope));
    this.halo.setScale(1 + 0.1 * Math.sin(progress * Math.PI * 12));
  }
}
