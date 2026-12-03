import Phaser from 'phaser';
import { textStyle } from './config';
import { Sound } from './audio';

/** Duży, kolorowy, „miękki” przycisk dla dzieci. */
export function makeButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onClick: () => void,
  opts: { w?: number; h?: number; color?: number; dark?: number; size?: number } = {},
) {
  const w = opts.w ?? 260;
  const h = opts.h ?? 84;
  const color = opts.color ?? 0x7ed957;
  const dark = opts.dark ?? 0x3fae2a;
  const g = scene.add.graphics();
  const draw = (pressed: boolean) => {
    g.clear();
    const off = pressed ? 4 : 0;
    g.fillStyle(0x000000, 0.22).fillRoundedRect(-w / 2, -h / 2 + 8, w, h, 26);
    g.fillStyle(0x3d2414, 1).fillRoundedRect(-w / 2 - 4, -h / 2 - 4 + off, w + 8, h + 8, 28);
    g.fillStyle(dark, 1).fillRoundedRect(-w / 2, -h / 2 + off, w, h, 24);
    g.fillStyle(color, 1).fillRoundedRect(-w / 2, -h / 2 + off, w, h - 10, 24);
    g.fillStyle(0xffffff, 0.35).fillRoundedRect(-w / 2 + 16, -h / 2 + 8 + off, w - 32, 10, 5);
  };
  draw(false);
  const t = scene.add.text(0, -4, label, textStyle(opts.size ?? 34)).setOrigin(0.5);
  const c = scene.add.container(x, y, [g, t]);
  c.setSize(w, h);
  c.setInteractive({ useHandCursor: true });
  c.on('pointerdown', () => {
    draw(true);
    t.y = 0;
    Sound.unlock();
  });
  c.on('pointerout', () => {
    draw(false);
    t.y = -4;
  });
  c.on('pointerup', () => {
    draw(false);
    t.y = -4;
    Sound.click();
    onClick();
  });
  return c;
}

/** Panel z zaokrąglonymi rogami. */
export function makePanel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, fill = 0xfff8ec) {
  const g = scene.add.graphics({ x, y });
  g.fillStyle(0x000000, 0.25).fillRoundedRect(-w / 2, -h / 2 + 10, w, h, 36);
  g.fillStyle(0x3d2414, 1).fillRoundedRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12, 40);
  g.fillStyle(fill, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 34);
  return g;
}

export function toast(scene: Phaser.Scene, text: string, y = 120) {
  const t = scene.add.text(scene.scale.width / 2, y, text, textStyle(34)).setOrigin(0.5).setDepth(1000).setScrollFactor(0).setScale(0.3);
  scene.tweens.add({ targets: t, scale: 1, duration: 250, ease: 'Back.out' });
  scene.tweens.add({ targets: t, alpha: 0, y: y - 30, delay: 1500, duration: 400, onComplete: () => t.destroy() });
}

/** Ikonka głośnika do włączania muzyki/dźwięków. */
export function makeToggle(scene: Phaser.Scene, x: number, y: number, label: string, get: () => boolean, set: (v: boolean) => void) {
  const g = scene.add.graphics();
  const t = scene.add.text(0, -2, '', textStyle(22, '#ffffff', 5)).setOrigin(0.5);
  const draw = () => {
    const on = get();
    g.clear();
    g.fillStyle(0x3d2414, 1).fillRoundedRect(-84, -30, 168, 60, 22);
    g.fillStyle(on ? 0x4cc9f0 : 0x9e9e9e, 1).fillRoundedRect(-80, -26, 160, 52, 19);
    t.setText(`${label}: ${on ? 'TAK' : 'NIE'}`);
  };
  draw();
  const c = scene.add.container(x, y, [g, t]).setSize(168, 60).setInteractive({ useHandCursor: true });
  c.on('pointerup', () => {
    set(!get());
    Sound.click();
    draw();
  });
  return c;
}
