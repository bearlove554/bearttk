import Phaser from 'phaser';
import { ZombieTowerScene } from '@/game/ZombieTowerScene';

export const createTowerGame = (parent: HTMLElement): Phaser.Game =>
  new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: 440,
    height: 430,
    backgroundColor: '#17212b',
    pixelArt: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [ZombieTowerScene],
  });
