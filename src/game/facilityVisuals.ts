import type Phaser from 'phaser';

type Graphics = Phaser.GameObjects.Graphics;
const outline = 0x071427;

function bolt(gfx: Graphics, left: number, top: number, endX: number, endY: number, phase: number, smooth: boolean) {
  const steps = smooth ? 4 : 7;
  const dx = endX - left;
  const dy = endY - top;
  gfx.beginPath().moveTo(left, top);
  for (let index = 1; index < steps; index++) {
    const jitter = (index % 2 ? 1 : -1) * (2 + (phase + index * 2) % 3);
    gfx.lineTo(Math.round(left + dx * index / steps) + (Math.abs(dy) >= Math.abs(dx) ? jitter : 0),
      Math.round(top + dy * index / steps) + (Math.abs(dx) > Math.abs(dy) ? jitter : 0));
  }
  gfx.lineTo(endX, endY);
  if (!smooth) gfx.lineStyle(5, 0x008aff, 0.55).strokePath();
  gfx.lineStyle(2, 0x89fdff).strokePath();
}

export function drawGrid(gfx: Graphics, wall: number, roof: number, ground: number, now: number,
  targets: readonly { x: number; y: number }[], smooth: boolean) {
  const top = roof + 12;
  const bottom = ground - 8;
  const gaps = Math.max(1, Math.round((bottom - top) / 32));
  const spacing = (bottom - top) / gaps;
  const rail = wall + 5;
  const phase = Math.floor(now / (smooth ? 95 : 55));
  gfx.fillStyle(outline).fillRect(wall, top, 4, bottom - top);
  gfx.fillStyle(0x229ace).fillRect(wall + 1, top, 1, bottom - top);
  for (let index = 0; index <= gaps; index++) {
    const center = top + Math.round(index * spacing);
    if (index && (targets.length || (phase + index * 5) % 11 < 2)) {
      bolt(gfx, rail, top + Math.round((index - 1) * spacing), rail, center, phase + index, smooth);
    }
    gfx.fillStyle(outline).fillRect(wall - 3, center - 4, 12, 9);
    gfx.fillStyle(0x7496b9).fillRect(wall - 2, center - 3, 3, 7);
    gfx.fillStyle(0x087eb5).fillRect(wall + 2, center - 3, 6, 7);
    gfx.fillStyle(0x45edff).fillRect(wall + 2, center - 2, 6, 4);
    gfx.fillStyle(0xe4ffff).fillRect(wall + 3, center - 2, 4, 2);
  }
  for (const target of targets) {
    const nearest = Math.max(0, Math.min(gaps, Math.round((target.y - top) / spacing)));
    bolt(gfx, rail, top + Math.round(nearest * spacing), target.x, target.y, phase, smooth);
    gfx.fillStyle(0xdeffff).fillRect(target.x - 4, target.y - 1, 9, 3).fillRect(target.x - 1, target.y - 4, 3, 9);
  }
}

export function drawTurret(gfx: Graphics, center: number, pivot: number, angle: number) {
  const muzzleX = Math.round(center + 15 * Math.cos(angle));
  const muzzleY = Math.round(pivot + 15 * Math.sin(angle));
  gfx.fillStyle(outline).fillRect(center - 11, pivot + 5, 20, 7).fillRect(center - 7, pivot - 7, 14, 13);
  gfx.fillStyle(0x71839d).fillRect(center - 10, pivot + 6, 18, 3).fillRect(center - 6, pivot - 6, 12, 10);
  gfx.fillStyle(0xffb32c).fillRect(center - 5, pivot - 5, 10, 3).fillRect(center - 9, pivot + 9, 5, 2);
  gfx.lineStyle(7, outline).lineBetween(center, pivot, muzzleX, muzzleY);
  gfx.lineStyle(3, 0xadbfd3).lineBetween(center, pivot, muzzleX, muzzleY);
  gfx.fillStyle(outline).fillRect(muzzleX - 3, muzzleY - 3, 6, 6).fillRect(center - 4, pivot - 3, 8, 7);
  gfx.fillStyle(0xff7733).fillRect(muzzleX - 1, muzzleY - 1, 3, 3).fillRect(center - 2, pivot - 1, 4, 3);
  gfx.fillStyle(0xffedac).fillRect(center - 2, pivot - 1, 3, 1);
}

export function drawDrone(gfx: Graphics, wall: number, roof: number, now: number, repairing: boolean, smooth: boolean) {
  const center = wall + 29 + Math.round(4 * Math.sin(now / 950));
  const height = Math.round(Math.max(62, roof - 58) + 3 * Math.sin(now / 310));
  if (repairing) {
    const pad = wall - 7;
    if (!smooth) gfx.lineStyle(10, 0x09fe89, 0.24).lineBetween(center, height, pad, roof);
    gfx.lineStyle(4, 0x00d581).lineBetween(center, height, pad, roof);
    gfx.lineStyle(2, 0xc2ffda).lineBetween(center, height, pad, roof);
    gfx.fillStyle(0x86ffac).fillRect(pad - 5, roof - 2, 11, 3).fillRect(pad - 1, roof - 6, 3, 11);
  }
  gfx.fillStyle(outline).fillRect(center - 12, height - 3, 24, 5).fillRect(center - 8, height - 7, 16, 14);
  gfx.fillStyle(0x7696ad).fillRect(center - 7, height - 5, 14, 10);
  gfx.fillStyle(0xe5f4ff).fillRect(center - 6, height - 6, 12, 8);
  gfx.fillStyle(0x059764).fillRect(center - 1, height - 5, 2, 6).fillRect(center - 3, height - 3, 6, 2);
  gfx.fillStyle(repairing ? 0x78ff97 : 0x53f7ff).fillRect(center - 3, height + 3, 6, 2);
  for (let side = -1; side <= 1; side += 2) {
    const port = center + side * 12;
    if (!smooth) gfx.fillStyle(0x03eaff, 0.22).fillCircle(port, height + 5, 6);
    gfx.fillStyle(outline).fillRect(port - 4, height - 5, 8, 9);
    gfx.fillStyle(0x9cbacf).fillRect(port - 3, height - 4, 6, 4);
    gfx.fillStyle(0x32defb).fillRect(port - 2, height + 2, 4, 4 + Math.floor(now / 90) % 3);
    gfx.fillStyle(0xd9ffff).fillRect(port - 1, height + 2, 2, 3);
  }
}
