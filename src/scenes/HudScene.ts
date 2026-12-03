import Phaser from 'phaser';
import { textStyle, GAME_H } from '../game/config';
import { Touch } from '../game/controls';
import { Sound } from '../game/audio';
import { Save } from '../game/save';
import { makeButton, makePanel, makeToggle, toast } from '../game/ui';
import { PLAYABLE, LEVEL_NAMES } from '../levels/levels';
import type { GameScene, LevelResult } from './GameScene';

type Role = 'joy' | 'jump' | 'act';

export class HudScene extends Phaser.Scene {
  private gs!: GameScene;
  private heartImgs: Phaser.GameObjects.Image[] = [];
  private boneText!: Phaser.GameObjects.Text;
  private treatImgs: Phaser.GameObjects.Image[] = [];
  private lastHearts = -1;
  private lastBones = -1;
  private lastTreats = '';
  private bossBar?: Phaser.GameObjects.Container;
  private bossPips: Phaser.GameObjects.Image[] = [];
  private overlay?: Phaser.GameObjects.Container;
  private touchUi = false;
  private joyBase!: Phaser.GameObjects.Image;
  private joyKnob!: Phaser.GameObjects.Image;
  private btnJump!: Phaser.GameObjects.Image;
  private btnAct!: Phaser.GameObjects.Image;
  private btnPause!: Phaser.GameObjects.Image;
  private roles = new Map<number, Role>();
  private joyX0 = 0;
  private joyY0 = 0;
  private turboBar!: Phaser.GameObjects.Graphics;

  constructor() {
    super('Hud');
  }

  create() {
    this.gs = this.scene.get('Game') as GameScene;
    this.heartImgs = [];
    this.treatImgs = [];
    this.bossPips = [];
    this.lastHearts = -1;
    this.lastBones = -1;
    this.lastTreats = '';
    this.overlay = undefined;
    this.bossBar = undefined;
    this.roles.clear();
    const W = this.scale.width;
    const H = GAME_H;
    this.input.addPointer(3);

    // --- górny pasek
    for (let i = 0; i < 3; i++) this.heartImgs.push(this.add.image(46 + i * 52, 44, 'heart').setScale(0.82));
    if (this.gs.level.safe) {
      this.add.text(46 + 3 * 52 - 10, 44, 'nauka', textStyle(18, '#ffffff', 5)).setOrigin(0, 0.5).setAlpha(0.9);
    }
    const boneX = this.gs.level.safe ? 290 : 230;
    this.add.image(boneX, 44, 'ui_bone').setScale(0.75).setAngle(-12);
    this.boneText = this.add.text(boneX + 30, 44, '0', textStyle(32)).setOrigin(0, 0.5);
    for (let i = 0; i < 3; i++) this.treatImgs.push(this.add.image(boneX + 180 + i * 50, 44, 'treat').setScale(0.6).setTint(0x333333).setAlpha(0.45));

    this.btnPause = this.add.image(W - 52, 48, 'btn_pause').setScale(0.95).setInteractive({ useHandCursor: true });
    this.btnPause.on('pointerup', () => this.openPause());
    this.turboBar = this.add.graphics();

    // --- nazwa poziomu
    const idx = this.gs.level.index;
    const title = this.add.text(W / 2, H * 0.3, `Świat ${this.gs.level.world + 1}-${(idx % 3) + 1}\n${this.gs.level.name}`, textStyle(48, '#ffffff', 8)).setOrigin(0.5).setScale(0.3).setAlpha(0);
    this.tweens.add({ targets: title, scale: 1, alpha: 1, duration: 400, ease: 'Back.out' });
    this.tweens.add({ targets: title, alpha: 0, y: H * 0.25, delay: 1900, duration: 400, onComplete: () => title.destroy() });

    // --- sterowanie dotykowe
    const url = new URL(window.location.href);
    this.touchUi = this.sys.game.device.input.touch || url.searchParams.has('touch');
    this.joyBase = this.add.image(150, H - 130, 'joy_base').setAlpha(this.touchUi ? 0.4 : 0).setScale(0.8);
    this.joyKnob = this.add.image(150, H - 130, 'joy_knob').setAlpha(this.touchUi ? 0.6 : 0).setScale(0.8);
    this.btnJump = this.add.image(W - 130, H - 140, 'btn_jump').setAlpha(this.touchUi ? 0.85 : 0).setScale(1.05);
    this.btnAct = this.add.image(W - 300, H - 96, 'btn_act').setAlpha(this.touchUi ? 0.85 : 0).setScale(1);
    this.joyX0 = this.joyBase.x;
    this.joyY0 = this.joyBase.y;
    if (!this.touchUi) {
      this.add.text(W / 2, H - 22, '← → bieg   •   SPACJA skok   •   X hau!   •   ESC pauza', textStyle(18, '#ffffff', 4)).setOrigin(0.5).setAlpha(0.8);
    }
    this.input.on('pointerdown', this.onDown, this);
    this.input.on('pointermove', this.onMove, this);
    this.input.on('pointerup', this.onUp, this);
    this.input.on('pointerupoutside', this.onUp, this);

    // --- zdarzenia z gry
    const ev = this.gs.events;
    const handlers: [string, (...a: never[]) => void][] = [
      ['pauseRequest', () => (this.overlay ? this.closeOverlayResume() : this.openPause())],
      ['heartLost', () => this.shakeHearts()],
      ['faint', () => toast(this, 'Mops musi odsapnąć… Próbujemy jeszcze raz!', H * 0.35)],
      ['bossStart', (name: string) => this.showBoss(name)],
      ['bossHit', () => this.updateBossPips()],
      ['bossDefeated', () => this.hideBoss()],
      ['levelComplete', (r: LevelResult) => this.showResults(r)],
    ];
    for (const [k, f] of handlers) ev.on(k, f, this);
    this.events.once('shutdown', () => {
      for (const [k, f] of handlers) ev.off(k, f, this);
      Touch.reset();
    });
    // utrata fokusu = pauza
    this.game.events.on('blur', this.autoPause, this);
    this.events.once('shutdown', () => this.game.events.off('blur', this.autoPause, this));
  }

  private autoPause() {
    if (!this.overlay && !this.gs.complete) this.openPause();
  }

  update() {
    const gs = this.gs;
    if (gs.hearts !== this.lastHearts) {
      this.lastHearts = gs.hearts;
      this.heartImgs.forEach((h, i) => h.setTexture(i < gs.hearts ? 'heart' : 'heart_empty'));
    }
    if (gs.bones !== this.lastBones) {
      this.lastBones = gs.bones;
      this.boneText.setText(`${gs.bones}`);
      this.tweens.add({ targets: this.boneText, scale: { from: 1.3, to: 1 }, duration: 160 });
    }
    const tk = gs.treats.join();
    if (tk !== this.lastTreats) {
      this.lastTreats = tk;
      gs.treats.forEach((got, i) => {
        const img = this.treatImgs[i];
        if (got && img.alpha < 1) {
          img.clearTint().setAlpha(1);
          this.tweens.add({ targets: img, scale: { from: 1.2, to: 0.6 }, duration: 400, ease: 'Back.out' });
        }
      });
    }
    // pasek turbo
    this.turboBar.clear();
    if (gs.turboTime > 0) {
      const w = 260;
      const x = this.scale.width / 2 - w / 2;
      this.turboBar.fillStyle(0x3d2414, 1).fillRoundedRect(x - 4, 86, w + 8, 22, 11);
      this.turboBar.fillStyle(0xff9f1c, 1).fillRoundedRect(x, 90, (w * gs.turboTime) / 8, 14, 7);
    }
  }

  // ---------------- dotyk
  private onDown(p: Phaser.Input.Pointer) {
    Sound.unlock();
    if (this.overlay || !this.touchUi) return;
    const W = this.scale.width;
    if (p.y < 100 && p.x > W - 110) return; // przycisk pauzy
    const dj = Phaser.Math.Distance.Between(p.x, p.y, this.btnJump.x, this.btnJump.y);
    const da = Phaser.Math.Distance.Between(p.x, p.y, this.btnAct.x, this.btnAct.y);
    if (da < 75 && da < dj) {
      this.roles.set(p.id, 'act');
      Touch.actionPressed = true;
      this.press(this.btnAct, true);
    } else if (p.x > W * 0.5) {
      // cała prawa połowa (poza HAU) działa jak skok – łatwiej dla małych rączek
      this.roles.set(p.id, 'jump');
      Touch.jumpPressed = true;
      Touch.jumpHeld = true;
      this.press(this.btnJump, true);
    } else {
      this.roles.set(p.id, 'joy');
      const x = Phaser.Math.Clamp(p.x, 110, W * 0.5 - 60);
      const y = Phaser.Math.Clamp(p.y, 200, GAME_H - 100);
      this.joyBase.setPosition(x, y).setAlpha(0.85);
      this.joyKnob.setPosition(x, y).setAlpha(1);
      this.onMove(p);
    }
  }

  private onMove(p: Phaser.Input.Pointer) {
    if (this.roles.get(p.id) !== 'joy') return;
    const R = 72;
    let dx = p.x - this.joyBase.x;
    let dy = p.y - this.joyBase.y;
    const d = Math.hypot(dx, dy);
    if (d > R * 1.4) {
      // drążek „podąża” za kciukiem
      const k = (d - R * 1.4) / d;
      this.joyBase.x += dx * k;
      this.joyBase.y += dy * k;
      dx = p.x - this.joyBase.x;
      dy = p.y - this.joyBase.y;
    }
    const dd = Math.hypot(dx, dy);
    const s = dd > R ? R / dd : 1;
    this.joyKnob.setPosition(this.joyBase.x + dx * s, this.joyBase.y + dy * s);
    Touch.joyX = Phaser.Math.Clamp(dx / (R * 0.8), -1, 1);
    Touch.joyY = Phaser.Math.Clamp(dy / (R * 0.8), -1, 1);
  }

  private onUp(p: Phaser.Input.Pointer) {
    const role = this.roles.get(p.id);
    this.roles.delete(p.id);
    if (role === 'joy') {
      Touch.joyX = 0;
      Touch.joyY = 0;
      this.joyBase.setPosition(this.joyX0, this.joyY0).setAlpha(this.touchUi ? 0.4 : 0);
      this.joyKnob.setPosition(this.joyX0, this.joyY0).setAlpha(this.touchUi ? 0.6 : 0);
    } else if (role === 'jump') {
      if (![...this.roles.values()].includes('jump')) {
        Touch.jumpHeld = false;
        this.press(this.btnJump, false);
      }
    } else if (role === 'act') this.press(this.btnAct, false);
  }

  private press(img: Phaser.GameObjects.Image, down: boolean) {
    const base = img === this.btnJump ? 1.05 : 1;
    img.setScale(down ? base * 0.9 : base).setAlpha(down ? 1 : 0.85);
  }

  private shakeHearts() {
    const i = Math.max(0, this.gs.hearts);
    const h = this.heartImgs[i];
    if (h) this.tweens.add({ targets: h, scale: { from: 1.3, to: 0.82 }, angle: { from: -20, to: 0 }, duration: 400, ease: 'Back.out' });
  }

  // ---------------- boss
  private showBoss(name: string) {
    const W = this.scale.width;
    const t = this.add.text(0, 0, name, textStyle(28, '#ffd6f5', 6)).setOrigin(0.5);
    this.bossPips = [];
    const items: Phaser.GameObjects.GameObject[] = [t];
    for (let i = 0; i < this.gs.bossMax; i++) {
      const pip = this.add.image((i - (this.gs.bossMax - 1) / 2) * 44, 40, 'heart').setScale(0.6).setTint(0xc77dff);
      this.bossPips.push(pip);
      items.push(pip);
    }
    this.bossBar = this.add.container(W / 2, 40, items).setScale(0);
    this.tweens.add({ targets: this.bossBar, scale: 1, duration: 400, ease: 'Back.out' });
    const big = this.add.text(W / 2, GAME_H * 0.4, `${name}!`, textStyle(64, '#ffd6f5', 10)).setOrigin(0.5).setScale(0.2);
    this.tweens.add({ targets: big, scale: 1, duration: 400, ease: 'Back.out' });
    this.tweens.add({ targets: big, alpha: 0, delay: 1500, duration: 400, onComplete: () => big.destroy() });
  }
  private updateBossPips() {
    this.bossPips.forEach((p, i) => {
      if (i >= this.gs.bossHp && p.alpha === 1) {
        p.setTexture('heart_empty').clearTint();
        this.tweens.add({ targets: p, scale: { from: 1, to: 0.6 }, duration: 300 });
      }
    });
  }
  private hideBoss() {
    if (this.bossBar) this.tweens.add({ targets: this.bossBar, scale: 0, duration: 300, delay: 600 });
  }

  // ---------------- nakładki
  private dim() {
    const r = this.add.rectangle(0, 0, this.scale.width, GAME_H, 0x1b1b3a, 0.55).setOrigin(0).setInteractive();
    return r;
  }

  private openPause() {
    if (this.overlay || this.gs.complete) return;
    this.scene.pause('Game');
    Touch.reset();
    this.roles.clear();
    const W = this.scale.width;
    const cx = W / 2;
    const cy = GAME_H / 2;
    const items: Phaser.GameObjects.GameObject[] = [
      this.dim(),
      makePanel(this, cx, cy, 560, 560),
      this.add.text(cx, cy - 220, 'Pauza', textStyle(56)).setOrigin(0.5),
      makeButton(this, cx, cy - 110, 'Graj dalej ▶', () => this.closeOverlayResume(), { w: 360 }),
      makeButton(this, cx, cy - 5, 'Od nowa ↺', () => this.restart(), { w: 360, color: 0xffc46b, dark: 0xf3722c }),
      makeButton(this, cx, cy + 100, 'Mapa świata', () => this.toMap(), { w: 360, color: 0x9be7ff, dark: 0x4ea8de }),
      makeToggle(this, cx - 95, cy + 210, 'Muzyka', () => Save.data.music, (v) => Sound.setMusic(v)),
      makeToggle(this, cx + 95, cy + 210, 'Dźwięki', () => Save.data.sfx, (v) => Sound.setSfx(v)),
    ];
    this.overlay = this.add.container(0, 0, items).setDepth(100);
    this.overlay.setAlpha(0);
    this.tweens.add({ targets: this.overlay, alpha: 1, duration: 150 });
  }

  private closeOverlayResume() {
    this.overlay?.destroy();
    this.overlay = undefined;
    this.scene.resume('Game');
  }

  private restart() {
    const idx = this.gs.level.index;
    this.exitGame('Game', { level: idx });
  }

  private toMap() {
    this.exitGame('Map');
  }

  private exitGame(next: string, data?: { level: number }) {
    this.scene.stop('Game');
    this.scene.stop('Hud');
    this.scene.start(next, data);
  }

  private showResults(r: LevelResult) {
    if (this.overlay) return;
    const W = this.scale.width;
    const cx = W / 2;
    const cy = GAME_H / 2;
    const need = Math.ceil(this.gs.bonesTotal * 0.7);
    const panelItems: Phaser.GameObjects.GameObject[] = [
      this.dim(),
      makePanel(this, cx, cy + 10, 720, 600),
      this.add.text(cx, cy - 245, 'Hurra! Poziom ukończony!', textStyle(44)).setOrigin(0.5),
    ];
    const stars: Phaser.GameObjects.Image[] = [];
    for (let i = 0; i < 3; i++) {
      const sx = cx + (i - 1) * 130;
      const sy = cy - 140 + (i === 1 ? -14 : 0);
      panelItems.push(this.add.image(sx, sy, 'ui_star_empty').setScale(1.5));
      const st = this.add.image(sx, sy, 'ui_star').setScale(0);
      stars.push(st);
      panelItems.push(st);
    }
    const lines = [
      `✔ Mops dotarł do budy`,
      `${r.bones >= need ? '✔' : '✖'} Kości: ${r.bones} / ${r.bonesTotal}  (potrzeba ${need})`,
      `${r.treats === 3 ? '✔' : '✖'} Smakołyki: ${r.treats} / 3`,
    ];
    lines.forEach((l, i) => {
      panelItems.push(this.add.text(cx - 280, cy - 40 + i * 46, l, textStyle(28, i === 0 || (i === 1 && r.bones >= need) || (i === 2 && r.treats === 3) ? '#3fae2a' : '#c98a4b', 0)).setOrigin(0, 0.5).setShadow(0, 0, 'transparent'));
    });
    const hasNext = r.index + 1 < PLAYABLE;
    panelItems.push(
      makeButton(this, cx - 220, cy + 200, 'Mapa', () => this.toMap(), { w: 190, color: 0x9be7ff, dark: 0x4ea8de, size: 30 }),
      makeButton(this, cx, cy + 200, 'Jeszcze raz', () => this.restart(), { w: 220, color: 0xffc46b, dark: 0xf3722c, size: 30 }),
      makeButton(
        this,
        cx + 225,
        cy + 200,
        'Dalej ➜',
        () => {
          if (hasNext) {
            this.exitGame('Game', { level: r.index + 1 });
          } else {
            this.toMap();
          }
        },
        { w: 200, size: 30 },
      ),
    );
    if (!hasNext && r.index + 1 < LEVEL_NAMES.length) {
      panelItems.push(this.add.text(cx, cy + 268, 'Następny świat już wkrótce! 🐾', textStyle(22, '#7b2cbf', 0)).setOrigin(0.5).setShadow(0, 0, 'transparent'));
    }
    this.overlay = this.add.container(0, 0, panelItems).setDepth(100).setAlpha(0);
    this.tweens.add({ targets: this.overlay, alpha: 1, duration: 250 });
    for (let i = 0; i < r.stars; i++) {
      this.time.delayedCall(500 + i * 450, () => {
        Sound.star(i);
        this.tweens.add({ targets: stars[i], scale: 1.5, angle: { from: -180, to: 0 }, duration: 450, ease: 'Back.out' });
      });
    }
    // przyciski HUD-u chowamy
    [this.btnJump, this.btnAct, this.joyBase, this.joyKnob].forEach((o) => o.setAlpha(0));
    Touch.reset();
  }
}
