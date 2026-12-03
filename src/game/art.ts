// Grafika światów 2–5: motywy, nowi wrogowie, bossowie, ozdoby i pociski.
import { canvasTex, sheet, ell, rrect, limb, shine, star, OL, THEMES, Theme, Ctx, makeThemeTextures } from './textures';

export const NEW_THEMES: Record<string, Theme> = {
  forest: {
    key: 'forest', skyTop: '#7fd3c4', skyBottom: '#e3fff3', far: '#8cc9a0', mid: '#5aa86e', near: '#3e8e57',
    grass: '#5fc25a', grassDark: '#2f8f3f', dirt: '#8d6240', dirtDark: '#6b4529', plank: '#b07a45',
    dots: ['#ff5252', '#ffd23f', '#ffffff'],
  },
  cave: {
    key: 'cave', skyTop: '#2b2147', skyBottom: '#56427f', far: '#3d3163', mid: '#4b3c78', near: '#5c4a8f',
    grass: '#b39ddb', grassDark: '#7e57c2', dirt: '#6d5a8a', dirtDark: '#4a3b63', plank: '#9e86c9', dots: ['#7fdbff', '#ff9ecf'], dark: true,
  },
  ice: {
    key: 'ice', skyTop: '#9fd8ff', skyBottom: '#f0fbff', far: '#d6effa', mid: '#bfe3f5', near: '#e8f7ff',
    grass: '#ffffff', grassDark: '#cfe9f7', dirt: '#8ec5e6', dirtDark: '#5e9fc7', plank: '#c7e7ff', dots: ['#ffffff', '#bde0fe'],
  },
  castle: {
    key: 'castle', skyTop: '#241a4d', skyBottom: '#7b5ea7', far: '#4a3a7a', mid: '#3c2f66', near: '#5a4a8a',
    grass: '#a8a3c7', grassDark: '#77719c', dirt: '#8a84ab', dirtDark: '#5e5880', plank: '#b5835a', dots: [], dark: true,
  },
};
NEW_THEMES.forest.midStyle = 'pines';
NEW_THEMES.cave.midStyle = 'crystals';
NEW_THEMES.ice.midStyle = 'snowpines';
NEW_THEMES.castle.midStyle = 'towers';
Object.assign(THEMES, NEW_THEMES);

/** ozdoby zależne od motywu: [klucz tekstury, kolor zabarwienia] */
export const DECOR: Record<string, Record<string, [string, number?]>> = {
  meadow: { flower: ['flower'], flower2: ['flower2'], bush: ['bush'], tree: ['tree'], fence: ['fence'] },
  forest: { flower: ['mushroom'], flower2: ['flower'], bush: ['bush', 0x8fd18f], tree: ['pine'], fence: ['fence', 0xd7b98e] },
  cave: { flower: ['crystal'], flower2: ['crystal', 0x9be7ff], bush: ['rock'], tree: ['crystal_big'], fence: ['rock', 0xc9b8ff] },
  ice: { flower: ['crystal', 0xd8f3ff], flower2: ['snowman'], bush: ['bush', 0xe3f6ff], tree: ['snowpine'], fence: ['fence', 0xd6eefc] },
  castle: { flower: ['torch'], flower2: ['torch'], bush: ['rock', 0xb8b0d8], tree: ['banner'], fence: ['fence', 0x9b93c4] },
};

// ---------------- wrogowie ----------------
function drawHedgehog(c: Ctx, f: number) {
  // 96x72; kolce na grzbiecie
  const s = f === 1 ? 3 : 0;
  c.fillStyle = '#8d5a3b';
  c.strokeStyle = OL;
  c.lineWidth = 4;
  c.beginPath();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    const r = i % 2 ? 30 : 42;
    c.lineTo(42 + Math.cos(a) * r, 52 + Math.sin(a) * r);
  }
  c.closePath();
  c.fill();
  c.stroke();
  ell(c, 44, 50, 30, 18, '#b07a52', false);
  // pyszczek
  ell(c, 72 + s, 50, 18, 14, '#f3d2a8', true, 4);
  ell(c, 88 + s, 46, 5, 4, '#2b2b3b', false);
  ell(c, 72 + s, 44, 4.5, 4.5, '#fff', true, 2.5);
  ell(c, 73 + s, 45, 2.5, 2.5, '#111', false);
  c.strokeStyle = OL;
  c.lineWidth = 3;
  c.beginPath();
  c.arc(78 + s, 54, 4, 0.2, Math.PI - 0.2);
  c.stroke();
  for (const x of [28, 54]) limb(c, x, 64, x + (f ? 4 : -4), 70, 6, '#f3d2a8');
}

function drawBat(c: Ctx, f: number) {
  // 88x64
  const up = f === 1;
  c.fillStyle = '#7e57c2';
  c.strokeStyle = OL;
  c.lineWidth = 4;
  for (const sgn of [-1, 1]) {
    c.beginPath();
    c.moveTo(44, 34);
    c.quadraticCurveTo(44 + sgn * 20, up ? 2 : 20, 44 + sgn * 42, up ? 8 : 40);
    c.quadraticCurveTo(44 + sgn * 30, up ? 20 : 34, 44 + sgn * 26, up ? 28 : 46);
    c.quadraticCurveTo(44 + sgn * 18, 36, 44 + sgn * 10, 44);
    c.closePath();
    c.fill();
    c.stroke();
  }
  ell(c, 44, 38, 16, 15, '#9575cd', true, 4);
  c.fillStyle = '#9575cd';
  c.beginPath();
  c.moveTo(32, 30);
  c.lineTo(34, 16);
  c.lineTo(40, 26);
  c.moveTo(56, 30);
  c.lineTo(54, 16);
  c.lineTo(48, 26);
  c.fill();
  ell(c, 38, 36, 5, 5, '#fff', true, 2.5);
  ell(c, 50, 36, 5, 5, '#fff', true, 2.5);
  ell(c, 39, 37, 2.5, 2.5, '#111', false);
  ell(c, 51, 37, 2.5, 2.5, '#111', false);
  c.strokeStyle = OL;
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(44, 43, 4, 0.2, Math.PI - 0.2);
  c.stroke();
}

function drawPenguin(c: Ctx, f: number) {
  // 80x80
  const w = f === 1 ? 3 : -3;
  ell(c, 40, 46, 26, 30, '#2b2d42');
  ell(c, 44, 52, 17, 22, '#ffffff', false);
  limb(c, 16, 44, 10, 58 + w, 8, '#2b2d42');
  limb(c, 64, 44, 70, 58 - w, 8, '#2b2d42');
  ell(c, 32 + w, 76, 9, 4, '#ff9f1c', true, 3);
  ell(c, 50 - w, 76, 9, 4, '#ff9f1c', true, 3);
  ell(c, 40, 30, 5, 5, '#fff', true, 2);
  ell(c, 54, 30, 5, 5, '#fff', true, 2);
  ell(c, 41, 31, 2.5, 2.5, '#111', false);
  ell(c, 55, 31, 2.5, 2.5, '#111', false);
  c.fillStyle = '#ff9f1c';
  c.strokeStyle = OL;
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(44, 36);
  c.lineTo(62, 39);
  c.lineTo(44, 43);
  c.closePath();
  c.fill();
  c.stroke();
  // szalik
  c.fillStyle = '#e63946';
  rrect(c, 20, 40, 40, 7, 3);
  c.fill();
}

function drawSpark(c: Ctx, f: number) {
  // 56x56 – wesoła iskierka
  const g = c.createRadialGradient(28, 30, 2, 28, 30, 26);
  g.addColorStop(0, '#fff7c2');
  g.addColorStop(0.5, '#ffb703');
  g.addColorStop(1, '#fb5607');
  c.fillStyle = g;
  c.strokeStyle = OL;
  c.lineWidth = 3.5;
  c.beginPath();
  const k = f ? 4 : 0;
  c.moveTo(28, 4 + k);
  c.quadraticCurveTo(42, 18, 46, 34);
  c.quadraticCurveTo(46, 52, 28, 52);
  c.quadraticCurveTo(10, 52, 10, 34);
  c.quadraticCurveTo(14, 18, 28, 4 + k);
  c.closePath();
  c.fill();
  c.stroke();
  ell(c, 22, 34, 3.5, 4.5, '#3d2414', false);
  ell(c, 34, 34, 3.5, 4.5, '#3d2414', false);
  c.strokeStyle = OL;
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(28, 40, 4, 0.2, Math.PI - 0.2);
  c.stroke();
}

// ---------------- bossowie (240x200, klatki: 0 zwykły, 1 atak, 2 oszołomiony) ----------------
function dizzyEyes(c: Ctx, pts: [number, number][], r = 14) {
  for (const [x, y] of pts) {
    ell(c, x, y, r, r, '#fff', true, 4);
    c.strokeStyle = '#6a2c91';
    c.lineWidth = 3;
    c.beginPath();
    for (let a = 0; a < Math.PI * 4; a += 0.3) c.lineTo(x + Math.cos(a) * a * (r / 14), y + Math.sin(a) * a * (r / 14));
    c.stroke();
  }
}

function drawOwl(c: Ctx, f: number) {
  const cx = 120;
  // skrzydła
  const up = f === 1;
  for (const sgn of [-1, 1]) {
    c.save();
    c.translate(cx + sgn * 62, up ? 70 : 110);
    c.rotate(sgn * (up ? -0.9 : 0.25));
    ell(c, 0, 0, 26, 52, '#8d6e63', true, 5);
    for (let i = 0; i < 3; i++) {
      c.strokeStyle = '#6d4c41';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(0, 10 + i * 12, 14, 0.3, Math.PI - 0.3);
      c.stroke();
    }
    c.restore();
  }
  const g = c.createRadialGradient(cx - 20, 80, 10, cx, 110, 80);
  g.addColorStop(0, '#bcaaa4');
  g.addColorStop(1, '#8d6e63');
  ell(c, cx, 112, 66, 76, g, true, 5);
  ell(c, cx, 132, 42, 48, '#f5e6d3', false);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      c.strokeStyle = '#c9a98a';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(cx - 26 + j * 22, 112 + i * 18);
      c.lineTo(cx - 20 + j * 22, 118 + i * 18);
      c.lineTo(cx - 14 + j * 22, 112 + i * 18);
      c.stroke();
    }
  // uszy-pióra
  c.fillStyle = '#6d4c41';
  c.strokeStyle = OL;
  c.lineWidth = 4;
  for (const sgn of [-1, 1]) {
    c.beginPath();
    c.moveTo(cx + sgn * 30, 50);
    c.lineTo(cx + sgn * 52, 26);
    c.lineTo(cx + sgn * 50, 58);
    c.closePath();
    c.fill();
    c.stroke();
  }
  if (f === 2) dizzyEyes(c, [[cx - 26, 82], [cx + 26, 82]], 20);
  else {
    for (const sgn of [-1, 1]) {
      ell(c, cx + sgn * 26, 82, 24, 24, '#ffb703', true, 4);
      ell(c, cx + sgn * 26, 82, 18, 18, '#fff', false);
      ell(c, cx + sgn * 24, 84, 10, 10, '#2b1a10', false);
      shine(c, cx + sgn * 22, 78, 4, 3, 0.95);
    }
    // groźne (śmieszne) brwi
    c.strokeStyle = OL;
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(cx - 48, 54);
    c.lineTo(cx - 10, 64);
    c.moveTo(cx + 48, 54);
    c.lineTo(cx + 10, 64);
    c.stroke();
  }
  c.fillStyle = '#ff9f1c';
  c.strokeStyle = OL;
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(cx - 10, 98);
  c.lineTo(cx + 10, 98);
  c.lineTo(cx, 116);
  c.closePath();
  c.fill();
  c.stroke();
  for (const sgn of [-1, 1]) limb(c, cx + sgn * 20, 182, cx + sgn * 26, 194, 8, '#ff9f1c');
}

function drawMole(c: Ctx, f: number) {
  const cx = 120;
  const g = c.createRadialGradient(cx - 20, 90, 10, cx, 120, 90);
  g.addColorStop(0, '#8d7b75');
  g.addColorStop(1, '#5d4b45');
  ell(c, cx, 125, 78, 68, g, true, 5);
  ell(c, cx, 145, 46, 36, '#a1887f', false);
  // łapy z pazurkami
  const py = f === 1 ? 60 : 150;
  for (const sgn of [-1, 1]) {
    ell(c, cx + sgn * 80, py, 28, 22, '#ffab91', true, 4);
    for (let k = -1; k <= 1; k++) {
      c.fillStyle = '#fff8e1';
      c.strokeStyle = OL;
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(cx + sgn * 92 + k * 8, py - 10);
      c.lineTo(cx + sgn * 108 + k * 6, py - 24 - Math.abs(k) * -4);
      c.lineTo(cx + sgn * 96 + k * 8, py - 2);
      c.closePath();
      c.fill();
      c.stroke();
    }
  }
  // nos
  ell(c, cx, 110, 24, 18, '#ff6f91', true, 4);
  shine(c, cx - 8, 104, 7, 4, 0.7);
  if (f === 2) dizzyEyes(c, [[cx - 34, 84], [cx + 34, 84]], 12);
  else {
    // okulary przeciwsłoneczne – kret nie lubi słońca
    c.fillStyle = '#1b1b2f';
    c.strokeStyle = OL;
    c.lineWidth = 4;
    rrect(c, cx - 56, 72, 40, 22, 9);
    c.fill();
    c.stroke();
    rrect(c, cx + 16, 72, 40, 22, 9);
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(cx - 16, 80);
    c.lineTo(cx + 16, 80);
    c.stroke();
    c.fillStyle = 'rgba(120,200,255,0.8)';
    c.fillRect(cx - 50, 76, 10, 4);
    c.fillRect(cx + 22, 76, 10, 4);
  }
  c.strokeStyle = OL;
  c.lineWidth = 4;
  c.beginPath();
  c.arc(cx, 136, 12, 0.2, Math.PI - 0.2);
  c.stroke();
  // kask górnika
  c.fillStyle = '#ffd23f';
  c.beginPath();
  c.arc(cx, 66, 44, Math.PI, 0);
  c.closePath();
  c.fill();
  c.stroke();
  ell(c, cx, 40, 9, 9, '#fff3a0', true, 3);
}

function drawPenguinBoss(c: Ctx, f: number) {
  const cx = 120;
  if (f === 1) {
    // ślizg na brzuszku
    ell(c, cx, 140, 100, 44, '#2b2d42', true, 5);
    ell(c, cx + 6, 156, 76, 26, '#ffffff', false);
    ell(c, cx + 70, 124, 7, 7, '#fff', true, 3);
    ell(c, cx + 72, 125, 3.5, 3.5, '#111', false);
    c.fillStyle = '#ff9f1c';
    c.strokeStyle = OL;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(cx + 92, 128);
    c.lineTo(cx + 122, 136);
    c.lineTo(cx + 92, 144);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#e63946';
    rrect(c, cx + 30, 112, 22, 50, 6);
    c.fill();
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = 'rgba(255,255,255,0.8)';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(cx - 140 + i * 12, 120 + i * 10);
      c.lineTo(cx - 110 + i * 12, 120 + i * 10);
      c.stroke();
    }
    return;
  }
  ell(c, cx, 115, 64, 78, '#2b2d42', true, 5);
  ell(c, cx + 8, 130, 42, 58, '#ffffff', false);
  for (const sgn of [-1, 1]) {
    c.save();
    c.translate(cx + sgn * 62, 110);
    c.rotate(sgn * 0.4);
    ell(c, 0, 0, 14, 42, '#2b2d42', true, 4);
    c.restore();
  }
  ell(c, cx - 24, 192, 22, 8, '#ff9f1c', true, 4);
  ell(c, cx + 28, 192, 22, 8, '#ff9f1c', true, 4);
  if (f === 2) dizzyEyes(c, [[cx - 4, 70], [cx + 34, 70]], 13);
  else {
    ell(c, cx - 2, 70, 12, 12, '#fff', true, 3);
    ell(c, cx + 34, 68, 12, 12, '#fff', true, 3);
    ell(c, cx + 2, 72, 6, 6, '#111', false);
    ell(c, cx + 38, 70, 6, 6, '#111', false);
    c.strokeStyle = OL;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(cx - 16, 52);
    c.lineTo(cx + 8, 58);
    c.moveTo(cx + 48, 50);
    c.lineTo(cx + 26, 56);
    c.stroke();
  }
  c.fillStyle = '#ff9f1c';
  c.strokeStyle = OL;
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(cx + 6, 84);
  c.lineTo(cx + 44, 92);
  c.lineTo(cx + 6, 100);
  c.closePath();
  c.fill();
  c.stroke();
  // szalik i czapka-korona szefa
  c.fillStyle = '#e63946';
  rrect(c, cx - 50, 100, 100, 16, 7);
  c.fill();
  c.stroke();
  rrect(c, cx - 50, 108, 18, 44, 6);
  c.fill();
  c.stroke();
  star(c, cx + 8, 34, 16, 7, '#ffd23f', 4);
}

function drawDragon(c: Ctx, f: number) {
  const cx = 116;
  const up = f === 1;
  // ogon
  limb(c, cx - 50, 150, cx - 100, 170, 22, '#7ed957');
  c.fillStyle = '#ff8fab';
  c.strokeStyle = OL;
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(cx - 110, 160);
  c.lineTo(cx - 128, 172);
  c.lineTo(cx - 106, 182);
  c.closePath();
  c.fill();
  c.stroke();
  // skrzydła
  c.fillStyle = '#b388ff';
  c.beginPath();
  c.moveTo(cx - 20, 90);
  c.quadraticCurveTo(cx - 70, up ? 0 : 50, cx - 100, up ? 10 : 80);
  c.quadraticCurveTo(cx - 70, up ? 60 : 100, cx - 30, 120);
  c.closePath();
  c.fill();
  c.stroke();
  // brzuszek
  const g = c.createRadialGradient(cx - 10, 100, 10, cx, 130, 80);
  g.addColorStop(0, '#b8f07a');
  g.addColorStop(1, '#5cb85c');
  ell(c, cx, 135, 62, 56, g, true, 5);
  ell(c, cx + 10, 148, 38, 36, '#fff3a0', false);
  for (let i = 0; i < 3; i++) {
    c.strokeStyle = '#e8c547';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(cx - 20, 132 + i * 14);
    c.lineTo(cx + 40, 132 + i * 14);
    c.stroke();
  }
  // głowa
  ell(c, cx + 50, 72, 48, 42, g);
  ell(c, cx + 88, 86, 22, 18, '#9be27a', true, 4);
  ell(c, cx + 98, 80, 3.5, 3, OL, false);
  // różki
  c.fillStyle = '#fff3a0';
  for (const dx of [20, 52]) {
    c.beginPath();
    c.moveTo(cx + dx, 36);
    c.lineTo(cx + dx + 8, 10);
    c.lineTo(cx + dx + 16, 38);
    c.closePath();
    c.fill();
    c.stroke();
  }
  if (f === 2) dizzyEyes(c, [[cx + 40, 64], [cx + 70, 62]], 11);
  else {
    ell(c, cx + 42, 64, 12, 13, '#fff', true, 3.5);
    ell(c, cx + 70, 62, 11, 12, '#fff', true, 3.5);
    ell(c, cx + 46, 66, 6, 7, '#2b1a10', false);
    ell(c, cx + 74, 64, 6, 7, '#2b1a10', false);
    shine(c, cx + 44, 62, 2.5, 2, 0.95);
  }
  c.strokeStyle = OL;
  c.lineWidth = 3.5;
  c.beginPath();
  c.arc(cx + 80, 96, 8, 0.2, Math.PI - 0.4);
  c.stroke();
  c.fillStyle = 'rgba(255,120,150,0.45)';
  c.beginPath();
  c.ellipse(cx + 30, 86, 8, 5, 0, 0, Math.PI * 2);
  c.fill();
  for (const dx of [-30, 20]) limb(c, cx + dx, 180, cx + dx, 194, 14, '#5cb85c');
}

// ---------------- ozdoby i inne ----------------
function drawMushroom(c: Ctx) {
  limb(c, 16, 30, 16, 46, 8, '#fff3e0');
  c.fillStyle = '#e63946';
  c.strokeStyle = OL;
  c.lineWidth = 3;
  c.beginPath();
  c.arc(16, 30, 15, Math.PI, 0);
  c.closePath();
  c.fill();
  c.stroke();
  for (const [x, y] of [[10, 24], [20, 20], [22, 28]] as const) ell(c, x, y, 2.5, 2.5, '#fff', false);
}

function drawCrystal(c: Ctx, big: boolean) {
  const s = big ? 2 : 1;
  const cols = ['#b388ff', '#7fdbff', '#ff9ecf'];
  for (let k = 0; k < 3; k++) {
    const x = (10 + k * 10) * s;
    const h = (24 + (k % 2) * 14) * s;
    const base = 48 * s;
    c.fillStyle = cols[k];
    c.strokeStyle = OL;
    c.lineWidth = 2.5 * s;
    c.beginPath();
    c.moveTo(x - 6 * s, base);
    c.lineTo(x - 5 * s, base - h);
    c.lineTo(x, base - h - 8 * s);
    c.lineTo(x + 5 * s, base - h);
    c.lineTo(x + 6 * s, base);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.fillRect(x - 3 * s, base - h + 2 * s, 2 * s, h - 6 * s);
  }
}

export function makeExtraTextures(scene: Phaser.Scene) {
  for (const th of Object.values(NEW_THEMES)) makeThemeTextures(scene, th);
  sheet(scene, 'hedgehog', 96, 72, 2, (c, i) => drawHedgehog(c, i));
  sheet(scene, 'bat', 88, 64, 2, (c, i) => drawBat(c, i));
  sheet(scene, 'penguin', 80, 80, 2, (c, i) => drawPenguin(c, i));
  sheet(scene, 'spark', 56, 56, 2, (c, i) => drawSpark(c, i));
  sheet(scene, 'boss_owl', 240, 200, 3, (c, i) => drawOwl(c, i));
  sheet(scene, 'boss_mole', 240, 200, 3, (c, i) => drawMole(c, i));
  sheet(scene, 'boss_penguin', 240, 200, 3, (c, i) => drawPenguinBoss(c, i));
  sheet(scene, 'boss_dragon', 240, 200, 3, (c, i) => drawDragon(c, i));
  canvasTex(scene, 'snowball', 40, 40, (c) => {
    ell(c, 20, 20, 15, 15, '#ffffff', true, 3.5);
    shine(c, 15, 14, 5, 3, 0.9);
    ell(c, 24, 25, 4, 3, '#d6eefc', false);
  });
  canvasTex(scene, 'bubble', 52, 52, (c) => {
    ell(c, 26, 26, 21, 21, 'rgba(155,231,255,0.45)', false);
    c.strokeStyle = '#4ea8de';
    c.lineWidth = 3.5;
    c.beginPath();
    c.arc(26, 26, 21, 0, Math.PI * 2);
    c.stroke();
    shine(c, 18, 17, 7, 4, 0.9);
  });
  canvasTex(scene, 'mushroom', 32, 48, drawMushroom);
  canvasTex(scene, 'crystal', 40, 48, (c) => drawCrystal(c, false));
  canvasTex(scene, 'crystal_big', 80, 96, (c) => drawCrystal(c, true));
  canvasTex(scene, 'rock', 96, 52, (c) => {
    ell(c, 40, 34, 34, 18, '#9e9ab8', true, 4);
    ell(c, 70, 38, 20, 13, '#b8b4d0', true, 4);
    shine(c, 30, 26, 10, 4, 0.4);
  });
  canvasTex(scene, 'pine', 140, 240, (c) => {
    c.fillStyle = '#6d4c33';
    c.strokeStyle = OL;
    c.lineWidth = 5;
    c.fillRect(60, 180, 20, 58);
    c.strokeRect(60, 180, 20, 58);
    for (let k = 0; k < 4; k++) {
      c.fillStyle = k % 2 ? '#2e9e5b' : '#38b26a';
      c.beginPath();
      c.moveTo(10 + k * 9, 196 - k * 44);
      c.lineTo(130 - k * 9, 196 - k * 44);
      c.lineTo(70, 120 - k * 44);
      c.closePath();
      c.fill();
      c.stroke();
    }
    shine(c, 56, 60, 10, 5, 0.3);
  });
  canvasTex(scene, 'snowpine', 140, 240, (c) => {
    c.fillStyle = '#6d4c33';
    c.strokeStyle = OL;
    c.lineWidth = 5;
    c.fillRect(60, 180, 20, 58);
    c.strokeRect(60, 180, 20, 58);
    for (let k = 0; k < 4; k++) {
      c.fillStyle = '#3f8f6a';
      c.beginPath();
      c.moveTo(10 + k * 9, 196 - k * 44);
      c.lineTo(130 - k * 9, 196 - k * 44);
      c.lineTo(70, 120 - k * 44);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(42 + k * 4, 156 - k * 44);
      c.lineTo(98 - k * 4, 156 - k * 44);
      c.lineTo(70, 122 - k * 44);
      c.closePath();
      c.fill();
    }
  });
  canvasTex(scene, 'snowman', 48, 64, (c) => {
    ell(c, 24, 46, 17, 16, '#fff', true, 3);
    ell(c, 24, 22, 12, 12, '#fff', true, 3);
    ell(c, 20, 20, 2, 2, OL, false);
    ell(c, 28, 20, 2, 2, OL, false);
    c.fillStyle = '#ff9f1c';
    c.beginPath();
    c.moveTo(24, 24);
    c.lineTo(36, 26);
    c.lineTo(24, 28);
    c.fill();
    c.fillStyle = '#e63946';
    c.fillRect(12, 31, 24, 5);
  });
  canvasTex(scene, 'torch', 32, 64, (c) => {
    limb(c, 16, 28, 16, 62, 6, '#8d5524');
    const g = c.createRadialGradient(16, 18, 1, 16, 18, 14);
    g.addColorStop(0, '#fff7c2');
    g.addColorStop(1, '#fb5607');
    c.fillStyle = g;
    c.strokeStyle = OL;
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(16, 2);
    c.quadraticCurveTo(28, 16, 24, 26);
    c.quadraticCurveTo(16, 32, 8, 26);
    c.quadraticCurveTo(4, 16, 16, 2);
    c.closePath();
    c.fill();
    c.stroke();
  });
  canvasTex(scene, 'banner', 80, 200, (c) => {
    limb(c, 40, 10, 40, 198, 6, '#6d4c41');
    c.fillStyle = '#e63946';
    c.strokeStyle = OL;
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(14, 20);
    c.lineTo(66, 20);
    c.lineTo(66, 100);
    c.lineTo(40, 86);
    c.lineTo(14, 100);
    c.closePath();
    c.fill();
    c.stroke();
    star(c, 40, 52, 14, 6, '#ffd23f', 3);
  });
  // kruszące się deski
  canvasTex(scene, 'crumble', 48, 22, (c) => {
    c.fillStyle = '#c9a26b';
    c.strokeStyle = OL;
    c.lineWidth = 3;
    rrect(c, 0, 2, 48, 18, 4);
    c.fill();
    c.stroke();
    c.strokeStyle = '#7a5530';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(12, 4);
    c.lineTo(18, 12);
    c.lineTo(14, 19);
    c.moveTo(34, 4);
    c.lineTo(30, 11);
    c.lineTo(36, 19);
    c.stroke();
  });
  // trampolina
  sheet(scene, 'spring', 48, 48, 2, (c, i) => {
    const top = i ? 30 : 16;
    c.strokeStyle = '#9e9e9e';
    c.lineWidth = 4;
    c.beginPath();
    for (let y = 44; y > top + 6; y -= 6) {
      c.lineTo(14, y);
      c.lineTo(34, y - 3);
    }
    c.stroke();
    c.fillStyle = '#ff4d6d';
    c.strokeStyle = OL;
    c.lineWidth = 3;
    rrect(c, 4, top, 40, 10, 5);
    c.fill();
    c.stroke();
    rrect(c, 8, 42, 32, 6, 3);
    c.fillStyle = '#6d6d6d';
    c.fill();
    c.stroke();
  });
}
