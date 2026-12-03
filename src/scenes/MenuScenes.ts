import Phaser from 'phaser';
import { GAME_H, textStyle } from '../game/config';
import { Sound } from '../game/audio';
import { Save } from '../game/save';
import { makeTextures, PUG_FOOT_Y, PUG_H, SKINS } from '../game/textures';
import { makeExtraTextures } from '../game/art';
import { makeButton, makePanel, makeToggle, toast } from '../game/ui';
import { LEVEL_NAMES, PLAYABLE, WORLDS } from '../levels/levels';

// ============================================================ BOOT
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }
  create() {
    makeTextures(this);
    makeExtraTextures(this);
    this.scene.start('Title');
  }
}

function pugWithSkin(scene: Phaser.Scene, x: number, y: number, scale: number, skinId: string) {
  const skin = SKINS.find((s) => s.id === skinId && s.id !== 'none');
  const parts: Phaser.GameObjects.Sprite[] = [];
  const mk = (key: string) => scene.add.sprite(0, 0, key, 0).setOrigin(0.5, PUG_FOOT_Y / PUG_H).setScale(scale);
  if (skin?.behind) parts.push(mk(`skin_${skin.id}`));
  const pug = mk('pug');
  parts.push(pug);
  if (skin && !skin.behind) parts.push(mk(`skin_${skin.id}`));
  const c = scene.add.container(x, y, parts);
  return { container: c, parts, setFrame: (f: number) => parts.forEach((p) => p.setFrame(f)) };
}

function skyAndHills(scene: Phaser.Scene) {
  const W = scene.scale.width;
  scene.add.image(0, 0, 'sky_meadow').setOrigin(0).setDisplaySize(W, GAME_H).setScrollFactor(0);
  const clouds = [0, 1, 2, 3].map((i) => scene.add.image(i * 400 + 100, 80 + (i % 2) * 70, 'cloud').setScale(0.7 + (i % 3) * 0.2).setScrollFactor(0));
  const far = scene.add.tileSprite(0, GAME_H - 140, W, 360, 'far_meadow').setOrigin(0, 1).setScrollFactor(0);
  const mid = scene.add.tileSprite(0, GAME_H - 60, W, 360, 'mid_meadow').setOrigin(0, 1).setScrollFactor(0);
  const near = scene.add.tileSprite(0, GAME_H + 20, W, 240, 'near_meadow').setOrigin(0, 1).setScrollFactor(0);
  return { clouds, far, mid, near };
}

// ============================================================ TITLE
export class TitleScene extends Phaser.Scene {
  private bg!: ReturnType<typeof skyAndHills>;
  private pug!: ReturnType<typeof pugWithSkin>;
  private t = 0;
  constructor() {
    super('Title');
  }
  create() {
    const W = this.scale.width;
    const H = GAME_H;
    this.bg = skyAndHills(this);
    const g = this.add.graphics();
    g.fillStyle(0x4caf3a, 1).fillRect(0, H - 110, W, 110);
    g.fillStyle(0x7ed957, 1).fillRect(0, H - 110, W, 26);
    g.fillStyle(0x3d2414, 1).fillRect(0, H - 113, W, 5);

    // tytuł z podskakującymi literami
    const word = 'MOPS PRZYGODA';
    const size = Math.min(92, (W * 0.8) / word.length / 0.62);
    const letters: Phaser.GameObjects.Text[] = [];
    let x = W / 2 - (word.length * size * 0.62) / 2;
    const colors = ['#ffd23f', '#ff8fab', '#7ed957', '#4cc9f0', '#ff9f1c', '#b388ff'];
    [...word].forEach((ch, i) => {
      const t = this.add.text(x + size * 0.31, 150, ch, textStyle(size, colors[i % colors.length], 12)).setOrigin(0.5);
      letters.push(t);
      x += size * 0.62;
      this.tweens.add({ targets: t, y: 130, yoyo: true, repeat: -1, duration: 600, delay: i * 70, ease: 'Sine.inOut' });
    });

    this.pug = pugWithSkin(this, W / 2, H - 104, 1.1, Save.data.skin);

    makeButton(this, W / 2, H * 0.5, 'GRAJ ▶', () => this.go('Map'), { w: 320, h: 96, size: 44 });
    makeButton(this, W / 2 - 190, H * 0.5 + 120, 'Szafa 🎩', () => this.go('Wardrobe'), { w: 230, h: 72, size: 28, color: 0xff8fab, dark: 0xd14d8b });
    makeToggle(this, W / 2 + 70, H * 0.5 + 120, 'Muzyka', () => Save.data.music, (v) => Sound.setMusic(v));
    makeToggle(this, W / 2 + 250, H * 0.5 + 120, 'Dźwięki', () => Save.data.sfx, (v) => Sound.setSfx(v));
    this.add.text(W - 16, H - 16, 'Bez reklam • Bez zakupów • Działa offline', textStyle(16, '#ffffff', 4)).setOrigin(1, 1).setAlpha(0.85);

    this.input.on('pointerdown', () => {
      Sound.unlock();
      Sound.playMusic('map');
    });
    Sound.playMusic('map');
    this.input.keyboard?.once('keydown-ENTER', () => this.go('Map'));
    this.input.keyboard?.once('keydown-SPACE', () => this.go('Map'));
  }
  private go(key: string) {
    Sound.unlock();
    this.cameras.main.fadeOut(200, 255, 255, 255);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key));
  }
  update(_t: number, dt: number) {
    this.t += dt / 1000;
    const s = this.t * 120;
    this.bg.far.tilePositionX = s * 0.15;
    this.bg.mid.tilePositionX = s * 0.4;
    this.bg.near.tilePositionX = s * 0.8;
    this.bg.clouds.forEach((c, i) => {
      c.x -= (dt / 1000) * (10 + i * 4);
      if (c.x < -150) c.x = this.scale.width + 150;
    });
    const f = 2 + (Math.floor(this.t * 9) % 4);
    this.pug.setFrame(f);
    this.pug.container.angle = Math.sin(this.t * 9 * 1.57) * 4;
  }
}

// ============================================================ MAPA
export class MapScene extends Phaser.Scene {
  private dragX = 0;
  private dragging = false;
  private startScroll = 0;
  private moved = 0;
  constructor() {
    super('Map');
  }
  nodePos(i: number) {
    return { x: 240 + i * 270, y: GAME_H * 0.55 + Math.sin(i * 1.1) * 120 };
  }
  create() {
    const W = this.scale.width;
    const H = GAME_H;
    const total = LEVEL_NAMES.length;
    const worldW = 3 * 270;
    const mapW = 240 + (total - 1) * 270 + 240;
    this.add.image(0, 0, 'sky_meadow').setOrigin(0).setDisplaySize(W, H).setScrollFactor(0);
    this.add.tileSprite(0, H + 40, W, 360, 'far_meadow').setOrigin(0, 1).setScrollFactor(0).setAlpha(0.6);

    // wyspy światów
    WORLDS.forEach((w, wi) => {
      const x0 = 240 - 135 + wi * worldW;
      const g = this.add.graphics();
      g.fillStyle(0x3d2414, 1).fillRoundedRect(x0 + 6, 130, worldW - 12, H - 170, 60);
      g.fillStyle(w.dark, 1).fillRoundedRect(x0 + 12, 136, worldW - 24, H - 182, 54);
      g.fillStyle(w.color, 1).fillRoundedRect(x0 + 12, 136, worldW - 24, H - 200, 54);
      g.fillStyle(0xffffff, 0.2).fillRoundedRect(x0 + 40, 150, worldW - 80, 18, 9);
      this.decorWorld(wi, x0 + 12, 136, worldW - 24, H - 200);
      this.add.text(x0 + worldW / 2, 106, `Świat ${wi + 1}: ${w.name}`, textStyle(30)).setOrigin(0.5);
    });

    // ścieżka
    const path = this.add.graphics();
    for (let i = 0; i < total - 1; i++) {
      const a = this.nodePos(i);
      const b = this.nodePos(i + 1);
      for (let s = 0; s < 1; s += 0.08) {
        const x = Phaser.Math.Linear(a.x, b.x, s);
        const y = Phaser.Math.Linear(a.y, b.y, s);
        const done = i < Save.data.unlocked;
        path.fillStyle(0x3d2414, 1).fillCircle(x, y, 9);
        path.fillStyle(done ? 0xfff3a0 : 0xffffff, done ? 1 : 0.7).fillCircle(x, y, 6);
      }
    }

    // węzły
    const cur = Math.min(Save.data.unlocked, PLAYABLE - 1);
    for (let i = 0; i < total; i++) {
      const { x, y } = this.nodePos(i);
      const unlocked = i <= Save.data.unlocked;
      const playable = i < PLAYABLE;
      const boss = i % 3 === 2;
      const r = boss ? 52 : 44;
      const w = WORLDS[Math.floor(i / 3)];
      const g = this.add.graphics({ x, y });
      g.fillStyle(0x000000, 0.25).fillCircle(0, 8, r);
      g.fillStyle(0x3d2414, 1).fillCircle(0, 0, r + 5);
      g.fillStyle(unlocked && playable ? 0xffd166 : 0xcfd8dc, 1).fillCircle(0, 0, r);
      g.fillStyle(0xffffff, 0.45).fillEllipse(-r * 0.3, -r * 0.45, r * 0.8, r * 0.35);
      const label = this.add.text(x, y - 2, boss ? '👑' : `${(i % 3) + 1}`, textStyle(boss ? 40 : 38, '#ffffff', 7)).setOrigin(0.5);
      if (!unlocked || !playable) {
        this.add.image(x + r * 0.6, y - r * 0.6, 'ui_lock').setScale(0.6);
        label.setAlpha(0.6);
      }
      void w;
      for (let s = 0; s < 3; s++) {
        this.add.image(x + (s - 1) * 30, y + r + 22, s < Save.data.stars[i] ? 'ui_star' : 'ui_star_empty').setScale(0.42);
      }
      const hit = this.add.circle(x, y, r + 14, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
      hit.on('pointerup', () => {
        if (this.moved > 14) return;
        Sound.unlock();
        if (!unlocked) {
          Sound.denied();
          this.tweens.add({ targets: [g, label], x: '+=8', yoyo: true, repeat: 2, duration: 50 });
          toast(this, 'Najpierw ukończ poprzedni poziom!');
        } else if (!playable) {
          Sound.denied();
          toast(this, `„${LEVEL_NAMES[i]}” – już wkrótce! 🐾`);
        } else {
          Sound.click();
          this.startLevel(i);
        }
      });
    }

    // mops na mapie
    const p = this.nodePos(cur);
    const pug = pugWithSkin(this, p.x, p.y - 44, 0.6, Save.data.skin);
    pug.container.setName('pug');
    this.tweens.add({ targets: pug.container, y: p.y - 56, yoyo: true, repeat: -1, duration: 500, ease: 'Sine.inOut' });

    // kamera i przewijanie palcem
    const cam = this.cameras.main;
    cam.setBounds(0, 0, Math.max(mapW, W), H);
    cam.scrollX = Phaser.Math.Clamp(p.x - W / 2, 0, Math.max(0, mapW - W));
    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      Sound.unlock();
      this.dragging = true;
      this.dragX = ptr.x;
      this.startScroll = cam.scrollX;
      this.moved = 0;
    });
    this.input.on('pointermove', (ptr: Phaser.Input.Pointer) => {
      if (!this.dragging || !ptr.isDown) return;
      const dx = ptr.x - this.dragX;
      this.moved = Math.max(this.moved, Math.abs(dx));
      cam.scrollX = this.startScroll - dx;
    });
    this.input.on('pointerup', () => (this.dragging = false));
    this.input.on('wheel', (_p: unknown, _o: unknown, dx: number, dy: number) => (cam.scrollX += dx + dy));

    // górny pasek (nie przewija się)
    const back = makeButton(this, 70, 50, '◀', () => this.scene.start('Title'), { w: 90, h: 70, size: 34, color: 0x9be7ff, dark: 0x4ea8de });
    back.setScrollFactor(0);
    makePanel(this, W / 2, 46, 230, 64).setScrollFactor(0);
    this.add.image(W / 2 - 70, 46, 'ui_star').setScale(0.6).setScrollFactor(0);
    this.add.text(W / 2 - 30, 46, `${Save.totalStars()} / 45`, textStyle(32, '#ffb703', 6)).setOrigin(0, 0.5).setScrollFactor(0);
    const wardrobe = makeButton(this, W - 110, 50, 'Szafa 🎩', () => this.scene.start('Wardrobe'), { w: 190, h: 70, size: 26, color: 0xff8fab, dark: 0xd14d8b });
    wardrobe.setScrollFactor(0);
    Sound.playMusic('map');
    cam.fadeIn(250, 255, 255, 255);
  }

  private decorWorld(wi: number, x: number, y: number, w: number, h: number) {
    const g = this.add.graphics();
    const rnd = new Phaser.Math.RandomDataGenerator([`w${wi}`]);
    for (let i = 0; i < 14; i++) {
      const px = x + 30 + rnd.frac() * (w - 60);
      const py = y + 60 + rnd.frac() * (h - 90);
      switch (wi) {
        case 0:
          g.fillStyle([0xff8fab, 0xffffff, 0xffd23f][i % 3], 1).fillCircle(px, py, 6);
          break;
        case 1:
          g.fillStyle(0x1e6b3d, 1).fillTriangle(px - 18, py + 20, px + 18, py + 20, px, py - 26);
          break;
        case 2:
          g.fillStyle(0x5e4f87, 1).fillCircle(px, py, 12);
          g.fillStyle(0xd0b3ff, 1).fillTriangle(px - 5, py, px + 5, py, px, py - 18);
          break;
        case 3:
          g.fillStyle(0xffffff, 0.9).fillTriangle(px - 16, py + 14, px + 16, py + 14, px, py - 18);
          break;
        case 4:
          g.fillStyle(0x7b2cbf, 1).fillRect(px - 10, py - 24, 20, 40);
          g.fillStyle(0xff4d6d, 1).fillTriangle(px - 13, py - 24, px + 13, py - 24, px, py - 42);
          break;
      }
    }
  }

  private startLevel(i: number) {
    const pug = this.children.getByName('pug') as Phaser.GameObjects.Container;
    const p = this.nodePos(i);
    this.input.enabled = false;
    this.tweens.killTweensOf(pug);
    this.tweens.add({
      targets: pug,
      x: p.x,
      y: p.y - 44,
      duration: 350,
      ease: 'Quad.inOut',
      onComplete: () => {
        Sound.jump();
        this.tweens.add({ targets: pug, y: p.y - 110, yoyo: true, duration: 220 });
        this.cameras.main.fadeOut(400, 255, 255, 255);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.input.enabled = true;
          this.scene.start('Game', { level: i });
        });
      },
    });
  }
}

// ============================================================ SZAFA (skórki)
export class WardrobeScene extends Phaser.Scene {
  constructor() {
    super('Wardrobe');
  }
  create() {
    const W = this.scale.width;
    const H = GAME_H;
    skyAndHills(this);
    this.add.text(W / 2, 64, 'Szafa mopsa', textStyle(56)).setOrigin(0.5);
    this.add.text(W / 2, 118, `Zbieraj gwiazdki, żeby odblokować przebrania!  ★ ${Save.totalStars()}`, textStyle(24, '#ffffff', 5)).setOrigin(0.5);
    const n = SKINS.length;
    const cw = Math.min(230, (W - 80) / n - 16);
    SKINS.forEach((s, i) => {
      const x = W / 2 + (i - (n - 1) / 2) * (cw + 16);
      const y = H * 0.55;
      const unlocked = Save.totalStars() >= s.need;
      const selected = Save.data.skin === s.id;
      const panel = makePanel(this, x, y, cw, 330, selected ? 0xfff3a0 : 0xfff8ec);
      const pug = pugWithSkin(this, x, y + 40, 0.95 * (cw / 230), s.id);
      if (!unlocked) pug.parts.forEach((p) => p.setTint(0x222222).setAlpha(0.5));
      this.add.text(x, y + 90, s.name, { ...textStyle(22, '#3d2414', 0), wordWrap: { width: cw - 20 } }).setOrigin(0.5, 0).setShadow(0, 0, 'transparent');
      if (!unlocked) {
        this.add.image(x, y - 40, 'ui_lock').setScale(1.1);
        this.add.text(x, y - 110, `★ ${s.need}`, textStyle(30, '#ffd23f', 6)).setOrigin(0.5);
      } else if (selected) {
        this.add.text(x, y - 125, '✔ Noszę!', textStyle(26, '#7ed957', 6)).setOrigin(0.5);
      }
      const hit = this.add.rectangle(x, y, cw, 330, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
      hit.on('pointerup', () => {
        Sound.unlock();
        if (!unlocked) {
          Sound.denied();
          toast(this, `Potrzebujesz ${s.need} gwiazdek!`);
          return;
        }
        Sound.bark();
        Save.setSkin(s.id);
        this.scene.restart();
      });
      void panel;
      // radosny podskok w podglądzie
      this.tweens.add({ targets: pug.container, y: y + 30, yoyo: true, repeat: -1, duration: 450 + i * 40, ease: 'Sine.inOut' });
      if (unlocked) pug.setFrame(selected ? 9 : 0);
    });
    makeButton(this, 90, H - 60, '◀ Wróć', () => this.scene.start('Map'), { w: 170, h: 74, size: 28, color: 0x9be7ff, dark: 0x4ea8de });
    Sound.playMusic('map');
  }
}
