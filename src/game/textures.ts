// Proceduralna grafika w stylu kreskówki (canvas 2D -> tekstury Phasera).
// Postacie rysowane w podwójnej rozdzielczości i wyświetlane w skali 0.5 – są ostre na ekranach HD.
import { TILE } from './config';

export const OL = '#3d2414';
export type Ctx = CanvasRenderingContext2D;

export function canvasTex(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx) => void) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const t = scene.textures.createCanvas(key, w, h)!;
  const c = t.context;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  draw(c);
  t.refresh();
  return t;
}

export function sheet(scene: Phaser.Scene, key: string, fw: number, fh: number, n: number, draw: (c: Ctx, i: number) => void) {
  const t = canvasTex(scene, key, fw * n, fh, (c) => {
    for (let i = 0; i < n; i++) {
      c.save();
      c.beginPath();
      c.rect(i * fw, 0, fw, fh);
      c.clip();
      c.translate(i * fw, 0);
      draw(c, i);
      c.restore();
    }
  });
  for (let i = 0; i < n; i++) t.add(i, 0, i * fw, 0, fw, fh);
  return t;
}

export function ell(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient | null, stroke = true, lw = 5, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.lineWidth = lw;
    c.strokeStyle = OL;
    c.stroke();
  }
}

export function rrect(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function limb(c: Ctx, x1: number, y1: number, x2: number, y2: number, w: number, color: string) {
  c.strokeStyle = OL;
  c.lineWidth = w + 6;
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
  c.strokeStyle = color;
  c.lineWidth = w;
  c.stroke();
}

export function shine(c: Ctx, x: number, y: number, rx: number, ry: number, a = 0.55) {
  c.fillStyle = `rgba(255,255,255,${a})`;
  c.beginPath();
  c.ellipse(x, y, rx, ry, -0.5, 0, Math.PI * 2);
  c.fill();
}

// ====================== MOPS ======================
export interface PugPose {
  legs: [number, number, number, number]; // przesunięcie stóp w poziomie
  lift?: [number, number, number, number]; // uniesienie stóp
  bob: number;
  mouth: 'closed' | 'open' | 'tongue' | 'bark';
  eyes: 'open' | 'happy' | 'squint' | 'wide';
  ears?: number; // uniesienie uszu
}

export const PUG_W = 128;
export const PUG_H = 112;
export const PUG_FOOT_Y = 106;

const FUR = '#efc897';
const FUR_D = '#d9a46c';
const FUR_L = '#fbe3c3';
const MASK = '#3b2b25';

export const PUG_FRAMES: PugPose[] = [
  // 0-1 idle (oddech)
  { legs: [0, 0, 0, 0], bob: 0, mouth: 'closed', eyes: 'open' },
  { legs: [0, 0, 0, 0], bob: 2, mouth: 'closed', eyes: 'open' },
  // 2-5 bieg (niezdarny)
  { legs: [-8, 6, 8, -6], lift: [0, 5, 0, 5], bob: -3, mouth: 'tongue', eyes: 'open' },
  { legs: [0, 0, 0, 0], lift: [3, 0, 3, 0], bob: 1, mouth: 'tongue', eyes: 'open' },
  { legs: [6, -8, -6, 8], lift: [5, 0, 5, 0], bob: -3, mouth: 'tongue', eyes: 'open' },
  { legs: [0, 0, 0, 0], lift: [0, 3, 0, 3], bob: 1, mouth: 'tongue', eyes: 'open' },
  // 6 skok
  { legs: [-10, -6, 10, 12], lift: [2, 4, 8, 6], bob: -2, mouth: 'open', eyes: 'wide', ears: 6 },
  // 7 spadanie
  { legs: [-6, 4, 6, 10], lift: [-4, -4, -2, -4], bob: 0, mouth: 'open', eyes: 'wide', ears: 10 },
  // 8 auć
  { legs: [-6, 6, 6, -6], bob: 0, mouth: 'open', eyes: 'squint', ears: 8 },
  // 9 radość
  { legs: [0, 0, 0, 0], bob: -2, mouth: 'tongue', eyes: 'happy', ears: 4 },
  // 10 szczeknięcie
  { legs: [-3, 0, 3, 0], bob: -1, mouth: 'bark', eyes: 'wide', ears: 6 },
];

function drawPug(c: Ctx, p: PugPose) {
  const by = p.bob;
  const lift = p.lift ?? [0, 0, 0, 0];
  // ogonek – zakręcony
  c.save();
  ell(c, 22, 52 + by, 11, 10, FUR);
  c.strokeStyle = FUR_D;
  c.lineWidth = 4;
  c.beginPath();
  c.arc(22, 52 + by, 5, 0.5, Math.PI * 1.8);
  c.stroke();
  c.restore();
  // tylne łapki
  limb(c, 34, 82 + by, 34 + p.legs[0], 100 - lift[0], 13, FUR_D);
  limb(c, 50, 84 + by, 50 + p.legs[1], 100 - lift[1], 13, FUR_D);
  // tułów – pulchny
  const g = c.createLinearGradient(0, 40 + by, 0, 100 + by);
  g.addColorStop(0, FUR_L);
  g.addColorStop(1, FUR);
  ell(c, 58, 70 + by, 43, 31, g);
  c.fillStyle = 'rgba(255,240,220,0.8)';
  c.beginPath();
  c.ellipse(64, 84 + by, 26, 12, 0, 0, Math.PI * 2);
  c.fill();
  // fałdka na karku
  c.strokeStyle = FUR_D;
  c.lineWidth = 4;
  c.beginPath();
  c.arc(70, 52 + by, 14, Math.PI * 0.8, Math.PI * 1.3);
  c.stroke();
  // przednie łapki
  limb(c, 74, 86 + by, 74 + p.legs[2], 100 - lift[2], 13, FUR);
  limb(c, 90, 84 + by, 90 + p.legs[3], 100 - lift[3], 13, FUR);
  // poduszki łapek
  c.fillStyle = MASK;
  for (const [x, l, i] of [[34, lift[0], 0], [50, lift[1], 1], [74, lift[2], 2], [90, lift[3], 3]] as const) {
    c.beginPath();
    c.ellipse(x + p.legs[i] + 1, 101 - l, 7, 3.5, 0, 0, Math.PI * 2);
    c.fill();
  }
  // głowa
  const hx = 92;
  const hy = 44 + by * 0.6;
  const e = p.ears ?? 0;
  // uszy (tylne)
  c.fillStyle = MASK;
  c.strokeStyle = OL;
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(hx - 24, hy - 18);
  c.quadraticCurveTo(hx - 42, hy - 18 - e, hx - 36, hy + 2 - e);
  c.quadraticCurveTo(hx - 26, hy - 4, hx - 16, hy - 22);
  c.closePath();
  c.fill();
  c.stroke();
  const hg = c.createRadialGradient(hx - 8, hy - 12, 6, hx, hy, 34);
  hg.addColorStop(0, FUR_L);
  hg.addColorStop(1, FUR);
  ell(c, hx, hy, 31, 29, hg);
  // zmarszczki na czole
  c.strokeStyle = FUR_D;
  c.lineWidth = 3.5;
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.arc(hx + 4, hy - 4 + i * 5, 12 - i * 2, Math.PI * 1.2, Math.PI * 1.8);
    c.stroke();
  }
  // ucho przednie
  c.fillStyle = MASK;
  c.strokeStyle = OL;
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(hx + 8, hy - 26);
  c.quadraticCurveTo(hx + 26, hy - 34 - e, hx + 30, hy - 14 - e);
  c.quadraticCurveTo(hx + 20, hy - 16, hx + 16, hy - 22);
  c.closePath();
  c.fill();
  c.stroke();
  // pyszczek (czarna maska)
  ell(c, hx + 14, hy + 15, 18, 14, MASK);
  // fałdki na pyszczku
  c.strokeStyle = FUR_D;
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(hx - 6, hy + 4);
  c.quadraticCurveTo(hx + 4, hy - 2, hx + 18, hy + 0);
  c.stroke();
  c.beginPath();
  c.arc(hx - 6, hy + 16, 9, -0.9, 0.9);
  c.stroke();
  // nos
  ell(c, hx + 25, hy + 7, 7, 5, '#111', false);
  shine(c, hx + 23, hy + 5, 2.5, 1.5, 0.7);
  // pyszczek / język
  c.strokeStyle = '#000';
  c.lineWidth = 3;
  if (p.mouth === 'closed') {
    c.beginPath();
    c.arc(hx + 14, hy + 20, 5, 0.2, Math.PI - 0.2);
    c.arc(hx + 24, hy + 20, 5, 0.2, Math.PI - 0.2);
    c.stroke();
  } else if (p.mouth === 'tongue') {
    c.beginPath();
    c.arc(hx + 18, hy + 20, 7, 0.1, Math.PI - 0.1);
    c.stroke();
    c.fillStyle = '#ff7b9c';
    c.strokeStyle = '#9b2b45';
    c.lineWidth = 2.5;
    rrect(c, hx + 16, hy + 22, 10, 14, 5);
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(hx + 21, hy + 25);
    c.lineTo(hx + 21, hy + 31);
    c.stroke();
  } else {
    const big = p.mouth === 'bark' ? 1.4 : 1;
    ell(c, hx + 18, hy + 23, 8 * big, 6 * big, '#5b1220', false);
    c.fillStyle = '#ff7b9c';
    c.beginPath();
    c.ellipse(hx + 18, hy + 26 * (big > 1 ? 1.03 : 1), 5 * big, 3 * big, 0, 0, Math.PI * 2);
    c.fill();
  }
  // oczy
  const eyes: [number, number, number][] = [
    [hx - 6, hy - 2, 9],
    [hx + 14, hy - 5, 9.5],
  ];
  for (const [ex, ey, r] of eyes) {
    if (p.eyes === 'happy') {
      c.strokeStyle = OL;
      c.lineWidth = 4;
      c.beginPath();
      c.arc(ex, ey + 3, r * 0.75, Math.PI * 1.1, Math.PI * 1.9);
      c.stroke();
    } else if (p.eyes === 'squint') {
      c.strokeStyle = OL;
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(ex - 6, ey - 5);
      c.lineTo(ex + 5, ey);
      c.lineTo(ex - 6, ey + 5);
      c.stroke();
    } else {
      const rr = p.eyes === 'wide' ? r * 1.12 : r;
      ell(c, ex, ey, rr, rr, '#fff', true, 3.5);
      ell(c, ex + 3, ey + 1, rr * 0.6, rr * 0.62, '#2a1a10', false);
      shine(c, ex + 1, ey - 2, rr * 0.25, rr * 0.22, 0.95);
    }
  }
  // brwi – zadziorna mina
  if (p.eyes !== 'happy') {
    c.strokeStyle = MASK;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(hx - 15, hy - 15);
    c.lineTo(hx + 1, hy - 10);
    c.moveTo(hx + 6, hy - 14);
    c.lineTo(hx + 23, hy - 19);
    c.stroke();
  }
  // rumieniec
  c.fillStyle = 'rgba(255,120,120,0.35)';
  c.beginPath();
  c.ellipse(hx - 14, hy + 12, 6, 4, 0, 0, Math.PI * 2);
  c.fill();
}

function drawPugBall(c: Ctx) {
  const cx = 56;
  const cy = 56;
  const g = c.createRadialGradient(cx - 14, cy - 16, 6, cx, cy, 50);
  g.addColorStop(0, '#fff1d6');
  g.addColorStop(0.7, FUR);
  g.addColorStop(1, FUR_D);
  ell(c, cx, cy, 46, 46, g, true, 5);
  // pręgi zwinięcia
  c.strokeStyle = FUR_D;
  c.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.arc(cx, cy, 20 + i * 8, Math.PI * 0.9 + i * 0.3, Math.PI * 1.5 + i * 0.3);
    c.stroke();
  }
  // pyszczek z boku
  ell(c, cx + 22, cy + 8, 15, 13, MASK, true, 4);
  ell(c, cx + 30, cy + 2, 5, 4, '#111', false);
  ell(c, cx + 12, cy - 12, 7.5, 7.5, '#fff', true, 3);
  ell(c, cx + 14, cy - 11, 4.5, 4.5, '#2a1a10', false);
  ell(c, cx + 30, cy - 14, 7, 7, '#fff', true, 3);
  ell(c, cx + 32, cy - 13, 4.2, 4.2, '#2a1a10', false);
  c.strokeStyle = MASK;
  c.lineWidth = 4.5;
  c.beginPath();
  c.moveTo(cx + 4, cy - 24);
  c.lineTo(cx + 18, cy - 20);
  c.moveTo(cx + 24, cy - 23);
  c.lineTo(cx + 38, cy - 27);
  c.stroke();
  // ucho
  c.fillStyle = MASK;
  c.beginPath();
  c.ellipse(cx - 10, cy - 34, 10, 7, -0.5, 0, Math.PI * 2);
  c.fill();
  shine(c, cx - 18, cy - 22, 12, 7, 0.45);
}

// ---------- skórki (rysowane w tym samym układzie co mops) ----------
export const SKINS: { id: string; name: string; need: number; behind?: boolean }[] = [
  { id: 'none', name: 'Zwykły mops', need: 0 },
  { id: 'chef', name: 'Czapka kucharza', need: 2 },
  { id: 'cape', name: 'Peleryna bohatera', need: 5, behind: true },
  { id: 'shades', name: 'Fajne okulary', need: 9 },
  { id: 'party', name: 'Czapka urodzinowa', need: 16 },
  { id: 'wizard', name: 'Kapelusz czarodzieja', need: 26 },
  { id: 'crown', name: 'Korona króla', need: 38 },
];

function drawSkin(c: Ctx, id: string, by: number) {
  const hx = 92;
  const hy = 44 + by * 0.6;
  if (id === 'chef') {
    c.save();
    c.translate(hx - 2, hy - 30);
    c.rotate(-0.15);
    c.fillStyle = '#fff';
    c.strokeStyle = OL;
    c.lineWidth = 4.5;
    rrect(c, -16, -6, 32, 14, 4);
    c.fill();
    c.stroke();
    c.beginPath();
    c.arc(-12, -14, 11, Math.PI * 0.6, Math.PI * 1.7);
    c.arc(0, -22, 13, Math.PI * 1.1, Math.PI * 1.9);
    c.arc(12, -14, 11, Math.PI * 1.3, Math.PI * 0.4);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = '#d0d6e0';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-6, -4);
    c.lineTo(-6, 6);
    c.moveTo(6, -4);
    c.lineTo(6, 6);
    c.stroke();
    c.restore();
  } else if (id === 'cape') {
    const g = c.createLinearGradient(20, 40, 80, 90);
    g.addColorStop(0, '#ff4d6d');
    g.addColorStop(1, '#c9184a');
    c.fillStyle = g;
    c.strokeStyle = OL;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(80, 40 + by);
    c.quadraticCurveTo(40, 34 + by, 6, 50 + by);
    c.lineTo(16, 62 + by);
    c.lineTo(4, 74 + by);
    c.quadraticCurveTo(40, 80 + by, 76, 58 + by);
    c.closePath();
    c.fill();
    c.stroke();
    // gwiazdka na pelerynie
    star(c, 34, 60 + by, 8, 4, '#ffd23f');
  } else if (id === 'shades') {
    c.fillStyle = '#1b1b2f';
    c.strokeStyle = OL;
    c.lineWidth = 3.5;
    rrect(c, hx - 18, hy - 10, 20, 13, 5);
    c.fill();
    c.stroke();
    rrect(c, hx + 4, hy - 13, 22, 14, 5);
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(hx + 2, hy - 6);
    c.lineTo(hx + 4, hy - 7);
    c.moveTo(hx - 18, hy - 6);
    c.lineTo(hx - 30, hy - 4);
    c.stroke();
    c.fillStyle = 'rgba(120,200,255,0.8)';
    c.fillRect(hx - 14, hy - 8, 6, 3);
    c.fillRect(hx + 8, hy - 11, 7, 3);
  } else if (id === 'party' || id === 'wizard') {
    c.save();
    c.translate(hx - 4, hy - 26);
    c.rotate(-0.25);
    const wiz = id === 'wizard';
    c.fillStyle = wiz ? '#3a0ca3' : '#ff4d6d';
    c.strokeStyle = OL;
    c.lineWidth = 4.5;
    c.beginPath();
    c.moveTo(-18, 4);
    c.lineTo(wiz ? 6 : 0, wiz ? -46 : -40);
    c.lineTo(18, 4);
    c.closePath();
    c.fill();
    c.stroke();
    if (wiz) {
      c.beginPath();
      c.ellipse(0, 4, 26, 7, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      star(c, -2, -14, 7, 3, '#ffd23f', 2);
      star(c, 6, -30, 5, 2, '#ffd23f', 2);
    } else {
      c.strokeStyle = '#ffd23f';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(-12, -6);
      c.lineTo(8, -14);
      c.moveTo(-7, -20);
      c.lineTo(5, -26);
      c.stroke();
      ell(c, 0, -42, 6, 6, '#7ed957', true, 3);
    }
    c.restore();
  } else if (id === 'crown') {
    c.save();
    c.translate(hx, hy - 30);
    c.rotate(0.12);
    const g = c.createLinearGradient(0, -20, 0, 6);
    g.addColorStop(0, '#fff3a0');
    g.addColorStop(1, '#f4b400');
    c.fillStyle = g;
    c.strokeStyle = OL;
    c.lineWidth = 4.5;
    c.beginPath();
    c.moveTo(-18, 6);
    c.lineTo(-20, -14);
    c.lineTo(-9, -4);
    c.lineTo(0, -20);
    c.lineTo(9, -4);
    c.lineTo(20, -14);
    c.lineTo(18, 6);
    c.closePath();
    c.fill();
    c.stroke();
    ell(c, 0, -2, 4, 4, '#e63946', false);
    ell(c, -11, 1, 3, 3, '#4cc9f0', false);
    ell(c, 11, 1, 3, 3, '#4cc9f0', false);
    c.restore();
  }
}

export function star(c: Ctx, x: number, y: number, r: number, ri: number, fill: string, lw = 3) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : ri;
    c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (lw > 0) {
    c.strokeStyle = OL;
    c.lineWidth = lw;
    c.stroke();
  }
}

// ====================== WROGOWIE ======================
function drawSnail(c: Ctx, f: number, big = false) {
  // 96x72
  const s = f === 1 ? 4 : 0;
  // ciałko
  const g = c.createLinearGradient(0, 40, 0, 70);
  g.addColorStop(0, '#b8f07a');
  g.addColorStop(1, '#7cc84a');
  c.fillStyle = g;
  c.strokeStyle = OL;
  c.lineWidth = 4.5;
  c.beginPath();
  c.moveTo(10, 66);
  c.quadraticCurveTo(8 - s, 54, 30, 54);
  c.lineTo(66 + s, 54);
  c.quadraticCurveTo(76 + s, 30, 82 + s, 34);
  c.quadraticCurveTo(92 + s, 40, 86 + s, 66);
  c.closePath();
  c.fill();
  c.stroke();
  // czułki
  limb(c, 76 + s, 36, 72 + s, 14, 3, '#7cc84a');
  limb(c, 84 + s, 36, 90 + s, 16, 3, '#7cc84a');
  ell(c, 72 + s, 12, 6, 6, '#fff', true, 3);
  ell(c, 90 + s, 14, 6, 6, '#fff', true, 3);
  ell(c, 73 + s, 13, 3, 3, '#222', false);
  ell(c, 91 + s, 15, 3, 3, '#222', false);
  // uśmiech
  c.strokeStyle = OL;
  c.lineWidth = 3;
  c.beginPath();
  c.arc(82 + s, 44, 5, 0.2, Math.PI - 0.2);
  c.stroke();
  c.fillStyle = 'rgba(255,120,150,0.5)';
  c.beginPath();
  c.ellipse(76 + s, 46, 4, 2.5, 0, 0, Math.PI * 2);
  c.fill();
  // muszla
  const sg = c.createRadialGradient(36, 28, 4, 40, 36, 30);
  sg.addColorStop(0, big ? '#ffd6f5' : '#ffd1e8');
  sg.addColorStop(1, big ? '#b05bd6' : '#ff7eb6');
  ell(c, 40, 36, 27, 25, sg);
  c.strokeStyle = big ? '#7b2fa5' : '#d14d8b';
  c.lineWidth = 4;
  c.beginPath();
  for (let a = 0; a < Math.PI * 4; a += 0.2) {
    const r = 3 + a * 1.6;
    c.lineTo(40 + Math.cos(a) * r, 37 + Math.sin(a) * r);
  }
  c.stroke();
  shine(c, 30, 22, 8, 5, 0.6);
}

function drawLadybug(c: Ctx, f: number) {
  // 96x64
  c.strokeStyle = OL;
  // nóżki
  const o = f === 1 ? 5 : -5;
  for (const x of [30, 48, 66]) limb(c, x, 50, x + (x === 48 ? -o : o), 60, 3, '#222');
  // głowa
  ell(c, 78, 40, 16, 14, '#2b2b3b');
  ell(c, 80, 36, 6, 6, '#fff', true, 2.5);
  ell(c, 90, 36, 5.5, 5.5, '#fff', true, 2.5);
  ell(c, 82, 37, 3, 3, '#111', false);
  ell(c, 91, 37, 3, 3, '#111', false);
  c.strokeStyle = '#fff';
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(86, 44, 4, 0.2, Math.PI - 0.2);
  c.stroke();
  limb(c, 78, 28, 74, 14, 2, '#222');
  ell(c, 74, 13, 3.5, 3.5, '#222', false);
  // pancerzyk
  const g = c.createRadialGradient(40, 24, 4, 46, 36, 34);
  g.addColorStop(0, '#ff8a8a');
  g.addColorStop(1, '#e01e37');
  c.fillStyle = g;
  c.strokeStyle = OL;
  c.lineWidth = 4.5;
  c.beginPath();
  c.moveTo(14, 52);
  c.quadraticCurveTo(14, 12, 48, 12);
  c.quadraticCurveTo(76, 12, 74, 52);
  c.closePath();
  c.fill();
  c.stroke();
  c.beginPath();
  c.moveTo(46, 12);
  c.lineTo(46, 52);
  c.stroke();
  c.fillStyle = '#2b2b3b';
  for (const [x, y, r] of [[30, 30, 6], [26, 44, 4], [60, 28, 6], [64, 43, 4], [46, 22, 0]] as const) {
    if (!r) continue;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  shine(c, 32, 20, 8, 4, 0.55);
}

function drawBee(c: Ctx, f: number) {
  // 88x72
  // skrzydełka
  c.globalAlpha = 0.85;
  const wy = f === 1 ? -8 : 0;
  ell(c, 38, 18 + wy, 14, 18 - wy * 0.5, '#dff6ff', true, 3, -0.4);
  ell(c, 54, 16 + wy, 13, 17 - wy * 0.5, '#dff6ff', true, 3, 0.3);
  c.globalAlpha = 1;
  // ciało
  c.save();
  c.beginPath();
  c.ellipse(44, 44, 30, 22, 0, 0, Math.PI * 2);
  c.clip();
  c.fillStyle = '#ffd23f';
  c.fillRect(0, 0, 88, 72);
  c.fillStyle = '#2b2b3b';
  c.fillRect(26, 0, 10, 72);
  c.fillRect(46, 0, 10, 72);
  c.restore();
  ell(c, 44, 44, 30, 22, null);
  // żądełko zastąpione kokardką – bez kłucia!
  c.fillStyle = '#ff7eb6';
  c.strokeStyle = OL;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(14, 44);
  c.lineTo(4, 36);
  c.lineTo(4, 52);
  c.closePath();
  c.fill();
  c.stroke();
  // buźka
  ell(c, 64, 38, 7, 7, '#fff', true, 3);
  ell(c, 66, 39, 3.5, 3.5, '#111', false);
  c.strokeStyle = OL;
  c.lineWidth = 3;
  c.beginPath();
  c.arc(66, 48, 5, 0.2, Math.PI - 0.2);
  c.stroke();
  c.fillStyle = 'rgba(255,120,150,0.5)';
  c.beginPath();
  c.ellipse(58, 50, 4, 2.5, 0, 0, Math.PI * 2);
  c.fill();
  limb(c, 66, 26, 72, 12, 2, '#2b2b3b');
  ell(c, 73, 11, 3.5, 3.5, '#2b2b3b', false);
}

function drawBoss(c: Ctx, f: number) {
  // 240x200, 0 = normalny, 1 = w skorupie, 2 = oszołomiony
  c.save();
  c.scale(2.4, 2.4);
  c.translate(2, 10);
  if (f === 1) {
    const sg = c.createRadialGradient(38, 34, 6, 44, 44, 40);
    sg.addColorStop(0, '#ffd6f5');
    sg.addColorStop(1, '#9b4dca');
    ell(c, 44, 46, 34, 30, sg, true, 4);
    c.strokeStyle = '#6a2c91';
    c.lineWidth = 4;
    c.beginPath();
    for (let a = 0; a < Math.PI * 5; a += 0.2) {
      const r = 3 + a * 1.7;
      c.lineTo(44 + Math.cos(-a) * r, 47 + Math.sin(-a) * r);
    }
    c.stroke();
    shine(c, 30, 28, 10, 6, 0.6);
  } else {
    drawSnail(c, 0, true);
  }
  c.restore();
  if (f !== 1) {
    // korona
    c.save();
    c.translate(196, 14);
    c.fillStyle = '#ffd23f';
    c.strokeStyle = OL;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(-22, 10);
    c.lineTo(-24, -12);
    c.lineTo(-10, 0);
    c.lineTo(0, -16);
    c.lineTo(10, 0);
    c.lineTo(24, -12);
    c.lineTo(22, 10);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
  if (f === 2) {
    // spiralki w oczach
    for (const [x, y] of [[177, 53], [221, 58]] as const) {
      ell(c, x, y, 13, 13, '#fff', true, 4);
      c.strokeStyle = '#6a2c91';
      c.lineWidth = 3;
      c.beginPath();
      for (let a = 0; a < Math.PI * 4; a += 0.3) c.lineTo(x + Math.cos(a) * a * 0.9, y + Math.sin(a) * a * 0.9);
      c.stroke();
    }
  } else if (f === 0) {
    // groźne (ale śmieszne) brwi
    c.strokeStyle = OL;
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(162, 32);
    c.lineTo(186, 40);
    c.moveTo(236, 38);
    c.lineTo(212, 44);
    c.stroke();
  }
}

// ====================== PRZEDMIOTY ======================
export function drawBone(c: Ctx, x: number, y: number, w: number, h: number, fill = '#fffaf0') {
  const r = h * 0.32;
  c.fillStyle = fill;
  c.strokeStyle = OL;
  c.lineWidth = 4;
  c.beginPath();
  c.arc(x + r, y + r, r, Math.PI * 0.5, Math.PI * 2.0);
  c.arc(x + w - r, y + r, r, Math.PI, Math.PI * 2.5);
  c.arc(x + w - r, y + h - r, r, Math.PI * 1.5, Math.PI * 3);
  c.arc(x + r, y + h - r, r, 0, Math.PI * 1.5);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.9)';
  c.fillRect(x + r * 1.5, y + h * 0.36, w - r * 3, h * 0.12);
}

function drawTreat(c: Ctx) {
  // ciastko-smakołyk w kształcie łapki (64x64)
  const g = c.createRadialGradient(28, 24, 4, 32, 34, 30);
  g.addColorStop(0, '#ffcf8a');
  g.addColorStop(1, '#d9822b');
  ell(c, 32, 38, 18, 16, g, true, 4);
  for (const [x, y] of [[16, 20], [27, 12], [39, 12], [50, 20]] as const) ell(c, x, y, 7, 7.5, g, true, 4);
  c.fillStyle = '#8a4b14';
  for (const [x, y] of [[26, 36], [38, 40], [32, 46]] as const) {
    c.beginPath();
    c.arc(x, y, 2.5, 0, Math.PI * 2);
    c.fill();
  }
  shine(c, 24, 32, 6, 3, 0.6);
}

function drawSausage(c: Ctx) {
  // turbo-kiełbaska 80x48
  const g = c.createLinearGradient(0, 10, 0, 38);
  g.addColorStop(0, '#ff9e80');
  g.addColorStop(1, '#d9480f');
  c.fillStyle = g;
  c.strokeStyle = OL;
  c.lineWidth = 4;
  rrect(c, 8, 10, 64, 26, 13);
  c.fill();
  c.stroke();
  c.strokeStyle = '#ffd23f';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(18, 22);
  c.quadraticCurveTo(26, 14, 34, 22);
  c.quadraticCurveTo(42, 30, 50, 22);
  c.quadraticCurveTo(58, 14, 64, 22);
  c.stroke();
  shine(c, 24, 15, 10, 3, 0.6);
  // błyskawica
  c.fillStyle = '#fff36b';
  c.strokeStyle = OL;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(42, 0);
  c.lineTo(32, 20);
  c.lineTo(40, 20);
  c.lineTo(34, 40);
  c.lineTo(50, 16);
  c.lineTo(42, 16);
  c.lineTo(48, 0);
  c.closePath();
  c.fill();
  c.stroke();
}

export function drawHeart(c: Ctx, x: number, y: number, s: number, fill: string | CanvasGradient, lw = 4) {
  c.beginPath();
  c.moveTo(x, y + s * 0.3);
  c.bezierCurveTo(x, y - s * 0.1, x - s * 0.5, y - s * 0.1, x - s * 0.5, y + s * 0.3);
  c.bezierCurveTo(x - s * 0.5, y + s * 0.6, x - s * 0.1, y + s * 0.75, x, y + s * 0.95);
  c.bezierCurveTo(x + s * 0.1, y + s * 0.75, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
  c.bezierCurveTo(x + s * 0.5, y - s * 0.1, x, y - s * 0.1, x, y + s * 0.3);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (lw) {
    c.strokeStyle = OL;
    c.lineWidth = lw;
    c.stroke();
  }
}

// ====================== MOTYWY ŚWIATÓW ======================
export interface Theme {
  key: string;
  skyTop: string;
  skyBottom: string;
  far: string;
  mid: string;
  near: string;
  grass: string;
  grassDark: string;
  dirt: string;
  dirtDark: string;
  plank: string;
  midStyle?: 'trees' | 'pines' | 'crystals' | 'snowpines' | 'towers';
  dots?: string[];
  dark?: boolean;
}

export const THEMES: Record<string, Theme> = {
  meadow: {
    key: 'meadow',
    skyTop: '#5ec8ff',
    skyBottom: '#c9f0ff',
    far: '#a6dcb4',
    mid: '#7fcf7a',
    near: '#5cb85c',
    grass: '#7ed957',
    grassDark: '#4caf3a',
    dirt: '#c98a4b',
    dirtDark: '#9c6233',
    plank: '#d9a066',
  },
};

function drawTiles(c: Ctx, th: Theme) {
  // 0 trawa-środek, 1 trawa-lewa, 2 trawa-prawa, 3 trawa-pojedyncza, 4 ziemia, 5 ziemia-wariant, 6 ziemia-lewa, 7 ziemia-prawa, 8 ziemia obie
  const T = TILE;
  const dirtTile = (ox: number, variant: number, left: boolean, right: boolean) => {
    const g = c.createLinearGradient(0, 0, 0, T);
    g.addColorStop(0, th.dirt);
    g.addColorStop(1, th.dirtDark);
    c.fillStyle = g;
    c.fillRect(ox, 0, T, T);
    c.fillStyle = 'rgba(0,0,0,0.12)';
    const pts = variant ? [[10, 14, 5], [32, 34, 4], [38, 10, 3]] : [[30, 16, 5], [12, 36, 4], [40, 40, 3]];
    for (const [x, y, r] of pts) {
      c.beginPath();
      c.ellipse(ox + x, y, r + 1, r, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = 'rgba(255,255,255,0.15)';
    for (const [x, y, r] of pts) {
      c.beginPath();
      c.ellipse(ox + x - 1, y - 1.5, r * 0.5, r * 0.3, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = OL;
    if (left) c.fillRect(ox, 0, 4, T);
    if (right) c.fillRect(ox + T - 4, 0, 4, T);
  };
  const grassTile = (ox: number, left: boolean, right: boolean) => {
    dirtTile(ox, 0, left, right);
    c.save();
    c.beginPath();
    c.rect(ox, 0, T, T);
    c.clip();
    const g = c.createLinearGradient(0, 0, 0, 20);
    g.addColorStop(0, th.grass);
    g.addColorStop(1, th.grassDark);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(ox - 2, 0);
    c.lineTo(ox + T + 2, 0);
    c.lineTo(ox + T + 2, 14);
    for (let i = 4; i >= 0; i--) {
      const x = ox + (i * T) / 4;
      c.quadraticCurveTo(x + T / 8, 26, x, 14);
    }
    c.closePath();
    c.fill();
    c.strokeStyle = OL;
    c.lineWidth = 3;
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.fillRect(ox, 4, T, 3);
    c.fillStyle = OL;
    c.fillRect(ox, 0, T, 3);
    if (left) c.fillRect(ox, 0, 4, T);
    if (right) c.fillRect(ox + T - 4, 0, 4, T);
    c.restore();
  };
  grassTile(0, false, false);
  grassTile(T, true, false);
  grassTile(T * 2, false, true);
  grassTile(T * 3, true, true);
  dirtTile(T * 4, 0, false, false);
  dirtTile(T * 5, 1, false, false);
  dirtTile(T * 6, 0, true, false);
  dirtTile(T * 7, 1, false, true);
  dirtTile(T * 8, 0, true, true);
}

function drawHills(c: Ctx, w: number, h: number, color: string, amp: number, base: number, bumps: number, seed: number, detail?: (c: Ctx) => void) {
  const pts: [number, number][] = [];
  for (let x = 0; x <= w; x += 8) {
    const t = (x / w) * Math.PI * 2;
    const y = base - amp * (0.6 * Math.sin(t * bumps + seed) * 0.5 + 0.5) - amp * 0.4 * (Math.sin(t * (bumps * 2) + seed * 2) * 0.5 + 0.5);
    pts.push([x, y]);
  }
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, h);
  for (const [x, y] of pts) c.lineTo(x, y);
  c.lineTo(w, h);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(61,36,20,0.25)';
  c.lineWidth = 4;
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
  detail?.(c);
}

function drawMidDetail(cc: Ctx, th: Theme) {
  for (let i = 0; i < 7; i++) {
    const x = 50 + i * 150 + (i % 2) * 30;
    const y = 260 + Math.sin(i * 2.3) * 22;
    if (th.midStyle === 'pines' || th.midStyle === 'snowpines') {
      cc.fillStyle = '#6d4c33';
      cc.fillRect(x - 5, y + 10, 10, 34);
      for (let k = 0; k < 3; k++) {
        cc.fillStyle = th.midStyle === 'pines' ? (k % 2 ? '#2e7d4f' : '#256b43') : '#3f8f6a';
        cc.beginPath();
        cc.moveTo(x - 36 + k * 7, y + 18 - k * 26);
        cc.lineTo(x + 36 - k * 7, y + 18 - k * 26);
        cc.lineTo(x, y - 26 - k * 26);
        cc.closePath();
        cc.fill();
        cc.strokeStyle = 'rgba(61,36,20,0.35)';
        cc.lineWidth = 3;
        cc.stroke();
        if (th.midStyle === 'snowpines') {
          cc.fillStyle = '#ffffff';
          cc.beginPath();
          cc.moveTo(x - 14 + k * 3, y - 10 - k * 26);
          cc.lineTo(x + 14 - k * 3, y - 10 - k * 26);
          cc.lineTo(x, y - 26 - k * 26);
          cc.closePath();
          cc.fill();
        }
      }
    } else if (th.midStyle === 'crystals') {
      const cols = ['#b388ff', '#7fdbff', '#ff9ecf'];
      for (let k = 0; k < 3; k++) {
        const h = 50 + ((i + k) % 3) * 24;
        const xx = x + (k - 1) * 18;
        cc.fillStyle = cols[(i + k) % 3];
        cc.beginPath();
        cc.moveTo(xx - 10, y + 40);
        cc.lineTo(xx - 8, y + 40 - h);
        cc.lineTo(xx, y + 26 - h);
        cc.lineTo(xx + 8, y + 40 - h);
        cc.lineTo(xx + 10, y + 40);
        cc.closePath();
        cc.fill();
        cc.strokeStyle = 'rgba(30,10,60,0.4)';
        cc.lineWidth = 3;
        cc.stroke();
        cc.fillStyle = 'rgba(255,255,255,0.45)';
        cc.fillRect(xx - 5, y + 30 - h, 3, h - 10);
      }
    } else if (th.midStyle === 'towers') {
      cc.fillStyle = '#6a4c93';
      cc.fillRect(x - 22, y - 70, 44, 120);
      for (let k = 0; k < 4; k++) cc.fillRect(x - 22 + k * 13, y - 82, 8, 14);
      cc.fillStyle = '#ffd166';
      cc.fillRect(x - 6, y - 40, 12, 18);
      cc.fillStyle = '#ff4d6d';
      cc.beginPath();
      cc.moveTo(x, y - 120);
      cc.lineTo(x + 22, y - 112);
      cc.lineTo(x, y - 104);
      cc.closePath();
      cc.fill();
      cc.fillStyle = '#4a3570';
      cc.fillRect(x - 1, y - 120, 3, 40);
    }
  }
}

export function makeThemeTextures(scene: Phaser.Scene, th: Theme) {
  const k = th.key;
  canvasTex(scene, `tiles_${k}`, TILE * 9, TILE, (c) => drawTiles(c, th));
  canvasTex(scene, `sky_${k}`, 4, 360, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 360);
    g.addColorStop(0, th.skyTop);
    g.addColorStop(1, th.skyBottom);
    c.fillStyle = g;
    c.fillRect(0, 0, 4, 360);
  });
  canvasTex(scene, `far_${k}`, 1024, 360, (c) => {
    drawHills(c, 1024, 360, th.far, 140, 300, 2, 0.5);
  });
  canvasTex(scene, `mid_${k}`, 1024, 360, (c) => {
    drawHills(c, 1024, 360, th.mid, 110, 330, 3, 2.1, (cc) => {
      if (th.midStyle && th.midStyle !== 'trees') return drawMidDetail(cc, th);
      // drzewka
      for (let i = 0; i < 6; i++) {
        const x = 60 + i * 170 + (i % 2) * 40;
        const y = 250 + Math.sin(i * 2.3) * 22;
        cc.fillStyle = '#8b5a2b';
        cc.fillRect(x - 5, y, 10, 40);
        ell(cc, x, y - 10, 28, 30, i % 2 ? '#4caf50' : '#66bb6a', true, 3);
        ell(cc, x - 18, y + 4, 18, 18, i % 2 ? '#4caf50' : '#66bb6a', true, 3);
        ell(cc, x + 18, y + 2, 18, 18, i % 2 ? '#4caf50' : '#66bb6a', true, 3);
        shine(cc, x - 8, y - 22, 10, 6, 0.3);
      }
    });
  });
  canvasTex(scene, `near_${k}`, 1024, 240, (c) => {
    drawHills(c, 1024, 240, th.near, 60, 200, 4, 4.2, (cc) => {
      for (let i = 0; i < 24; i++) {
        const x = (i * 1024) / 24 + 12;
        const y = 205 + Math.sin(i) * 10;
        const colors = th.dots ?? ['#ff6b9a', '#ffd23f', '#ffffff', '#b388ff'];
        if (!colors.length) continue;
        ell(cc, x, y, 5, 5, colors[i % 4], true, 2);
        ell(cc, x, y, 2, 2, '#ffb300', false);
      }
    });
  });
}

// ====================== WSZYSTKO ======================
export function makeTextures(scene: Phaser.Scene) {
  // mops
  sheet(scene, 'pug', PUG_W, PUG_H, PUG_FRAMES.length, (c, i) => drawPug(c, PUG_FRAMES[i]));
  canvasTex(scene, 'pugball', 112, 112, drawPugBall);
  for (const s of SKINS) {
    if (s.id === 'none') continue;
    sheet(scene, `skin_${s.id}`, PUG_W, PUG_H, PUG_FRAMES.length, (c, i) => drawSkin(c, s.id, PUG_FRAMES[i].bob));
  }
  // wrogowie
  sheet(scene, 'snail', 96, 72, 2, (c, i) => drawSnail(c, i));
  sheet(scene, 'ladybug', 96, 64, 2, (c, i) => drawLadybug(c, i));
  sheet(scene, 'bee', 88, 72, 2, (c, i) => drawBee(c, i));
  sheet(scene, 'boss', 240, 200, 3, (c, i) => drawBoss(c, i));
  // przedmioty
  canvasTex(scene, 'bone', 60, 32, (c) => drawBone(c, 4, 4, 52, 24));
  canvasTex(scene, 'treat', 64, 64, drawTreat);
  canvasTex(scene, 'sausage', 80, 48, drawSausage);
  canvasTex(scene, 'heart', 56, 52, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 50);
    g.addColorStop(0, '#ff8fab');
    g.addColorStop(1, '#e5383b');
    drawHeart(c, 28, 4, 46, g);
    shine(c, 18, 16, 6, 4, 0.7);
  });
  canvasTex(scene, 'heart_empty', 56, 52, (c) => drawHeart(c, 28, 4, 46, 'rgba(255,255,255,0.35)'));
  // punkt kontrolny (miska + flaga)
  sheet(scene, 'checkpoint', 72, 136, 2, (c, i) => {
    limb(c, 20, 128, 20, 20, 4, '#bdbdbd');
    const up = i === 1;
    c.fillStyle = up ? '#ff4d6d' : '#9e9e9e';
    c.strokeStyle = OL;
    c.lineWidth = 4;
    c.beginPath();
    const fy = up ? 18 : 84;
    c.moveTo(22, fy);
    c.quadraticCurveTo(48, fy + 4, 66, fy + 10);
    c.quadraticCurveTo(46, fy + 18, 22, fy + 26);
    c.closePath();
    c.fill();
    c.stroke();
    if (up) drawBone(c, 30, fy + 6, 24, 12);
    ell(c, 20, 18, 6, 6, '#ffd23f', true, 3);
    // miseczka
    c.fillStyle = '#4cc9f0';
    c.beginPath();
    c.moveTo(26, 116);
    c.lineTo(66, 116);
    c.lineTo(60, 132);
    c.lineTo(32, 132);
    c.closePath();
    c.fill();
    c.stroke();
  });
  // meta – buda mopsa
  canvasTex(scene, 'doghouse', 200, 190, (c) => {
    const g = c.createLinearGradient(0, 60, 0, 190);
    g.addColorStop(0, '#ff9f68');
    g.addColorStop(1, '#e76f51');
    c.fillStyle = g;
    c.strokeStyle = OL;
    c.lineWidth = 6;
    rrect(c, 24, 70, 152, 114, 8);
    c.fill();
    c.stroke();
    c.fillStyle = '#e63946';
    c.beginPath();
    c.moveTo(8, 82);
    c.lineTo(100, 8);
    c.lineTo(192, 82);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = 'rgba(61,36,20,0.25)';
    c.lineWidth = 3;
    for (let y = 92; y < 180; y += 22) {
      c.beginPath();
      c.moveTo(28, y);
      c.lineTo(172, y);
      c.stroke();
    }
    c.fillStyle = '#3b2b25';
    c.strokeStyle = OL;
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(66, 184);
    c.lineTo(66, 126);
    c.arc(100, 126, 34, Math.PI, 0);
    c.lineTo(134, 184);
    c.closePath();
    c.fill();
    c.stroke();
    drawBone(c, 70, 40, 60, 26, '#fffaf0');
  });
  canvasTex(scene, 'sign', 96, 88, (c) => {
    limb(c, 48, 50, 48, 86, 8, '#b07a45');
    c.fillStyle = '#e8b878';
    c.strokeStyle = OL;
    c.lineWidth = 4;
    rrect(c, 6, 6, 84, 50, 8);
    c.fill();
    c.stroke();
    c.fillStyle = OL;
    c.font = 'bold 34px sans-serif';
    c.textAlign = 'center';
    c.fillText('!', 48, 44);
  });
  canvasTex(scene, 'crate', TILE, TILE, (c) => {
    c.fillStyle = '#c8874a';
    c.strokeStyle = OL;
    c.lineWidth = 3;
    rrect(c, 2, 2, TILE - 4, TILE - 4, 5);
    c.fill();
    c.stroke();
    c.strokeStyle = '#8d5524';
    c.lineWidth = 4;
    c.strokeRect(8, 8, TILE - 16, TILE - 16);
    c.beginPath();
    c.moveTo(9, 9);
    c.lineTo(TILE - 9, TILE - 9);
    c.moveTo(TILE - 9, 9);
    c.lineTo(9, TILE - 9);
    c.stroke();
  });
  sheet(scene, 'box', TILE, TILE, 2, (c, i) => {
    const g = c.createLinearGradient(0, 0, 0, TILE);
    g.addColorStop(0, i ? '#c2a68a' : '#ffd166');
    g.addColorStop(1, i ? '#9c8165' : '#f4a261');
    c.fillStyle = g;
    c.strokeStyle = OL;
    c.lineWidth = 3;
    rrect(c, 2, 2, TILE - 4, TILE - 4, 7);
    c.fill();
    c.stroke();
    if (!i) {
      // odcisk łapki
      c.fillStyle = '#fff8e1';
      ell(c, 24, 29, 8, 7, '#fff8e1', false);
      for (const [x, y] of [[14, 19], [21, 13], [28, 13], [35, 19]] as const) ell(c, x, y, 3.5, 4, '#fff8e1', false);
    }
    for (const [x, y] of [[7, 7], [TILE - 7, 7], [7, TILE - 7], [TILE - 7, TILE - 7]] as const) ell(c, x, y, 2, 2, OL, false);
  });
  canvasTex(scene, 'spikes', TILE, 28, (c) => {
    for (let i = 0; i < 3; i++) {
      c.fillStyle = '#d6e4f0';
      c.strokeStyle = OL;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(i * 16 + 1, 27);
      c.lineTo(i * 16 + 8, 3);
      c.lineTo(i * 16 + 15, 27);
      c.closePath();
      c.fill();
      c.stroke();
    }
  });
  canvasTex(scene, 'plank', TILE, 22, (c) => {
    c.fillStyle = '#d9a066';
    c.strokeStyle = OL;
    c.lineWidth = 3;
    rrect(c, 0, 2, TILE, 18, 4);
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.3)';
    c.fillRect(4, 5, TILE - 8, 3);
    ell(c, 10, 11, 2, 2, OL, false);
    ell(c, TILE - 10, 11, 2, 2, OL, false);
  });
  canvasTex(scene, 'mover', TILE * 3, 30, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 30);
    g.addColorStop(0, '#9be7ff');
    g.addColorStop(1, '#4cc9f0');
    c.fillStyle = g;
    c.strokeStyle = OL;
    c.lineWidth = 4;
    rrect(c, 2, 2, TILE * 3 - 4, 24, 12);
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.fillRect(14, 7, TILE * 3 - 28, 4);
    for (let i = 0; i < 3; i++) ell(c, 30 + i * 42, 18, 5, 5, '#ffd23f', true, 2.5);
  });
  // cząsteczki
  canvasTex(scene, 'p_dot', 24, 24, (c) => {
    const g = c.createRadialGradient(12, 12, 0, 12, 12, 12);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 24, 24);
  });
  canvasTex(scene, 'p_star', 28, 28, (c) => star(c, 14, 15, 12, 5.5, '#ffffff', 0));
  canvasTex(scene, 'p_sparkle', 24, 24, (c) => {
    c.fillStyle = '#fff';
    c.beginPath();
    c.moveTo(12, 0);
    c.quadraticCurveTo(13, 11, 24, 12);
    c.quadraticCurveTo(13, 13, 12, 24);
    c.quadraticCurveTo(11, 13, 0, 12);
    c.quadraticCurveTo(11, 11, 12, 0);
    c.fill();
  });
  canvasTex(scene, 'p_conf', 10, 14, (c) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 10, 14);
  });
  canvasTex(scene, 'p_leaf', 18, 12, (c) => {
    c.fillStyle = '#fff';
    c.beginPath();
    c.ellipse(9, 6, 8, 4.5, 0.3, 0, Math.PI * 2);
    c.fill();
  });
  canvasTex(scene, 'puff', 64, 56, (c) => {
    for (const [x, y, r] of [[22, 32, 16], [40, 30, 17], [32, 20, 16], [30, 38, 14]] as const) {
      c.fillStyle = '#fff';
      c.strokeStyle = 'rgba(120,140,170,0.6)';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
    for (const [x, y, r] of [[22, 32, 15], [40, 30, 16], [32, 20, 15], [30, 38, 13]] as const) {
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
  });
  canvasTex(scene, 'cloud', 220, 110, (c) => {
    c.fillStyle = 'rgba(255,255,255,0.95)';
    for (const [x, y, r] of [[60, 70, 36], [105, 52, 44], [150, 68, 36], [90, 80, 30], [130, 82, 28]] as const) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
  });
  canvasTex(scene, 'butterfly', 40, 32, (c) => {
    ell(c, 12, 12, 10, 9, '#ff9ecf', true, 2.5);
    ell(c, 28, 12, 10, 9, '#ff9ecf', true, 2.5);
    ell(c, 13, 23, 7, 6, '#ffc6e5', true, 2.5);
    ell(c, 27, 23, 7, 6, '#ffc6e5', true, 2.5);
    limb(c, 20, 8, 20, 28, 2, OL);
  });
  canvasTex(scene, 'zzz', 40, 40, (c) => {
    c.font = 'bold 30px sans-serif';
    c.lineWidth = 5;
    c.strokeStyle = OL;
    c.fillStyle = '#9be7ff';
    c.strokeText('Z', 8, 32);
    c.fillText('Z', 8, 32);
  });
  // ozdoby
  canvasTex(scene, 'flower', 32, 48, (c) => {
    limb(c, 16, 22, 16, 46, 3, '#4caf3a');
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ell(c, 16 + Math.cos(a) * 8, 16 + Math.sin(a) * 8, 6, 6, '#ff8fab', true, 2);
    }
    ell(c, 16, 16, 5, 5, '#ffd23f', true, 2);
  });
  canvasTex(scene, 'flower2', 32, 48, (c) => {
    limb(c, 16, 22, 16, 46, 3, '#4caf3a');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ell(c, 16 + Math.cos(a) * 8, 16 + Math.sin(a) * 8, 5, 5, '#fff', true, 2);
    }
    ell(c, 16, 16, 5, 5, '#ffb300', true, 2);
  });
  canvasTex(scene, 'bush', 120, 64, (c) => {
    for (const [x, y, r] of [[30, 40, 24], [60, 30, 30], [92, 40, 24]] as const) ell(c, x, y, r, r, '#5cb85c', true, 4);
    for (const [x, y, r] of [[30, 40, 21], [60, 30, 27], [92, 40, 21]] as const) ell(c, x, y, r, r, '#66c466', false);
    ell(c, 40, 28, 4, 4, '#ff6b9a', false);
    ell(c, 76, 22, 4, 4, '#ffd23f', false);
    ell(c, 90, 38, 4, 4, '#ff6b9a', false);
    c.fillStyle = '#66c466';
    c.fillRect(8, 48, 104, 16);
    c.strokeStyle = OL;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(6, 63);
    c.lineTo(114, 63);
    c.stroke();
  });
  canvasTex(scene, 'tree', 180, 260, (c) => {
    const g = c.createLinearGradient(70, 0, 110, 0);
    g.addColorStop(0, '#a0703c');
    g.addColorStop(1, '#7a5230');
    c.fillStyle = g;
    c.strokeStyle = OL;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(74, 258);
    c.lineTo(80, 120);
    c.lineTo(100, 120);
    c.lineTo(108, 258);
    c.closePath();
    c.fill();
    c.stroke();
    for (const [x, y, r] of [[90, 70, 56], [44, 110, 40], [136, 110, 40], [90, 130, 44]] as const) ell(c, x, y, r, r, '#4caf50', true, 5);
    for (const [x, y, r] of [[90, 70, 52], [44, 110, 36], [136, 110, 36], [90, 130, 40]] as const) ell(c, x, y, r, r, '#5cc95f', false);
    shine(c, 72, 48, 18, 10, 0.3);
    for (const [x, y] of [[60, 90], [120, 100], [96, 54], [80, 140]] as const) ell(c, x, y, 6, 6, '#ff5252', true, 2.5);
  });
  canvasTex(scene, 'fence', 96, 56, (c) => {
    c.fillStyle = '#fff3e0';
    c.strokeStyle = OL;
    c.lineWidth = 3;
    rrect(c, 0, 18, 96, 9, 3);
    c.fill();
    c.stroke();
    rrect(c, 0, 36, 96, 9, 3);
    c.fill();
    c.stroke();
    for (const x of [10, 44, 78]) {
      c.beginPath();
      c.moveTo(x, 56);
      c.lineTo(x, 10);
      c.lineTo(x + 7, 2);
      c.lineTo(x + 14, 10);
      c.lineTo(x + 14, 56);
      c.closePath();
      c.fill();
      c.stroke();
    }
  });
  // UI
  canvasTex(scene, 'ui_bone', 60, 32, (c) => drawBone(c, 4, 4, 52, 24));
  canvasTex(scene, 'ui_star', 64, 64, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, '#fff3a0');
    g.addColorStop(1, '#ffb703');
    star(c, 32, 34, 29, 13, g as unknown as string, 5);
    shine(c, 24, 24, 6, 3, 0.7);
  });
  canvasTex(scene, 'ui_star_empty', 64, 64, (c) => star(c, 32, 34, 29, 13, 'rgba(0,0,0,0.25)', 5));
  canvasTex(scene, 'ui_lock', 48, 56, (c) => {
    c.strokeStyle = OL;
    c.lineWidth = 10;
    c.beginPath();
    c.arc(24, 24, 12, Math.PI, 0);
    c.stroke();
    c.strokeStyle = '#c0c8d0';
    c.lineWidth = 5;
    c.stroke();
    c.fillStyle = '#ffd166';
    c.strokeStyle = OL;
    c.lineWidth = 4;
    rrect(c, 6, 22, 36, 30, 6);
    c.fill();
    c.stroke();
    ell(c, 24, 36, 4, 4, OL, false);
  });
  const btn = (key: string, top: string, bottom: string, r: number, icon: (c: Ctx) => void) =>
    canvasTex(scene, key, r * 2 + 12, r * 2 + 12, (c) => {
      const cx = r + 6;
      c.fillStyle = 'rgba(0,0,0,0.25)';
      c.beginPath();
      c.arc(cx, cx + 5, r, 0, Math.PI * 2);
      c.fill();
      const g = c.createLinearGradient(0, 0, 0, r * 2);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      ell(c, cx, cx, r, r, g, true, 5);
      shine(c, cx - r * 0.35, cx - r * 0.45, r * 0.35, r * 0.18, 0.5);
      c.save();
      c.translate(cx, cx);
      icon(c);
      c.restore();
    });
  btn('btn_jump', '#8ef06b', '#3fae2a', 62, (c) => {
    c.fillStyle = '#fff';
    c.strokeStyle = OL;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(0, -30);
    c.lineTo(26, 2);
    c.lineTo(10, 2);
    c.lineTo(10, 26);
    c.lineTo(-10, 26);
    c.lineTo(-10, 2);
    c.lineTo(-26, 2);
    c.closePath();
    c.fill();
    c.stroke();
  });
  btn('btn_act', '#ffc46b', '#f3722c', 48, (c) => {
    c.font = `bold 28px ${'Arial Rounded MT Bold, Trebuchet MS, sans-serif'}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 6;
    c.strokeStyle = OL;
    c.fillStyle = '#fff';
    c.strokeText('HAU!', 0, 2);
    c.fillText('HAU!', 0, 2);
  });
  btn('btn_pause', '#9be7ff', '#4ea8de', 30, (c) => {
    c.fillStyle = '#fff';
    c.strokeStyle = OL;
    c.lineWidth = 3;
    rrect(c, -12, -13, 9, 26, 3);
    c.fill();
    c.stroke();
    rrect(c, 3, -13, 9, 26, 3);
    c.fill();
    c.stroke();
  });
  canvasTex(scene, 'joy_base', 200, 200, (c) => {
    ell(c, 100, 100, 92, 92, 'rgba(255,255,255,0.22)', false);
    c.strokeStyle = 'rgba(255,255,255,0.7)';
    c.lineWidth = 6;
    c.beginPath();
    c.arc(100, 100, 88, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.8)';
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(100 + s * 76, 100);
      c.lineTo(100 + s * 58, 86);
      c.lineTo(100 + s * 58, 114);
      c.closePath();
      c.fill();
    }
  });
  canvasTex(scene, 'joy_knob', 100, 100, (c) => {
    const g = c.createRadialGradient(40, 36, 4, 50, 50, 46);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#cfd8ff');
    ell(c, 50, 50, 42, 42, g, true, 5);
    // łapka
    ell(c, 50, 58, 13, 11, '#ffb3c6', false);
    for (const [x, y] of [[33, 42], [44, 34], [56, 34], [67, 42]] as const) ell(c, x, y, 5.5, 6.5, '#ffb3c6', false);
  });
  canvasTex(scene, 'panel', 64, 64, (c) => {
    c.fillStyle = '#fff8ec';
    c.strokeStyle = OL;
    c.lineWidth = 6;
    rrect(c, 3, 3, 58, 58, 18);
    c.fill();
    c.stroke();
  });
  canvasTex(scene, 'white', 4, 4, (c) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 4, 4);
  });
  for (const th of Object.values(THEMES)) makeThemeTextures(scene, th);
}
