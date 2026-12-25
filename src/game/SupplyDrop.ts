import Phaser from 'phaser';

const DESCENT_SECONDS = 12;
const GROUND_SECONDS = 6;

export class SupplyDrop extends Phaser.GameObjects.Container {
  private age = 0;
  private readonly canopy: Phaser.GameObjects.Graphics;
  private readonly beacon: Phaser.GameObjects.Graphics;
  private readonly label: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, private readonly ground: number, collect: () => void) {
    super(scene, 348, 0);
    scene.add.existing(this);
    this.setDepth(60).setSize(104, 104).setInteractive({ useHandCursor: true }).on('pointerdown', collect);
    this.beacon = scene.add.graphics().lineStyle(2, 0xffde68).strokeCircle(0, 0, 24);
    this.beacon.fillStyle(0xffbd22, 0.2).fillCircle(0, 0, 22);
    this.canopy = scene.add.graphics().lineStyle(1.5, 0xfff1bb);
    for (const anchor of [-26, -10, 10, 26]) this.canopy.lineBetween(anchor, -32, Math.sign(anchor) * 12, -10);
    const widths = [10, 18, 23, 27, 29, 30];
    widths.forEach((width, row) => {
      const top = -55 + row * 4;
      this.canopy.fillStyle(0x381f30).fillRect(-width - 2, top, width * 2 + 4, 6);
      this.canopy.fillStyle(row < 3 ? 0xff794e : 0xd94439).fillRect(-width, top, width * 2, 4);
      this.canopy.fillStyle(0xffefab).fillRect(-4 - row, top, 8 + row * 2, 4);
    });
    const box = scene.add.graphics().fillStyle(0x281724).fillRect(-18, -14, 36, 29);
    box.fillStyle(0xbf691d).fillRect(-16, -12, 32, 25);
    box.fillStyle(0xffc43d).fillRect(-16, -12, 32, 6).fillRect(-14, -4, 28, 14);
    box.fillStyle(0x61312b).fillRect(-12, -12, 4, 25).fillRect(8, -12, 4, 25).fillRect(-16, -6, 32, 3);
    box.fillStyle(0xfff8c7).fillRect(-2, -3, 4, 12).fillRect(-6, 1, 12, 4);
    this.label = scene.add.text(0, 23, '📦 点我领补给', {
      fontFamily: 'FusionPixel, Microsoft YaHei, sans-serif', fontSize: '12px', color: '#ffdf72',
      backgroundColor: '#261726e6', padding: { x: 5, y: 3 },
    }).setOrigin(0.5);
    this.add([this.beacon, this.canopy, box, this.label]);
  }

  advance(seconds: number): boolean {
    this.age += seconds;
    const progress = Math.min(1, this.age / DESCENT_SECONDS);
    const pulse = (1 + Math.sin(this.age * 5)) / 2;
    this.setPosition(348 - 46 * progress + 16 * Math.sin(progress * Math.PI * 4), (this.ground - 15) * progress);
    this.beacon.setScale(0.95 + pulse * 0.4).setAlpha(0.95 - pulse * 0.55);
    this.canopy.setVisible(progress < 1);
    this.label.setY(progress === 1 ? -29 : 24);
    return this.age >= DESCENT_SECONDS + GROUND_SECONDS;
  }
}
