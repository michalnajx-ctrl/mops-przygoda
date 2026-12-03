import Phaser from 'phaser';
import { TILE, GAME_H, PHYS, textStyle } from '../game/config';
import { Touch } from '../game/controls';
import { Sound } from '../game/audio';
import { Save } from '../game/save';
import { PUG_FOOT_Y, PUG_H, SKINS, THEMES } from '../game/textures';
import { getLevel, LevelData, LObj, ROWS } from '../levels/levels';
import { Boss, BossHost, BOSS_INFO } from '../game/bosses';
import { DECOR } from '../game/art';

type Body = Phaser.Physics.Arcade.Body;
type ASprite = Phaser.Physics.Arcade.Sprite;

interface Item {
  kind: 'bone' | 'treat' | 'turbo' | 'heart';
  img: Phaser.GameObjects.Image;
  x: number;
  y: number;
  r: number;
  taken: boolean;
  treatIdx?: number;
  phase: number;
}

interface Enemy {
  kind: 'snail' | 'ladybug' | 'bee' | 'hedgehog' | 'bat' | 'penguin' | 'spark';
  body: ASprite;
  vis: Phaser.GameObjects.Sprite;
  dir: number;
  speed: number;
  alive: boolean;
  sleep: number;
  zzz?: Phaser.GameObjects.Image;
  baseY: number;
  range: number;
  t: number;
}

interface Mover {
  img: Phaser.GameObjects.Image;
  body: Body;
  x0: number;
  y0: number;
  dx: number;
  dy: number;
  speed: number;
}

export interface LevelResult {
  index: number;
  stars: number;
  bones: number;
  bonesTotal: number;
  treats: number;
  newBest: boolean;
}

const PS = 0.6; // skala mopsa
// kolory unoszących się drobinek w tle (płatki, liście, kryształki, śnieg, iskry)
const AMBIENT: Record<string, number[]> = {
  meadow: [0xffb3c6, 0xffffff, 0xffe066],
  forest: [0x9be27a, 0xffb347, 0xe8c547],
  cave: [0xb388ff, 0x7fdbff, 0xff9ecf],
  ice: [0xffffff, 0xe3f6ff, 0xffffff],
  castle: [0xffb703, 0xff8fab, 0xffd166],
};
const FUNNY_STOMP = ['Chrum!', 'Psik!', 'Hrrrum!', 'A-psik!', 'Chrum chrum!'];

export class GameScene extends Phaser.Scene {
  level!: LevelData;
  layer!: Phaser.Tilemaps.TilemapLayer;
  // stan gracza (czytany przez HUD)
  hearts = 3;
  bones = 0;
  bonesTotal = 0;
  treats = [false, false, false];
  deaths = 0;
  turboTime = 0;
  bossHp = 0;
  bossMax = 3;
  bossActive = false;
  complete = false;

  private p!: ASprite;
  private pb!: Body;
  private pug!: Phaser.GameObjects.Sprite;
  private skin?: Phaser.GameObjects.Sprite;
  private facing = 1;
  private sx = 1;
  private sy = 1;
  private coyote = 0;
  private jumpBuf = 0;
  private jumping = false;
  private wasGround = false;
  private airVy = 0;
  private runDist = 0;
  private invuln = 0;
  private hurtT = 0;
  private barkT = 0;
  private barkCd = 0;
  private landSndCd = 0;
  private frozen = false;
  private fainted = false;
  private standingOn: Mover | null = null;
  private respawn = { x: 0, y: 0 };
  private idleT = 0;

  private planks!: Phaser.Physics.Arcade.StaticGroup;
  private boxes!: Phaser.Physics.Arcade.StaticGroup;
  private crates!: Phaser.Physics.Arcade.StaticGroup;
  private spikes!: Phaser.Physics.Arcade.StaticGroup;
  private moverGroup!: Phaser.Physics.Arcade.Group;
  private movers: Mover[] = [];
  private items: Item[] = [];
  private enemies: Enemy[] = [];
  private enemyGroup!: Phaser.Physics.Arcade.Group;
  private checkpoints: { img: Phaser.GameObjects.Sprite; x: number; y: number; on: boolean }[] = [];
  private signs: { x: number; bubble: Phaser.GameObjects.Container; shown: boolean }[] = [];
  private goal?: Phaser.GameObjects.Image;
  private goalX = 0;
  private turboItems: Item[] = [];

  private bgFar!: Phaser.GameObjects.TileSprite;
  private bgMid!: Phaser.GameObjects.TileSprite;
  private bgNear!: Phaser.GameObjects.TileSprite;
  private clouds: { img: Phaser.GameObjects.Image; f: number; x: number; v: number }[] = [];
  private butterflies: { img: Phaser.GameObjects.Image; x: number; y: number; t: number }[] = [];

  private fxDust!: Phaser.GameObjects.Particles.ParticleEmitter;
  private fxSpark!: Phaser.GameObjects.Particles.ParticleEmitter;
  private fxConf!: Phaser.GameObjects.Particles.ParticleEmitter;
  private fxTrail!: Phaser.GameObjects.Particles.ParticleEmitter;
  private fxSteam!: Phaser.GameObjects.Particles.ParticleEmitter;
  private fxCrate!: Phaser.GameObjects.Particles.ParticleEmitter;

  private keys!: {
    left: Phaser.Input.Keyboard.Key[];
    right: Phaser.Input.Keyboard.Key[];
    jump: Phaser.Input.Keyboard.Key[];
    act: Phaser.Input.Keyboard.Key[];
  };

  // boss
  private boss?: Boss;
  bossName = '';
  private projectiles!: Phaser.Physics.Arcade.Group;
  private springs!: Phaser.Physics.Arcade.StaticGroup;
  private icy = false;
  private springT = 0;
  private arenaWalls?: Phaser.Physics.Arcade.StaticGroup;
  private readonly onPauseKey = () => this.events.emit('pauseRequest');

  constructor() {
    super('Game');
  }

  init(data: { level: number }) {
    const lv = getLevel(data.level ?? 0);
    if (!lv) throw new Error('Brak poziomu');
    this.level = lv;
    this.hearts = 3;
    this.bones = 0;
    this.bonesTotal = 0;
    this.treats = [false, false, false];
    this.deaths = 0;
    this.turboTime = 0;
    this.bossHp = 0;
    this.bossActive = false;
    this.complete = false;
    this.items = [];
    this.enemies = [];
    this.movers = [];
    this.checkpoints = [];
    this.signs = [];
    this.clouds = [];
    this.butterflies = [];
    this.turboItems = [];
    this.boss = undefined;
    this.bossName = '';
    this.icy = lv.theme === 'ice';
    this.arenaWalls = undefined;
    this.goal = undefined;
    this.frozen = false;
    this.fainted = false;
    this.invuln = 0;
    this.hurtT = 0;
    this.barkT = 0;
    this.standingOn = null;
    this.facing = 1;
    Touch.reset();
  }

  create() {
    const lv = this.level;
    const W = lv.width * TILE;
    this.physics.world.setBounds(0, 0, W, GAME_H + 400);
    this.physics.world.setBoundsCollision(true, true, false, false);
    this.physics.world.TILE_BIAS = 24;

    this.makeBackground();
    this.makeTiles();
    this.makeFx();

    this.planks = this.physics.add.staticGroup();
    this.boxes = this.physics.add.staticGroup();
    this.crates = this.physics.add.staticGroup();
    this.spikes = this.physics.add.staticGroup();
    this.moverGroup = this.physics.add.group({ allowGravity: false, immovable: true });
    this.enemyGroup = this.physics.add.group();
    this.projectiles = this.physics.add.group();
    this.springs = this.physics.add.staticGroup();

    let treatIdx = 0;
    for (const o of lv.objs) this.spawn(o, () => treatIdx++);

    this.makePlayer(lv.start.x, lv.start.y);
    this.makeColliders();

    const cam = this.cameras.main;
    cam.setBounds(0, 0, W, GAME_H);
    cam.startFollow(this.p, true, 0.12, 0.15, 0, 40);
    cam.setDeadzone(80, 140);
    cam.roundPixels = false;
    cam.fadeIn(400, 255, 255, 255);

    const kb = this.input.keyboard!;
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = {
      left: [kb.addKey(K.LEFT), kb.addKey(K.A)],
      right: [kb.addKey(K.RIGHT), kb.addKey(K.D)],
      jump: [kb.addKey(K.SPACE), kb.addKey(K.UP), kb.addKey(K.W), kb.addKey(K.Z)],
      act: [kb.addKey(K.X), kb.addKey(K.J), kb.addKey(K.SHIFT)],
    };
    kb.on('keydown-ESC', this.onPauseKey);
    kb.on('keydown-P', this.onPauseKey);

    Sound.playMusic(lv.music);
    Sound.setTempo(1);
    this.scene.launch('Hud');
    this.scene.bringToTop('Hud');
    this.events.once('shutdown', () => {
      kb.off('keydown-ESC', this.onPauseKey);
      kb.off('keydown-P', this.onPauseKey);
      Sound.setTempo(1);
      Touch.reset();
    });
  }

  // ------------------------------------------------------------------ świat
  private makeBackground() {
    const W = this.scale.width;
    const th = this.level.theme;
    this.add.image(0, 0, `sky_${th}`).setOrigin(0).setDisplaySize(W, GAME_H).setScrollFactor(0).setDepth(-10);
    for (let i = 0; i < 6; i++) {
      const f = 0.05 + (i % 3) * 0.04;
      const img = this.add
        .image(0, 40 + (i % 3) * 70 + Math.random() * 30, 'cloud')
        .setTint(THEMES[th]?.dark ? 0x8f7fc4 : 0xffffff)
        .setScrollFactor(0)
        .setDepth(-9)
        .setScale(0.6 + Math.random() * 0.6)
        .setAlpha(0.9);
      this.clouds.push({ img, f, x: (i / 6) * (W + 300), v: 6 + Math.random() * 10 });
    }
    this.bgFar = this.add.tileSprite(0, GAME_H - 160, W, 360, `far_${th}`).setOrigin(0, 1).setScrollFactor(0).setDepth(-8);
    this.bgMid = this.add.tileSprite(0, GAME_H - 60, W, 360, `mid_${th}`).setOrigin(0, 1).setScrollFactor(0).setDepth(-7);
    this.bgNear = this.add.tileSprite(0, GAME_H + 30, W, 240, `near_${th}`).setOrigin(0, 1).setScrollFactor(0).setDepth(-6);
    // płatki kwiatów w powietrzu
    this.add
      .particles(0, 0, 'p_leaf', {
        x: { min: 0, max: W + 200 },
        y: -20,
        speedX: { min: -50, max: -15 },
        speedY: { min: 25, max: 55 },
        lifespan: 14000,
        frequency: 700,
        rotate: { start: 0, end: 360 },
        scale: { min: 0.6, max: 1.1 },
        tint: AMBIENT[th] ?? AMBIENT.meadow,
        alpha: 0.85,
      })
      .setScrollFactor(0)
      .setDepth(-5);
  }

  private makeTiles() {
    const lv = this.level;
    const w = lv.width;
    const solid = (x: number, y: number) => (x < 0 || x >= w ? (y >= 0 && y < ROWS ? lv.solid[y * w + Math.max(0, Math.min(w - 1, x))] : 0) : y < 0 || y >= ROWS ? 0 : lv.solid[y * w + x]);
    const data: number[][] = [];
    for (let y = 0; y < ROWS; y++) {
      const row: number[] = [];
      for (let x = 0; x < w; x++) {
        if (!lv.solid[y * w + x]) {
          row.push(-1);
          continue;
        }
        const top = !solid(x, y - 1);
        const l = !solid(x - 1, y);
        const r = !solid(x + 1, y);
        if (top) row.push(l && r ? 3 : l ? 1 : r ? 2 : 0);
        else row.push(l && r ? 8 : l ? 6 : r ? 7 : (x * 7 + y * 3) % 5 === 0 ? 5 : 4);
      }
      data.push(row);
    }
    const map = this.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
    const ts = map.addTilesetImage(`tiles_${lv.theme}`, `tiles_${lv.theme}`, TILE, TILE, 0, 0)!;
    this.layer = map.createLayer(0, ts, 0, 0)!;
    this.layer.setDepth(2);
    this.layer.setCollisionBetween(0, 8);
  }

  private makeFx() {
    this.fxDust = this.add.particles(0, 0, 'p_dot', {
      emitting: false,
      speed: { min: 30, max: 120 },
      angle: { min: 190, max: 350 },
      lifespan: { min: 300, max: 550 },
      scale: { start: 1.1, end: 0 },
      alpha: { start: 0.9, end: 0 },
      gravityY: -60,
      tint: [0xf2e3c9, 0xffffff, 0xe0cba8],
    }).setDepth(9);
    this.fxSpark = this.add.particles(0, 0, 'p_sparkle', {
      emitting: false,
      speed: { min: 80, max: 240 },
      lifespan: { min: 350, max: 650 },
      scale: { start: 1, end: 0 },
      rotate: { min: 0, max: 360 },
      tint: [0xffd23f, 0xffffff, 0x9be7ff, 0xff8fab],
    }).setDepth(12);
    this.fxConf = this.add.particles(0, 0, 'p_conf', {
      emitting: false,
      speed: { min: 250, max: 620 },
      angle: { min: 225, max: 315 },
      gravityY: 700,
      lifespan: 2200,
      rotate: { start: 0, end: 900 },
      scaleX: { start: 1, end: 0.3 },
      tint: [0xff4d6d, 0xffd23f, 0x4cc9f0, 0x7ed957, 0xb388ff, 0xff9f1c],
    }).setDepth(20);
    this.fxTrail = this.add.particles(0, 0, 'p_star', {
      emitting: false,
      frequency: 28,
      speed: { min: 10, max: 60 },
      lifespan: 500,
      scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 },
      rotate: { min: 0, max: 360 },
      tint: [0xff4d6d, 0xffd23f, 0x7ed957, 0x4cc9f0, 0xb388ff],
    }).setDepth(9);
    this.fxSteam = this.add.particles(0, 0, 'p_dot', {
      emitting: false,
      speedX: { min: 30, max: 70 },
      speedY: { min: -40, max: -10 },
      lifespan: 450,
      scale: { start: 0.5, end: 1.3 },
      alpha: { start: 0.8, end: 0 },
    }).setDepth(11);
    this.fxCrate = this.add.particles(0, 0, 'p_conf', {
      emitting: false,
      speed: { min: 150, max: 380 },
      angle: { min: 200, max: 340 },
      gravityY: 900,
      lifespan: 900,
      rotate: { start: 0, end: 540 },
      scale: { min: 0.8, max: 1.6 },
      tint: [0xc8874a, 0x8d5524, 0xe0a872],
    }).setDepth(12);
  }

  private spawn(o: LObj, nextTreat: () => number) {
    const cx = (o.x + 0.5) * TILE;
    const cy = (o.y + 0.5) * TILE;
    const bottom = (o.y + 1) * TILE;
    switch (o.t) {
      case 'flower':
      case 'flower2':
      case 'bush':
      case 'fence':
      case 'tree': {
        const [key, tint] = (DECOR[this.level.theme] ?? DECOR.meadow)[o.t] ?? [o.t];
        const big = o.t === 'bush' || o.t === 'fence';
        const front = o.t === 'flower' || o.t === 'flower2';
        const img = this.add
          .image(cx + (big ? TILE * 0.5 : front ? Phaser.Math.Between(-10, 10) : 0), bottom + (o.t === 'tree' ? 8 : 5), key)
          .setOrigin(0.5, 1)
          .setDepth(o.t === 'tree' ? 0 : front ? 3 : 1);
        if (front) img.setScale(0.8 + Math.random() * 0.3);
        if (o.t === 'tree') img.setScale(0.9 + Math.random() * 0.3);
        if (tint !== undefined) img.setTint(tint);
        if (key === 'torch') this.tweens.add({ targets: img, scaleY: { from: 0.95, to: 1.08 }, yoyo: true, repeat: -1, duration: 220 + Math.random() * 120 });
        break;
      }
      case 'bone':
      case 'treat':
      case 'heart':
      case 'turbo': {
        const key = o.t === 'turbo' ? 'sausage' : o.t;
        const img = this.add.image(cx, cy, key).setDepth(6);
        if (o.t === 'bone') {
          img.setScale(0.62).setAngle(-15);
          this.bonesTotal++;
        } else if (o.t === 'treat') img.setScale(0.75);
        else if (o.t === 'heart') img.setScale(0.7);
        else img.setScale(0.8);
        const it: Item = { kind: o.t, img, x: cx, y: cy, r: o.t === 'bone' ? 20 : o.t === 'turbo' ? 42 : 30, taken: false, phase: Math.random() * 6 };
        if (o.t === 'treat') {
          it.treatIdx = nextTreat();
          // błysk wokół smakołyka
          this.tweens.add({ targets: img, scale: 0.85, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.inOut' });
        }
        if (o.t === 'turbo') {
          this.turboItems.push(it);
          this.tweens.add({ targets: img, angle: { from: -8, to: 8 }, yoyo: true, repeat: -1, duration: 400 });
        }
        this.items.push(it);
        break;
      }
      case 'checkpoint': {
        const img = this.add.sprite(cx, bottom + 4, 'checkpoint', 0).setOrigin(0.3, 1).setScale(0.62).setDepth(4);
        this.checkpoints.push({ img, x: cx, y: bottom - 30, on: false });
        break;
      }
      case 'goal':
        this.goal = this.add.image(cx, bottom + 6, 'doghouse').setOrigin(0.5, 1).setScale(0.7).setDepth(4);
        this.goalX = cx;
        break;
      case 'sign': {
        this.add.image(cx, bottom + 6, 'sign').setOrigin(0.5, 1).setScale(0.6).setDepth(4);
        const txt = this.add.text(0, 0, o.text ?? '', { ...textStyle(20, '#3d2414', 0), shadow: undefined, wordWrap: { width: 420 } }).setOrigin(0.5);
        const bw = txt.width + 36;
        const bh = txt.height + 26;
        const g = this.add.graphics();
        g.fillStyle(0x3d2414, 1).fillRoundedRect(-bw / 2 - 4, -bh / 2 - 4, bw + 8, bh + 8, 20);
        g.fillStyle(0xfffaf0, 1).fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 17);
        g.fillStyle(0x3d2414, 1).fillTriangle(-14, bh / 2 + 2, 14, bh / 2 + 2, 0, bh / 2 + 20);
        g.fillStyle(0xfffaf0, 1).fillTriangle(-9, bh / 2 - 2, 9, bh / 2 - 2, 0, bh / 2 + 13);
        const ct = this.add.container(cx, bottom - 80 - bh / 2, [g, txt]).setDepth(30).setAlpha(0).setScale(0.6);
        this.signs.push({ x: cx, bubble: ct, shown: false });
        break;
      }
      case 'box': {
        const b = this.boxes.create(cx, cy, 'box', 0) as Phaser.Physics.Arcade.Sprite;
        b.setDepth(5).setData('content', o.content ?? 'bones').setData('used', false);
        if (o.content === 'bones') this.bonesTotal += 3;
        break;
      }
      case 'crate': {
        const c = this.crates.create(cx, cy, 'crate') as Phaser.Physics.Arcade.Sprite;
        c.setDepth(5);
        break;
      }
      case 'spikes': {
        const s = this.spikes.create(cx, bottom - 14, 'spikes') as Phaser.Physics.Arcade.Sprite;
        s.setDepth(5);
        (s.body as Phaser.Physics.Arcade.StaticBody).setSize(40, 18).setOffset(4, 10);
        break;
      }
      case 'plank': {
        const len = o.len ?? 3;
        const ts = this.add.tileSprite(o.x * TILE, o.y * TILE, len * TILE, 22, 'plank').setOrigin(0, 0).setDepth(4);
        this.physics.add.existing(ts, true);
        (ts.body as Phaser.Physics.Arcade.StaticBody).setSize(len * TILE, 18).setOffset(0, 2);
        this.planks.add(ts);
        break;
      }
      case 'mover': {
        const img = this.add.image(o.x * TILE + TILE * 1.5, o.y * TILE + 15, 'mover').setDepth(4);
        this.moverGroup.add(img);
        const body = img.body as Body;
        body.setSize(TILE * 3, 24).setOffset(0, 2);
        body.setAllowGravity(false).setImmovable(true);
        const m: Mover = { img, body, x0: img.x, y0: img.y, dx: (o.dx ?? 0) * TILE, dy: (o.dy ?? 0) * TILE, speed: o.speed ?? 70 };
        if (m.dx) body.setVelocityX(m.speed);
        if (m.dy) body.setVelocityY(m.speed);
        this.movers.push(m);
        break;
      }
      case 'snail':
      case 'ladybug':
      case 'bee':
      case 'hedgehog':
      case 'bat':
      case 'penguin':
      case 'spark':
        this.spawnEnemy(o.t, cx, o.t === 'bee' || o.t === 'bat' ? cy : bottom, o.range ?? 2, o.speed);
        break;
      case 'crumble': {
        const len = o.len ?? 2;
        const ts = this.add.tileSprite(o.x * TILE, o.y * TILE, len * TILE, 22, 'crumble').setOrigin(0, 0).setDepth(4);
        this.physics.add.existing(ts, true);
        (ts.body as Phaser.Physics.Arcade.StaticBody).setSize(len * TILE, 18).setOffset(0, 2);
        ts.setData('crumble', true).setData('home', ts.y);
        this.planks.add(ts);
        break;
      }
      case 'spring': {
        const sp = this.springs.create(cx, bottom - 24, 'spring', 0) as Phaser.Physics.Arcade.Sprite;
        sp.setDepth(5);
        (sp.body as Phaser.Physics.Arcade.StaticBody).setSize(40, 20).setOffset(4, 26);
        break;
      }
      case 'boss':
        this.spawnBoss(cx, bottom);
        break;
    }
  }

  private spawnEnemy(kind: Enemy['kind'], x: number, y: number, range: number, speed?: number) {
    const SIZES: Record<Enemy['kind'], [number, number]> = {
      snail: [40, 30], ladybug: [40, 26], bee: [36, 30], hedgehog: [44, 30], bat: [38, 26], penguin: [36, 38], spark: [30, 32],
    };
    const SPEED: Record<Enemy['kind'], number> = { snail: 45, ladybug: 85, bee: 0, hedgehog: 60, bat: 90, penguin: 140, spark: 0 };
    const flying = kind === 'bee' || kind === 'bat';
    const size = SIZES[kind];
    const body = this.physics.add.sprite(x, flying ? y : y - size[1] / 2, 'white').setVisible(false);
    body.body!.setSize(size[0], size[1], true);
    this.enemyGroup.add(body);
    const b = body.body as Body;
    if (flying) b.setAllowGravity(false);
    const vis = this.add.sprite(x, y, kind, 0).setScale(0.5).setDepth(8);
    vis.setOrigin(0.5, flying ? 0.6 : kind === 'spark' ? 0.9 : 0.93);
    const e: Enemy = {
      kind,
      body,
      vis,
      dir: -1,
      speed: speed ?? SPEED[kind],
      alive: true,
      sleep: 0,
      baseY: flying ? y : body.y,
      range: range * TILE,
      t: Math.random() * 6,
    };
    if (kind === 'spark') {
      // iskierka podskakuje w miejscu (z dziury lub z ziemi)
      b.setAllowGravity(true);
      e.t = Math.random() * 1.5;
    }
    body.setData('enemy', e);
    this.enemies.push(e);
  }

  private spawnBoss(x: number, bottom: number) {
    const kind = this.level.boss ?? 'snail';
    const host: BossHost = {
      scene: this,
      px: () => this.p.x,
      py: () => this.p.y,
      arenaX0: (this.level.arena?.x0 ?? 0) * TILE,
      arenaX1: (this.level.arena?.x1 ?? this.level.width) * TILE,
      groundY: 12 * TILE,
      dust: (dx, dy, n) => this.fxDust.explode(n, dx, dy),
      poof: (px, py, sc) => this.poof(px, py, sc),
      shoot: (k, sx, sy, vx, vy) => this.shoot(k, sx, sy, vx, vy),
      defeated: () => this.defeatBoss(),
    };
    this.boss = new Boss(host, kind, x, bottom);
    this.bossName = BOSS_INFO[kind].name;
    this.bossMax = this.boss.max;
    this.bossHp = this.boss.hp;
  }

  private shoot(kind: 'snowball' | 'bubble' | 'wave', x: number, y: number, vx: number, vy: number) {
    const key = kind === 'wave' ? 'spark' : kind;
    const pr = this.physics.add.sprite(x, y, key, 0).setDepth(9);
    this.projectiles.add(pr);
    const b = pr.body as Body;
    pr.setData('kind', kind).setData('life', kind === 'wave' ? 3.2 : 6);
    if (kind === 'snowball') {
      pr.setScale(0.9);
      b.setCircle(14, 6, 6);
    } else if (kind === 'bubble') {
      pr.setScale(0.9);
      b.setAllowGravity(false);
      b.setCircle(16, 10, 10);
    } else {
      pr.setScale(0.6);
      b.setAllowGravity(false);
      b.setSize(30, 34).setOffset(13, 18);
    }
    b.setVelocity(vx, vy);
  }

  private makePlayer(tx: number, ty: number) {
    const x = (tx + 0.5) * TILE;
    const y = (ty + 1) * TILE - 24;
    this.respawn = { x, y };
    this.p = this.physics.add.sprite(x, y, 'white').setVisible(false);
    this.pb = this.p.body as Body;
    this.pb.setSize(40, 46, true);
    this.p.setCollideWorldBounds(true);
    const skin = SKINS.find((s) => s.id === Save.data.skin && s.id !== 'none');
    if (skin?.behind) this.skin = this.add.sprite(x, y, `skin_${skin.id}`, 0).setDepth(9.5).setScale(PS).setOrigin(0.5, PUG_FOOT_Y / PUG_H);
    this.pug = this.add.sprite(x, y, 'pug', 0).setDepth(10).setScale(PS).setOrigin(0.5, PUG_FOOT_Y / PUG_H);
    if (skin && !skin.behind) this.skin = this.add.sprite(x, y, `skin_${skin.id}`, 0).setDepth(10.5).setScale(PS).setOrigin(0.5, PUG_FOOT_Y / PUG_H);
    this.fxTrail.startFollow(this.p);
  }

  private oneWay = (pl: unknown, plat: unknown): boolean => {
    const b = (pl as ASprite).body as Body;
    const go = plat as Phaser.GameObjects.TileSprite;
    const top = (go.body as Body | Phaser.Physics.Arcade.StaticBody).top;
    const ok = b.velocity.y >= 0 && b.prev.y + b.height <= top + 6;
    if (ok && go.getData?.('crumble') && !go.getData('falling')) this.startCrumble(go);
    return ok;
  };

  private startCrumble(ts: Phaser.GameObjects.TileSprite) {
    ts.setData('falling', true);
    const home = ts.getData('home') as number;
    this.tweens.add({ targets: ts, x: ts.x + 3, yoyo: true, repeat: 5, duration: 45 });
    this.time.delayedCall(550, () => {
      (ts.body as Phaser.Physics.Arcade.StaticBody).enable = false;
      this.fxCrate.explode(8, ts.x + ts.width / 2, ts.y + 10);
      Sound.crate();
      this.tweens.add({ targets: ts, y: ts.y + 260, alpha: 0, duration: 600, ease: 'Quad.in' });
      this.time.delayedCall(3200, () => {
        ts.setY(home).setAlpha(0);
        (ts.body as Phaser.Physics.Arcade.StaticBody).enable = true;
        (ts.body as Phaser.Physics.Arcade.StaticBody).updateFromGameObject();
        (ts.body as Phaser.Physics.Arcade.StaticBody).setSize(ts.width, 18).setOffset(0, 2);
        ts.setData('falling', false);
        this.tweens.add({ targets: ts, alpha: 1, duration: 300 });
      });
    });
  }

  private bounceSpring(sp: Phaser.Physics.Arcade.Sprite) {
    if (!(this.pb.touching.down || this.pb.blocked.down)) return;
    this.pb.setVelocityY(-1080);
    this.jumping = false;
    this.springT = 0.2;
    this.jumpBuf = 0;
    this.coyote = 0;
    this.sx = 0.75;
    this.sy = 1.3;
    Sound.boing();
    sp.setFrame(1);
    this.time.delayedCall(180, () => sp.setFrame(0));
  }

  private hitProjectile(pr: Phaser.Physics.Arcade.Sprite) {
    if (!pr.active) return;
    if (this.turboTime > 0 || this.invuln > 0) return;
    this.hurt(false, pr.x);
    if (pr.getData('kind') !== 'wave') this.popProjectile(pr);
  }

  private popProjectile(pr: Phaser.Physics.Arcade.Sprite) {
    if (!pr.active || pr.getData('kind') === 'wave') return;
    this.fxDust.explode(6, pr.x, pr.y);
    if (pr.getData('kind') === 'bubble') Sound.pop();
    pr.destroy();
  }

  private updateProjectiles(dt: number) {
    for (const o of this.projectiles.getChildren() as Phaser.Physics.Arcade.Sprite[]) {
      const life = (o.getData('life') as number) - dt;
      o.setData('life', life);
      if (o.getData('kind') === 'wave') {
        o.setFrame(Math.floor(this.time.now / 90) % 2);
        if (Math.floor(this.time.now / 60) % 2) this.fxDust.explode(1, o.x, o.y + 14);
      } else if (o.getData('kind') === 'snowball') o.angle += 360 * dt;
      else o.x += Math.sin(this.time.now / 300 + o.y) * 0.6;
      const arena = this.level.arena;
      const out = arena && (o.x < arena.x0 * TILE + TILE || o.x > arena.x1 * TILE - TILE);
      if (life <= 0 || out || o.y > GAME_H + 50) {
        this.fxDust.explode(4, o.x, o.y);
        o.destroy();
      }
    }
  }

  private makeColliders() {
    this.physics.add.collider(this.p, this.layer);
    this.physics.add.collider(this.p, this.planks, undefined, this.oneWay, this);
    this.physics.add.collider(
      this.p,
      this.moverGroup,
      (_p, m) => {
        if (this.pb.touching.down) this.standingOn = this.movers.find((mv) => mv.img === m) ?? null;
      },
      this.oneWay,
      this,
    );
    this.physics.add.collider(this.p, this.boxes, (_p, bx) => this.hitBox(bx as Phaser.Physics.Arcade.Sprite));
    this.physics.add.collider(this.p, this.crates, undefined, (_p, c) => {
      if (this.turboTime > 0) {
        this.breakCrate(c as Phaser.Physics.Arcade.Sprite);
        return false;
      }
      return true;
    });
    this.physics.add.overlap(this.p, this.spikes, () => this.hurt(true));
    this.physics.add.collider(this.p, this.springs, (_p, sp) => this.bounceSpring(sp as Phaser.Physics.Arcade.Sprite));
    this.physics.add.overlap(this.p, this.projectiles, (_p, pr) => this.hitProjectile(pr as Phaser.Physics.Arcade.Sprite));
    this.physics.add.collider(this.projectiles, this.layer, (pr) => this.popProjectile(pr as Phaser.Physics.Arcade.Sprite));
    this.physics.add.collider(this.enemyGroup, this.layer);
    this.physics.add.collider(this.enemyGroup, this.crates);
    this.physics.add.collider(this.enemyGroup, this.boxes);
    this.physics.add.overlap(this.p, this.enemyGroup, (_p, eb) => this.touchEnemy((eb as ASprite).getData('enemy') as Enemy));
    if (this.boss) {
      this.physics.add.collider(this.boss.body, this.layer);
      this.physics.add.overlap(this.p, this.boss.body, () => this.touchBoss());
    }
  }

  // ------------------------------------------------------------------ pętla
  update(_t: number, dtMs: number) {
    const dt = Math.min(dtMs, 50) / 1000;
    this.updateBackground(dt);
    if (!this.complete) this.updatePlayer(dt);
    this.updatePugVisual(dt);
    this.updateMovers();
    this.updateItems(dt);
    this.updateEnemies(dt);
    this.updateBoss(dt);
    this.updateProjectiles(dt);
    this.updateSigns();
    this.updateCheckpoints();
    if (!this.complete && this.goal && Math.abs(this.p.x - this.goalX) < 40 && this.p.y > this.goal.y - 140) this.finishLevel();
    Touch.jumpPressed = false;
    Touch.actionPressed = false;
  }

  private updateBackground(dt: number) {
    const sx = this.cameras.main.scrollX;
    this.bgFar.tilePositionX = sx * 0.12;
    this.bgMid.tilePositionX = sx * 0.3;
    this.bgNear.tilePositionX = sx * 0.55;
    const W = this.scale.width;
    for (const c of this.clouds) {
      c.x -= c.v * dt;
      let px = (c.x - sx * c.f) % (W + 300);
      if (px < -300) px += W + 300;
      c.img.x = px;
    }
  }

  private keyDown(list: Phaser.Input.Keyboard.Key[]) {
    return list.some((k) => k.isDown);
  }
  private keyJust(list: Phaser.Input.Keyboard.Key[]) {
    return list.some((k) => Phaser.Input.Keyboard.JustDown(k));
  }

  private updatePlayer(dt: number) {
    const b = this.pb;
    const onGround = b.blocked.down || b.touching.down;
    if (this.frozen) {
      b.setVelocityX(b.velocity.x * 0.9);
      this.wasGround = onGround;
      return;
    }
    // sterowanie
    let ix = Touch.joyX;
    if (this.keyDown(this.keys.left)) ix -= 1;
    if (this.keyDown(this.keys.right)) ix += 1;
    ix = Phaser.Math.Clamp(ix, -1, 1);
    if (Math.abs(ix) < 0.2) ix = 0;
    const jumpPressed = Touch.jumpPressed || this.keyJust(this.keys.jump);
    const jumpHeld = Touch.jumpHeld || this.keyDown(this.keys.jump);
    const act = Touch.actionPressed || this.keyJust(this.keys.act);

    const turbo = this.turboTime > 0;
    const maxV = turbo ? PHYS.turboSpeed : PHYS.runSpeed;
    const target = ix * maxV;
    const vx = b.velocity.x;
    if (ix !== 0) {
      const acc = onGround ? (this.icy ? PHYS.accelGround * 0.45 : PHYS.accelGround) : PHYS.accelAir;
      const turnBoost = Math.sign(target) !== Math.sign(vx) && vx !== 0 ? 1.8 : 1;
      b.setVelocityX(Phaser.Math.Linear(vx, target, 0) + Phaser.Math.Clamp(target - vx, -acc * turnBoost * dt, acc * turnBoost * dt));
      this.facing = ix > 0 ? 1 : -1;
    } else {
      const dec = (onGround ? (this.icy ? 380 : PHYS.decelGround) : 700) * dt;
      b.setVelocityX(Math.abs(vx) <= dec ? 0 : vx - Math.sign(vx) * dec);
    }

    // skok z tolerancją (coyote time + bufor)
    this.coyote = onGround ? PHYS.coyote : this.coyote - dt;
    this.jumpBuf = jumpPressed ? PHYS.jumpBuffer : this.jumpBuf - dt;
    this.springT -= dt;
    if (this.springT > 0) this.jumpBuf = 0; // trampolina ma pierwszeństwo przed zwykłym skokiem
    if (this.jumpBuf > 0 && this.coyote > 0) {
      b.setVelocityY(-PHYS.jumpVel);
      this.jumpBuf = 0;
      this.coyote = 0;
      this.jumping = true;
      this.standingOn = null;
      Sound.jump();
      this.sx = 0.8;
      this.sy = 1.22;
      this.fxDust.explode(6, this.p.x, b.bottom);
    }
    if (this.jumping && !jumpHeld && b.velocity.y < 0) {
      b.setVelocityY(b.velocity.y * PHYS.jumpCut);
      this.jumping = false;
    }
    if (b.velocity.y >= 0) this.jumping = false;

    // lądowanie – mops się rozpłaszcza i sapie
    if (!onGround) this.airVy = Math.max(this.airVy, b.velocity.y);
    if (onGround && !this.wasGround) {
      if (this.airVy > 250) {
        const k = Phaser.Math.Clamp(this.airVy / 900, 0.3, 1);
        this.sx = 1 + 0.35 * k;
        this.sy = 1 - 0.38 * k;
        this.fxDust.explode(Math.round(4 + 8 * k), this.p.x, b.bottom);
        if (this.airVy > 600 && this.landSndCd <= 0) {
          Sound.land();
          this.landSndCd = 1.4;
          this.time.delayedCall(120, () => this.fxSteam.explode(3, this.p.x + this.facing * 26, this.p.y - 6));
          this.time.delayedCall(300, () => this.fxSteam.explode(3, this.p.x + this.facing * 26, this.p.y - 6));
        }
      }
      this.airVy = 0;
    }
    this.landSndCd -= dt;
    this.wasGround = onGround;

    // szczeknięcie
    this.barkCd -= dt;
    if (act && this.barkCd <= 0 && !turbo) this.bark();

    // turbo
    if (turbo) {
      this.turboTime -= dt;
      if (this.turboTime <= 0) this.endTurbo();
    }
    // ruchoma platforma niesie mopsa
    if (this.standingOn) {
      const m = this.standingOn;
      if (!b.touching.down && !b.blocked.down) this.standingOn = null;
      else {
        this.p.x += m.body.deltaX();
        if (m.body.deltaY() > 0) this.p.y += m.body.deltaY();
      }
    }
    // dziura
    if (b.velocity.y > PHYS.maxFall) b.setVelocityY(PHYS.maxFall);
    if (this.p.y > GAME_H + 120 && !this.fainted) this.fellInPit();

    this.invuln -= dt;
    this.hurtT -= dt;
    this.barkT -= dt;
    if (Math.abs(b.velocity.x) > 10 && onGround) this.runDist += Math.abs(b.velocity.x) * dt;
    this.idleT += dt;
  }

  private updatePugVisual(dt: number) {
    const b = this.pb;
    const onGround = b.blocked.down || b.touching.down;
    // sprężyste powroty skali
    this.sx += (1 - this.sx) * Math.min(1, dt * 12);
    this.sy += (1 - this.sy) * Math.min(1, dt * 12);
    const pug = this.pug;
    pug.x = this.p.x;
    pug.y = b.bottom + 2;
    let frame = 0;
    let angle = 0;
    if (this.turboTime > 0) {
      if (pug.texture.key !== 'pugball') pug.setTexture('pugball').setOrigin(0.5, 0.5);
      pug.y = b.center.y - 2;
      pug.angle += (b.velocity.x / 46) * (180 / Math.PI) * dt;
      pug.setScale(PS * this.sx, PS * this.sy);
      pug.setFlipX(false);
      const blink = this.turboTime < 1.5 && Math.floor(this.turboTime * 10) % 2 === 0;
      pug.setTint(blink ? 0xffffff : 0xfff2b3);
      this.skin?.setVisible(false);
      return;
    }
    if (pug.texture.key !== 'pug') pug.setTexture('pug', 0).setOrigin(0.5, PUG_FOOT_Y / PUG_H).clearTint();
    if (this.complete) frame = 9;
    else if (this.fainted || this.hurtT > 0) frame = 8;
    else if (this.barkT > 0) frame = 10;
    else if (!onGround) frame = b.velocity.y < 0 ? 6 : 7;
    else if (Math.abs(b.velocity.x) > 15) {
      frame = 2 + (Math.floor(this.runDist / 20) % 4);
      angle = Math.sin(this.runDist / 26) * 6; // niezdarne kołysanie
    } else frame = Math.floor(this.time.now / 600) % 2;
    pug.setFrame(frame);
    pug.setFlipX(this.facing < 0);
    pug.setAngle(angle);
    pug.setScale(PS * this.sx, PS * this.sy);
    const blink = this.invuln > 0 && Math.floor(this.invuln * 12) % 2 === 0;
    pug.setAlpha(blink ? 0.35 : 1);
    if (this.skin) {
      this.skin.setVisible(true).setPosition(pug.x, pug.y).setFrame(frame).setFlipX(pug.flipX).setAngle(angle).setScale(pug.scaleX, pug.scaleY).setAlpha(pug.alpha);
    }
  }

  private updateMovers() {
    for (const m of this.movers) {
      if (m.dx) {
        if (m.img.x > m.x0 + m.dx) m.body.setVelocityX(-m.speed);
        else if (m.img.x < m.x0) m.body.setVelocityX(m.speed);
      }
      if (m.dy) {
        if (m.img.y > m.y0 + m.dy) m.body.setVelocityY(-m.speed);
        else if (m.img.y < m.y0) m.body.setVelocityY(m.speed);
      }
    }
  }

  private updateItems(dt: number) {
    const cam = this.cameras.main;
    const l = cam.scrollX - 100;
    const r = cam.scrollX + cam.width + 100;
    const px = this.p.x;
    const py = this.p.y;
    const t = this.time.now / 1000;
    for (const it of this.items) {
      if (it.taken || it.x < l || it.x > r) continue;
      it.img.y = it.y + Math.sin(t * 3 + it.phase) * 5;
      const dx = it.x - px;
      const dy = it.img.y - py;
      const rr = it.r + 22;
      if (dx * dx + dy * dy < rr * rr && !this.fainted) this.collect(it);
    }
    void dt;
  }

  private collect(it: Item) {
    it.taken = true;
    const img = it.img;
    switch (it.kind) {
      case 'bone':
        this.bones++;
        Sound.bone();
        this.fxSpark.explode(5, it.x, img.y);
        break;
      case 'treat':
        if (it.treatIdx !== undefined) this.treats[it.treatIdx] = true;
        Sound.treat();
        this.fxSpark.explode(18, it.x, img.y);
        this.popText(it.x, img.y - 30, 'Smakołyk!', '#ffd23f');
        break;
      case 'heart':
        this.hearts = Math.min(3, this.hearts + 1);
        Sound.heart();
        this.fxSpark.explode(10, it.x, img.y);
        break;
      case 'turbo':
        this.startTurbo();
        this.fxSpark.explode(16, it.x, img.y);
        // kiełbaska wraca po chwili, żeby nikt nie utknął przed skrzynkami
        this.time.delayedCall(9000, () => {
          it.taken = false;
          img.setVisible(true).setScale(0).setAlpha(1);
          this.tweens.add({ targets: img, scale: 0.8, duration: 400, ease: 'Back.out' });
        });
        break;
    }
    this.tweens.killTweensOf(img);
    this.tweens.add({
      targets: img,
      y: img.y - 40,
      scale: img.scale * 1.5,
      alpha: 0,
      duration: 280,
      ease: 'Quad.out',
      onComplete: () => img.setVisible(false),
    });
  }

  private updateEnemies(dt: number) {
    const cam = this.cameras.main;
    const l = cam.scrollX - cam.width * 0.6;
    const r = cam.scrollX + cam.width * 1.6;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const b = e.body.body as Body;
      const active = e.body.x > l && e.body.x < r;
      if (b.enable !== active) b.enable = active;
      if (!active) continue;
      e.t += dt;
      if (e.sleep > 0) {
        e.sleep -= dt;
        b.setVelocityX(0);
        if (e.kind === 'bee') b.setVelocityY(0);
        e.vis.setAngle(Math.sin(e.t * 2) * 4);
        if (e.zzz) {
          e.zzz.setPosition(e.vis.x + 16, e.vis.y - 44 - Math.sin(e.t * 3) * 4);
        }
        if (e.sleep <= 0) {
          e.zzz?.destroy();
          e.zzz = undefined;
          e.vis.clearTint();
        }
      } else if (e.kind === 'bat') {
        e.body.x += e.dir * e.speed * dt;
        e.body.y = e.baseY + Math.sin(e.t * 3) * 26;
        if (Math.abs(e.body.x - (e.vis.getData('x0') ?? (e.vis.setData('x0', e.body.x), e.body.x))) > e.range) e.dir *= -1;
        e.vis.setFrame(Math.floor(e.t * 10) % 2);
      } else if (e.kind === 'spark') {
        // skacze co chwilę w górę
        b.setVelocityX(0);
        if (b.blocked.down && e.t > 1.4) {
          e.t = 0;
          b.setVelocityY(-760);
        }
        e.vis.setFrame(Math.floor(e.t * 8) % 2);
        e.dir = this.p.x < e.body.x ? -1 : 1;
      } else if (e.kind === 'bee') {
        e.body.y = e.baseY + Math.sin(e.t * 1.8) * e.range * 0.5;
        e.body.x += Math.sin(e.t * 0.9) * 0.6;
        e.vis.setFrame(Math.floor(e.t * 14) % 2);
        e.dir = this.p.x < e.body.x ? -1 : 1;
      } else {
        // zawracanie przy ścianie lub krawędzi
        if (b.blocked.left || b.touching.left) e.dir = 1;
        else if (b.blocked.right || b.touching.right) e.dir = -1;
        else if (b.blocked.down) {
          const aheadX = e.body.x + e.dir * (b.halfWidth + 4);
          if (!this.layer.getTileAtWorldXY(aheadX, b.bottom + 6)) e.dir *= -1;
        }
        b.setVelocityX(e.dir * e.speed);
        e.vis.setFrame(Math.floor(e.t * (e.kind === 'snail' ? 3 : 9)) % 2);
      }
      e.vis.x = e.body.x;
      e.vis.y = e.kind === 'bee' || e.kind === 'bat' ? e.body.y : b.bottom + 2;
      e.vis.setFlipX(e.dir < 0);
    }
  }

  // ------------------------------------------------------------------ interakcje
  private touchEnemy(e: Enemy) {
    if (!e.alive || this.fainted || this.complete) return;
    const pb = this.pb;
    const eb = e.body.body as Body;
    if (this.turboTime > 0) {
      this.defeatEnemy(e, false);
      return;
    }
    const fromAbove = pb.velocity.y > 30 && pb.prev.y + pb.height <= eb.top + 14;
    const spiky = (e.kind === 'hedgehog' && e.sleep <= 0) || e.kind === 'spark';
    if (fromAbove && spiky) {
      // jeż ma kolce: odbija mopsa (HAU! go usypia, wtedy można skoczyć)
      pb.setVelocityY(-PHYS.stompBounce * 0.9);
      this.jumping = false;
      if (e.kind === 'hedgehog') this.popText(e.vis.x, e.vis.y - 50, 'Kłuje! Szczeknij!', '#ffffff', 22);
      this.hurt(false, e.body.x);
      return;
    }
    if (fromAbove) {
      this.defeatEnemy(e, true);
      const held = Touch.jumpHeld || this.keyDown(this.keys.jump);
      pb.setVelocityY(-PHYS.stompBounce * (held ? 1.3 : 1));
      this.jumping = held;
      this.sx = 1.25;
      this.sy = 0.8;
      return;
    }
    if (e.sleep > 0) return; // śpiący wróg jest niegroźny
    this.hurt(false, e.body.x);
  }

  private defeatEnemy(e: Enemy, stomp: boolean) {
    e.alive = false;
    (e.body.body as Body).enable = false;
    e.zzz?.destroy();
    this.poof(e.vis.x, e.vis.y - 16, 1);
    if (stomp) {
      Sound.stompFunny();
      this.popText(e.vis.x, e.vis.y - 50, Phaser.Utils.Array.GetRandom(FUNNY_STOMP), '#ffffff');
    } else Sound.poof();
    this.tweens.add({ targets: e.vis, scaleY: 0.1, scaleX: 0.7, alpha: 0, duration: 180, onComplete: () => e.vis.destroy() });
  }

  /** wrogowie znikają w chmurce */
  private poof(x: number, y: number, size: number) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const img = this.add.image(x, y, 'puff').setDepth(15).setScale(0.3 * size).setAlpha(0.95);
      this.tweens.add({
        targets: img,
        x: x + Math.cos(a) * 40 * size,
        y: y + Math.sin(a) * 28 * size - 10,
        scale: 0.75 * size,
        alpha: 0,
        duration: 520,
        ease: 'Quad.out',
        onComplete: () => img.destroy(),
      });
    }
    this.fxSpark.explode(6, x, y);
  }

  private popText(x: number, y: number, text: string, color: string, size = 26) {
    const t = this.add.text(x, y, text, textStyle(size, color, 6)).setOrigin(0.5).setDepth(40).setScale(0.4);
    this.tweens.add({ targets: t, scale: 1, duration: 220, ease: 'Back.out' });
    this.tweens.add({ targets: t, y: y - 50, alpha: 0, delay: 500, duration: 500, onComplete: () => t.destroy() });
  }

  private hitBox(bx: Phaser.Physics.Arcade.Sprite) {
    const pb = this.pb;
    if (!(pb.touching.up || pb.blocked.up) || pb.bottom < bx.y + 10) return;
    if (bx.getData('bumping')) return;
    bx.setData('bumping', true);
    this.tweens.add({ targets: bx, y: bx.y - 12, yoyo: true, duration: 90, onComplete: () => bx.setData('bumping', false) });
    // uderzenie z dołu budzi/usuwa wrogów stojących na pudełku – nie potrzebne w 1. świecie
    if (bx.getData('used')) {
      Sound.bump();
      return;
    }
    bx.setData('used', true);
    bx.setFrame(1);
    const content = bx.getData('content') as string;
    if (content === 'bones') {
      for (let i = 0; i < 3; i++) {
        const img = this.add.image(bx.x, bx.y - 20, 'bone').setScale(0.6).setDepth(13);
        this.tweens.add({
          targets: img,
          y: bx.y - 90 - i * 25,
          x: bx.x + (i - 1) * 30,
          angle: 360,
          duration: 380,
          delay: i * 90,
          ease: 'Quad.out',
          onComplete: () => {
            this.bones++;
            Sound.bone();
            this.fxSpark.explode(4, img.x, img.y);
            img.destroy();
          },
        });
      }
    } else {
      Sound.bump();
      const key = content === 'turbo' ? 'turbo' : 'heart';
      const img = this.add.image(bx.x, bx.y - 50, key === 'turbo' ? 'sausage' : 'heart').setScale(0.7).setDepth(6);
      const it: Item = { kind: key, img, x: bx.x, y: bx.y - 60, r: 28, taken: false, phase: 0 };
      this.items.push(it);
      img.y = bx.y;
      this.tweens.add({ targets: img, y: it.y, duration: 300, ease: 'Back.out' });
    }
  }

  private breakCrate(c: Phaser.Physics.Arcade.Sprite) {
    if (!c.active) return;
    Sound.crate();
    this.fxCrate.explode(12, c.x, c.y);
    this.cameras.main.shake(80, 0.004);
    const cx = c.x;
    const cy = c.y;
    c.destroy();
    // cała kolumna skrzynek rozpada się po kolei
    for (const o of this.crates.getChildren() as Phaser.Physics.Arcade.Sprite[]) {
      if (Math.abs(o.x - cx) < 4 && o.active) {
        const d = Math.abs(o.y - cy);
        this.time.delayedCall(d * 1.2, () => {
          if (!o.active) return;
          this.fxCrate.explode(10, o.x, o.y);
          o.destroy();
        });
      }
    }
  }

  private bark() {
    this.barkCd = 0.7;
    this.barkT = 0.35;
    Sound.bark();
    const x = this.p.x + this.facing * 20;
    const y = this.p.y - 10;
    this.popText(x + this.facing * 30, y - 40, 'HAU!', '#ffb703', 30);
    const ring = this.add.circle(x, y, 20).setStrokeStyle(8, 0xffffff, 0.9).setDepth(14);
    this.tweens.add({ targets: ring, radius: 190, alpha: 0, duration: 380, ease: 'Quad.out', onComplete: () => ring.destroy() });
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const d = Phaser.Math.Distance.Between(x, y, e.body.x, e.body.y);
      if (d < 200) {
        e.sleep = 3.5;
        e.vis.setTint(0xcfe8ff);
        if (!e.zzz) e.zzz = this.add.image(e.vis.x, e.vis.y - 40, 'zzz').setDepth(15).setScale(0.8);
      }
    }
    if (this.boss && Phaser.Math.Distance.Between(x, y, this.boss.body.x, this.boss.body.y) < 240) this.boss.barked();
  }

  private startTurbo() {
    this.turboTime = 8;
    Sound.turbo();
    Sound.setTempo(1.18);
    this.fxTrail.start();
    this.popText(this.p.x, this.p.y - 60, 'TURBOMOPS!', '#ff9f1c', 34);
    this.cameras.main.flash(200, 255, 240, 180);
  }

  private endTurbo() {
    this.turboTime = 0;
    this.fxTrail.stop();
    Sound.setTempo(1);
    Sound.poof();
    this.poof(this.p.x, this.p.y, 0.6);
    this.invuln = 1;
  }

  hurt(_spike: boolean, fromX?: number) {
    if (this.invuln > 0 || this.turboTime > 0 || this.fainted || this.complete) return;
    const dir = fromX !== undefined ? (this.p.x < fromX ? -1 : 1) : -this.facing;
    this.pb.setVelocity(dir * 260, -420);
    this.jumping = false;
    this.hurtT = 0.5;
    this.invuln = 1.6;
    Sound.hurt();
    this.cameras.main.shake(120, 0.006);
    if (this.level.safe) {
      this.popText(this.p.x, this.p.y - 50, 'Ojej!', '#ffffff');
      return;
    }
    this.hearts--;
    this.events.emit('heartLost');
    if (this.hearts <= 0) this.faint();
  }

  private fellInPit() {
    if (this.level.safe) {
      this.popText(this.respawn.x, this.respawn.y - 60, 'Hop! Jeszcze raz!', '#ffffff');
      this.doRespawn(false);
      return;
    }
    this.hearts--;
    this.events.emit('heartLost');
    Sound.hurt();
    if (this.hearts <= 0) this.faint();
    else this.doRespawn(false);
  }

  private faint() {
    this.fainted = true;
    this.frozen = true;
    this.deaths++;
    Sound.faint();
    this.events.emit('faint');
    this.time.delayedCall(1700, () => this.doRespawn(true));
  }

  private doRespawn(fullHearts: boolean) {
    const cam = this.cameras.main;
    this.fainted = true;
    this.frozen = true;
    cam.fadeOut(220, 255, 255, 255);
    cam.once('camerafadeoutcomplete', () => {
      if (fullHearts) this.hearts = 3;
      this.p.setPosition(this.respawn.x, this.respawn.y);
      this.pb.reset(this.respawn.x, this.respawn.y);
      this.fainted = false;
      this.frozen = false;
      this.invuln = 1.5;
      this.hurtT = 0;
      if (this.turboTime > 0) this.endTurbo();
      cam.fadeIn(300, 255, 255, 255);
    });
  }

  private updateSigns() {
    for (const s of this.signs) {
      const near = Math.abs(this.p.x - s.x) < 150;
      if (near !== s.shown) {
        s.shown = near;
        this.tweens.killTweensOf(s.bubble);
        this.tweens.add({ targets: s.bubble, alpha: near ? 1 : 0, scale: near ? 1 : 0.6, duration: near ? 260 : 160, ease: near ? 'Back.out' : 'Quad.in' });
      }
    }
  }

  private updateCheckpoints() {
    for (const c of this.checkpoints) {
      if (c.on) continue;
      if (Math.abs(this.p.x - c.x) < 40 && Math.abs(this.p.y - c.y) < 90) {
        c.on = true;
        c.img.setFrame(1);
        this.respawn = { x: c.x, y: c.y };
        Sound.checkpoint();
        this.fxSpark.explode(16, c.x, c.y - 50);
        this.popText(c.x, c.y - 90, 'Punkt kontrolny!', '#7ed957');
        this.tweens.add({ targets: c.img, scaleY: 0.7, yoyo: true, duration: 120 });
        if (!this.level.safe) this.hearts = Math.max(this.hearts, 3);
      }
    }
  }

  // ------------------------------------------------------------------ boss
  private updateBoss(dt: number) {
    const B = this.boss;
    const arena = this.level.arena;
    if (!B || !arena) return;
    if (B.state === 'wait') {
      B.b.setVelocityX(0);
      B.update(dt);
      if (this.p.x > arena.x0 * TILE + Math.min(this.cameras.main.width / 2, (arena.x1 - arena.x0) * TILE * 0.4)) this.startBoss();
      return;
    }
    B.update(dt);
    this.bossHp = B.hp;
  }

  private startBoss() {
    const B = this.boss!;
    const arena = this.level.arena!;
    B.start();
    this.bossActive = true;
    this.events.emit('bossStart', this.bossName);
    Sound.playMusic(BOSS_INFO[B.kind].music);
    const cam = this.cameras.main;
    const x0 = arena.x0 * TILE;
    const x1 = arena.x1 * TILE;
    cam.setBounds(x0, 0, x1 - x0, GAME_H);
    this.respawn = { x: x0 + 3 * TILE, y: 11 * TILE - 20 };
    this.arenaWalls = this.physics.add.staticGroup();
    for (const wx of [x0 + TILE - 10, x1 - TILE + 10]) {
      const w = this.add.rectangle(wx, GAME_H / 2, 20, GAME_H * 2, 0x000000, 0);
      this.physics.add.existing(w, true);
      this.arenaWalls.add(w);
    }
    this.physics.add.collider(this.p, this.arenaWalls);
    this.physics.add.collider(B.body, this.arenaWalls);
    for (const wx of [x0, x1 - TILE]) {
      for (let y = 9; y < 12; y++) {
        const img = this.add.image(wx + TILE / 2, y * TILE + TILE / 2, 'crate').setDepth(5).setScale(0);
        this.tweens.add({ targets: img, scale: 1, delay: (y - 9) * 80, duration: 250, ease: 'Back.out' });
      }
    }
  }

  private touchBoss() {
    const B = this.boss;
    if (!B || !B.touchable() || this.fainted || this.complete) return;
    const pb = this.pb;
    const bb = B.b;
    const fromAbove = pb.velocity.y > 30 && pb.prev.y + pb.height <= bb.top + 24;
    if (fromAbove && B.stompable()) {
      B.hit();
      this.bossHp = B.hp;
      this.poof(B.body.x, bb.top, 0.7);
      this.popText(B.body.x, bb.top - 40, B.hp > 0 ? Phaser.Utils.Array.GetRandom(FUNNY_STOMP) : 'A-PSIK!', '#ffffff', 34);
      this.events.emit('bossHit', B.hp);
      pb.setVelocityY(-PHYS.stompBounce * 1.15);
      pb.setVelocityX((this.p.x < B.body.x ? -1 : 1) * 260);
      this.sx = 1.25;
      this.sy = 0.8;
      return;
    }
    if (B.harmful() && this.turboTime <= 0) {
      this.hurt(false, B.body.x);
      return;
    }
    if (fromAbove) {
      // sprężysty boss – boing!
      Sound.bump();
      pb.setVelocityY(-PHYS.stompBounce);
      this.sx = 1.25;
      this.sy = 0.8;
    } else pb.setVelocityX((this.p.x < B.body.x ? -1 : 1) * 220);
  }

  private defeatBoss() {
    const B = this.boss!;
    B.destroyFx();
    this.bossActive = false;
    this.events.emit('bossDefeated');
    Sound.sneeze();
    for (const pr of this.projectiles.getChildren().slice()) pr.destroy();
    for (let i = 0; i < 4; i++) this.time.delayedCall(i * 140, () => this.poof(B.body.x + Phaser.Math.Between(-40, 40), B.body.y + Phaser.Math.Between(-30, 20), 1.4));
    this.tweens.add({ targets: B.vis, scale: 0.05, alpha: 0, duration: 500, delay: 200 });
    this.fxConf.explode(60, B.body.x, B.body.y - 40);
    this.popText(B.body.x, B.body.y - 100, 'Brawo!', '#ffd23f', 44);
    Sound.playMusic(this.level.music);
    const arena = this.level.arena!;
    const gx = (arena.x1 - 5) * TILE;
    const gy = 12 * TILE + 6;
    this.time.delayedCall(900, () => {
      this.goal = this.add.image(gx, -200, 'doghouse').setOrigin(0.5, 1).setScale(0.7).setDepth(4);
      this.goalX = gx;
      this.tweens.add({ targets: this.goal, y: gy, duration: 700, ease: 'Bounce.out' });
      this.time.delayedCall(450, () => this.cameras.main.shake(150, 0.006));
    });
  }

  // ------------------------------------------------------------------ meta
  private finishLevel() {
    this.complete = true;
    this.frozen = true;
    this.pb.setVelocity(0, -380);
    if (this.turboTime > 0) this.endTurbo();
    Sound.stopMusic();
    Sound.win();
    this.fxConf.explode(80, this.goalX, (this.goal?.y ?? 500) - 120);
    this.time.delayedCall(400, () => this.fxConf.explode(60, this.goalX - 200, 200));
    const treats = this.treats.filter(Boolean).length;
    let stars = 1;
    if (this.bones >= Math.ceil(this.bonesTotal * 0.7)) stars++;
    if (treats === 3) stars++;
    const { newBest } = Save.completeLevel(this.level.index, stars, this.bones);
    const res: LevelResult = { index: this.level.index, stars, bones: this.bones, bonesTotal: this.bonesTotal, treats, newBest };
    this.time.delayedCall(1400, () => this.events.emit('levelComplete', res));
  }
}
