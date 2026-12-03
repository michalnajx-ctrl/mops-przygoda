// Bossowie z prostymi, czytelnymi wzorami ruchu. Każdy ma fazę „oszołomienia”, w której
// można skoczyć mu na głowę. Ostrzeżenie „!” zawsze poprzedza atak.
import Phaser from 'phaser';
import { TILE, textStyle } from './config';
import { Sound } from './audio';
import type { BossKind } from '../levels/builder';

type Body = Phaser.Physics.Arcade.Body;

export interface BossHost {
  scene: Phaser.Scene;
  px(): number;
  py(): number;
  arenaX0: number;
  arenaX1: number;
  groundY: number; // y wierzchu ziemi w arenie
  dust(x: number, y: number, n: number): void;
  poof(x: number, y: number, s: number): void;
  shoot(kind: 'snowball' | 'bubble' | 'wave', x: number, y: number, vx: number, vy: number): void;
  defeated(): void;
}

export const BOSS_INFO: Record<BossKind, { name: string; hp: number; tex: string; fly: boolean; w: number; h: number; scale: number; music: string }> = {
  snail: { name: 'Król Ślimaków', hp: 3, tex: 'boss', fly: false, w: 150, h: 120, scale: 0.85, music: 'boss' },
  owl: { name: 'Sowa Bubu', hp: 3, tex: 'boss_owl', fly: true, w: 120, h: 110, scale: 0.75, music: 'boss' },
  mole: { name: 'Kret Wielkopazur', hp: 3, tex: 'boss_mole', fly: false, w: 140, h: 110, scale: 0.8, music: 'boss' },
  penguin: { name: 'Pingwin Szef', hp: 3, tex: 'boss_penguin', fly: false, w: 120, h: 130, scale: 0.8, music: 'boss' },
  dragon: { name: 'Smok Kluseczek', hp: 4, tex: 'boss_dragon', fly: true, w: 140, h: 120, scale: 0.9, music: 'finalboss' },
};

export class Boss {
  body: Phaser.Physics.Arcade.Sprite;
  vis: Phaser.GameObjects.Sprite;
  hp: number;
  max: number;
  state = 'wait';
  t = 0;
  dir = -1;
  name: string;
  private next = 'crawl';
  private stars?: Phaser.GameObjects.Text;
  private warnTxt?: Phaser.GameObjects.Text;
  private target = { x: 0, y: 0 };
  private shotT = 0;
  private shots = 0;
  private hoverY = 0;

  constructor(private host: BossHost, public kind: BossKind, x: number, bottom: number) {
    const info = BOSS_INFO[kind];
    const sc = host.scene;
    this.hp = this.max = info.hp;
    this.name = info.name;
    this.body = sc.physics.add.sprite(x, bottom - info.h / 2 - 2, 'white').setVisible(false);
    const b = this.b;
    b.setSize(info.w, info.h, true);
    if (info.fly) b.setAllowGravity(false);
    this.vis = sc.add.sprite(x, bottom, info.tex, 0).setScale(info.scale).setOrigin(0.5, 0.95).setDepth(8);
    this.vis.setFlipX(kind === 'snail');
    this.hoverY = host.groundY - 300;
  }

  get b(): Body {
    return this.body.body as Body;
  }

  // ---------------- interfejs dla sceny ----------------
  start() {
    const first: Record<BossKind, string> = { snail: 'crawl', owl: 'rise', mole: 'dig', penguin: 'throw', dragon: 'rise' };
    this.go(first[this.kind], this.kind === 'snail' ? 2.5 : 1);
  }

  stompable(): boolean {
    if (this.state === 'dizzy') return true;
    if (this.kind === 'snail') return this.state === 'crawl';
    if (this.kind === 'penguin') return this.state === 'throw';
    return false;
  }

  harmful(): boolean {
    switch (this.kind) {
      case 'snail':
        return this.state === 'crawl' || this.state === 'slide';
      case 'owl':
        return this.state === 'swoop';
      case 'mole':
        return this.state === 'pop';
      case 'penguin':
        return this.state === 'slide';
      case 'dragon':
        return this.state === 'dive' || this.state === 'fly';
    }
  }

  /** czy boss bierze udział w kolizjach z graczem */
  touchable(): boolean {
    if (this.kind === 'mole' && this.state === 'warn') return false;
    return !['wait', 'gone', 'hurt', 'under'].includes(this.state);
  }

  hit() {
    this.hp--;
    this.clearFx();
    this.go('hurt', 0.9);
    Sound.bossHit();
  }

  /** szczeknięcie: ślimak na moment się dziwi */
  barked() {
    if (this.kind === 'snail' && this.state === 'crawl') this.t = Math.min(this.t, 0.3);
  }

  destroyFx() {
    this.clearFx();
  }

  // ---------------- logika ----------------
  private go(state: string, t: number) {
    this.state = state;
    this.t = t;
  }

  private clearFx() {
    this.stars?.destroy();
    this.stars = undefined;
    this.warnTxt?.destroy();
    this.warnTxt = undefined;
  }

  private warn(next: string, t = 0.9) {
    this.next = next;
    this.go('warn', t);
    Sound.bossWarn();
    this.warnTxt = this.host.scene.add.text(this.body.x, this.b.top - 40, '!', textStyle(60, '#ff4d6d', 8)).setOrigin(0.5).setDepth(30);
    this.host.scene.tweens.add({ targets: this.warnTxt, scale: { from: 0.5, to: 1.2 }, yoyo: true, repeat: 2, duration: 150 });
  }

  private dizzy(t: number) {
    this.clearFx();
    this.go('dizzy', t);
    this.stars = this.host.scene.add.text(this.body.x, this.b.top - 30, '★ ★ ★', textStyle(30, '#ffd23f', 5)).setOrigin(0.5).setDepth(30);
  }

  private get lost() {
    return this.max - this.hp;
  }

  private towardPlayer() {
    return this.host.px() < this.body.x ? -1 : 1;
  }

  update(dt: number) {
    if (this.state === 'wait' || this.state === 'gone') {
      if (this.state === 'wait') this.syncVis();
      return;
    }
    this.t -= dt;
    const b = this.b;
    const time = this.host.scene.time.now;

    if (this.state === 'warn') {
      b.setVelocity(0, BOSS_INFO[this.kind].fly ? 0 : b.velocity.y);
      this.vis.setFrame(this.kind === 'snail' || this.kind === 'penguin' ? 1 : 0);
      this.warnTxt?.setPosition(this.body.x, b.top - 40);
      if (this.t <= 0) {
        this.clearFx();
        this.beginAttack();
      }
    } else if (this.state === 'dizzy') {
      b.setVelocityX(0);
      if (BOSS_INFO[this.kind].fly) b.setVelocityY(0);
      this.vis.setFrame(2);
      this.stars?.setPosition(this.body.x + Math.sin(time / 120) * 14, b.top - 30);
      if (this.t <= 0) {
        this.clearFx();
        this.afterDizzy();
      }
    } else if (this.state === 'hurt') {
      b.setVelocityX(0);
      if (BOSS_INFO[this.kind].fly) b.setVelocityY(0);
      this.vis.setFrame(2);
      this.vis.setAlpha(Math.floor(this.t * 14) % 2 ? 0.4 : 1);
      if (this.t <= 0) {
        this.vis.setAlpha(1);
        if (this.hp <= 0) {
          this.state = 'gone';
          b.enable = false;
          this.host.defeated();
          return;
        }
        this.afterHurt();
      }
    } else {
      switch (this.kind) {
        case 'snail':
          this.updateSnail();
          break;
        case 'owl':
          this.updateOwl(dt);
          break;
        case 'mole':
          this.updateMole();
          break;
        case 'penguin':
          this.updatePenguin(dt);
          break;
        case 'dragon':
          this.updateDragon(dt);
          break;
      }
    }
    this.syncVis();
  }

  private syncVis() {
    const b = this.b;
    const shake = this.state === 'warn' ? Math.sin(this.host.scene.time.now / 25) * 4 : 0;
    this.vis.x = this.body.x + shake;
    this.vis.y = b.bottom + 2;
    if (this.kind === 'snail') this.vis.setFlipX(this.dir < 0);
    else if (this.kind !== 'mole') this.vis.setFlipX(this.dir < 0);
  }

  private hitWall(): boolean {
    const b = this.b;
    return (this.dir < 0 && (b.blocked.left || b.touching.left)) || (this.dir > 0 && (b.blocked.right || b.touching.right));
  }

  private bonk() {
    this.host.scene.cameras.main.shake(160, 0.008);
    Sound.crate();
    this.host.dust(this.body.x + this.dir * 60, this.b.bottom, 14);
  }

  private beginAttack() {
    const b = this.b;
    const toward = this.towardPlayer();
    switch (this.next) {
      case 'slide':
        this.dir = toward;
        this.go('slide', 4);
        break;
      case 'swoop': {
        const dx = this.target.x - this.body.x;
        const dy = this.target.y - this.body.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        const v = 480 + this.lost * 60;
        b.setVelocity((dx / d) * v, (dy / d) * v);
        this.dir = dx < 0 ? -1 : 1;
        this.go('swoop', 3);
        break;
      }
      case 'pop':
        this.vis.setAlpha(1);
        b.setVelocityY(-760);
        Sound.boing();
        this.host.dust(this.body.x, b.bottom, 18);
        this.go('pop', 3);
        break;
      case 'dive':
        b.setVelocity(0, 720 + this.lost * 60);
        this.go('dive', 3);
        break;
    }
  }

  private afterDizzy() {
    switch (this.kind) {
      case 'snail':
        this.go('crawl', 2.2);
        break;
      case 'owl':
      case 'dragon':
        this.go('rise', 3);
        break;
      case 'mole':
        this.go('dig', 0.6);
        break;
      case 'penguin':
        this.shots = 0;
        this.shotT = 0.4;
        this.go('throw', 2.2);
        break;
    }
  }

  private afterHurt() {
    switch (this.kind) {
      case 'snail':
        this.go('crawl', 1.6);
        break;
      case 'owl':
      case 'dragon':
        this.go('rise', 3);
        break;
      case 'mole':
        this.go('dig', 0.6);
        break;
      case 'penguin':
        this.warn('slide', 0.8);
        break;
    }
  }

  // ---- Król Ślimaków: pełznie → „!” → sunie w muszli do ściany → oszołomiony
  private updateSnail() {
    const b = this.b;
    if (this.state === 'crawl') {
      this.dir = this.towardPlayer();
      b.setVelocityX(this.dir * (55 + this.lost * 30));
      this.vis.setFrame(0);
      if (this.t <= 0) {
        b.setVelocityX(0);
        this.warn('slide', 1);
      }
    } else if (this.state === 'slide') {
      this.vis.setFrame(1);
      b.setVelocityX(this.dir * (360 + this.lost * 50));
      this.host.dust(this.body.x - this.dir * 70, b.bottom, 1);
      if (this.hitWall() || this.t <= 0) {
        b.setVelocityX(0);
        this.bonk();
        this.dizzy(2.6 - this.lost * 0.3);
      }
    }
  }

  // ---- Sowa Bubu: krąży wysoko → „!” → nurkuje w miejsce mopsa → oszołomiona na ziemi
  private updateOwl(dt: number) {
    const b = this.b;
    const t = this.host.scene.time.now / 1000;
    if (this.state === 'rise') {
      this.vis.setFrame(1);
      b.setVelocity(0, -240);
      if (this.body.y <= this.hoverY) {
        b.setVelocity(0, 0);
        this.go('hover', 2.6 - this.lost * 0.3);
      }
    } else if (this.state === 'hover') {
      this.vis.setFrame(Math.floor(t * 6) % 2 ? 1 : 0);
      const want = Phaser.Math.Clamp(this.host.px(), this.host.arenaX0 + 3 * TILE, this.host.arenaX1 - 3 * TILE);
      const vx = Phaser.Math.Clamp((want - this.body.x) * 1.6, -220 - this.lost * 40, 220 + this.lost * 40);
      b.setVelocity(vx, (this.hoverY + Math.sin(t * 3) * 24 - this.body.y) * 3);
      this.dir = vx < 0 ? -1 : 1;
      if (this.t <= 0) {
        this.target = { x: this.host.px(), y: this.host.groundY - 60 };
        b.setVelocity(0, 0);
        this.warn('swoop', 0.8);
      }
    } else if (this.state === 'swoop') {
      this.vis.setFrame(0);
      if (b.blocked.down || this.body.y >= this.host.groundY - BOSS_INFO.owl.h / 2 - 4 || this.t <= 0) {
        b.setVelocity(0, 0);
        this.bonk();
        this.dizzy(2.4 - this.lost * 0.3);
      }
    }
    void dt;
  }

  // ---- Kret: kopie pod ziemią (widać kopczyk) → „!” → wyskakuje → oszołomiony
  private updateMole() {
    const b = this.b;
    if (this.state === 'dig') {
      this.vis.setFrame(0);
      this.vis.setAlpha(Math.max(0, this.t / 0.6));
      b.setVelocityX(0);
      if (this.t <= 0) {
        this.vis.setAlpha(0);
        this.go('under', 2.4 - this.lost * 0.3);
      }
    } else if (this.state === 'under') {
      this.dir = this.towardPlayer();
      b.setVelocityX(this.dir * (150 + this.lost * 40));
      if (Math.floor(this.t * 20) % 2 === 0) this.host.dust(this.body.x, b.bottom, 2);
      if (this.t <= 0 || Math.abs(this.host.px() - this.body.x) < 10) {
        b.setVelocityX(0);
        Sound.rumble();
        this.host.scene.cameras.main.shake(700, 0.004);
        this.warn('pop', 0.9);
        this.vis.setAlpha(0);
      }
    } else if (this.state === 'pop') {
      this.vis.setFrame(1);
      if (b.velocity.y >= 0 && b.blocked.down) {
        this.bonk();
        this.dizzy(2.4 - this.lost * 0.3);
      }
    }
    if (this.state === 'warn') {
      this.host.dust(this.body.x + Phaser.Math.Between(-30, 30), b.bottom, 1);
    }
  }

  // ---- Pingwin Szef: rzuca 3 śnieżki → „!” → ślizga się na brzuchu do ściany → oszołomiony
  private updatePenguin(dt: number) {
    const b = this.b;
    if (this.state === 'throw') {
      this.dir = this.towardPlayer();
      b.setVelocityX(0);
      this.vis.setFrame(0);
      this.shotT -= dt;
      if (this.shotT <= 0 && this.shots < 3) {
        this.shots++;
        this.shotT = 0.6 - this.lost * 0.08;
        const dx = this.host.px() - this.body.x;
        Sound.throwSfx();
        this.host.shoot('snowball', this.body.x + this.dir * 40, b.top + 20, Phaser.Math.Clamp(dx / 1.1, -420, 420), -560);
      }
      if (this.t <= 0) this.warn('slide', 0.8);
    } else if (this.state === 'slide') {
      this.vis.setFrame(1);
      b.setVelocityX(this.dir * (380 + this.lost * 50));
      this.host.dust(this.body.x - this.dir * 60, b.bottom, 1);
      if (this.hitWall() || this.t <= 0) {
        b.setVelocityX(0);
        this.bonk();
        this.dizzy(2.2 - this.lost * 0.25);
      }
    }
  }

  // ---- Smok Kluseczek: lata i puszcza bańki → „!” nad mopsem → spada → fala → oszołomiony
  private updateDragon(dt: number) {
    const b = this.b;
    const t = this.host.scene.time.now / 1000;
    if (this.state === 'rise') {
      this.vis.setFrame(1);
      b.setVelocity(0, -260);
      if (this.body.y <= this.hoverY) {
        b.setVelocity(0, 0);
        this.dir = this.body.x < (this.host.arenaX0 + this.host.arenaX1) / 2 ? 1 : -1;
        this.shotT = 0.6;
        this.go('fly', 3.4 - this.lost * 0.3);
      }
    } else if (this.state === 'fly') {
      this.vis.setFrame(Math.floor(t * 6) % 2 ? 1 : 0);
      b.setVelocity(this.dir * (170 + this.lost * 30), (this.hoverY + Math.sin(t * 2.5) * 30 - this.body.y) * 3);
      if (this.body.x < this.host.arenaX0 + 3 * TILE) this.dir = 1;
      if (this.body.x > this.host.arenaX1 - 3 * TILE) this.dir = -1;
      this.shotT -= dt;
      if (this.shotT <= 0) {
        this.shotT = 1.0 - this.lost * 0.12;
        Sound.pop();
        this.host.shoot('bubble', this.body.x, b.bottom, Phaser.Math.Between(-40, 40), 90);
      }
      if (this.t <= 0) {
        // leci nad mopsa, potem ostrzega
        this.go('aim', 2);
      }
    } else if (this.state === 'aim') {
      this.vis.setFrame(1);
      const want = Phaser.Math.Clamp(this.host.px(), this.host.arenaX0 + 3 * TILE, this.host.arenaX1 - 3 * TILE);
      const dx = want - this.body.x;
      this.dir = dx < 0 ? -1 : 1;
      b.setVelocity(Phaser.Math.Clamp(dx * 4, -420, 420), (this.hoverY - this.body.y) * 3);
      if (Math.abs(dx) < 14 || this.t <= 0) {
        b.setVelocity(0, 0);
        this.warn('dive', 0.9);
      }
    } else if (this.state === 'dive') {
      this.vis.setFrame(0);
      if (b.blocked.down || this.body.y >= this.host.groundY - BOSS_INFO.dragon.h / 2 - 4 || this.t <= 0) {
        b.setVelocity(0, 0);
        this.bonk();
        // fala uderzeniowa w obie strony – trzeba ją przeskoczyć
        for (const d of [-1, 1]) this.host.shoot('wave', this.body.x + d * 60, this.host.groundY - 16, d * (240 + this.lost * 30), 0);
        this.dizzy(2.4 - this.lost * 0.25);
      }
    }
  }
}
