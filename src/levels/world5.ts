// Świat 5 – poziomy 13–15 („Zamek”). Każda funkcja zwraca LevelData (patrz builder.ts).
import { Builder, LevelData } from './builder';

// ---------------- POZIOM 13: Bramy Zamku (iskierki, kolce, deski nad przepaścią, chmurka nad kolcami) ----------------
function lv13(): LevelData {
  const b = new Builder(180);
  b.ground(0, 40).ground(44, 75).ground(90, 150).ground(161, 179);
  b.block(34, 36, 10, 11).block(37, 40, 8, 11); // schody do bramy
  b.block(100, 103, 9, 11); // baszta
  b.block(153, 154, 10, 14).block(157, 158, 9, 14); // filary nad fosą
  b.decorate(91, [8, 15, 24, 25, 30, 62, 66, 70, 71, 97, 106, 112, 121, 128, 133, 165, 175]);

  b.sign(8, 'Iskierka podskakuje!\nPrzebiegnij, gdy jest na dole.');
  b.bones(4, 11, 3);
  b.o('spark', 15, 11);
  b.bones(17, 11, 3);
  b.spikes(24, 25);
  b.arc(23, 10, 4, 2);
  b.o('spark', 30, 11);
  b.bones(34, 9, 3).bones(37, 7, 4);
  b.arc(41, 7, 3, 1);
  b.bones(46, 11, 3);
  b.o('bat', 52, 9, { range: 3 });
  b.o('hedgehog', 58, 11);
  b.o('box', 62, 8, { content: 'heart' });
  b.o('checkpoint', 66, 11);
  b.spikes(70, 71);
  b.arc(69, 10, 4, 2);
  b.o('plank', 78, 10, { len: 2 }).o('crumble', 82, 9, { len: 2 }).o('crumble', 86, 10, { len: 2 });
  b.bones(78, 9, 2).bones(82, 8, 2).bones(86, 9, 2);
  b.o('spark', 97, 11);
  b.bones(100, 8, 4);
  b.o('plank', 101, 7, { len: 2 });
  b.o('treat', 102, 5);
  b.o('spark', 106, 11);
  b.spikes(112, 120);
  b.o('mover', 111, 9, { dx: 6, speed: 80 });
  b.arc(112, 7, 8, 1);
  b.o('checkpoint', 128, 11);
  b.sign(130, 'Zjedz turbo i rozwal skrzynki!');
  b.o('turbo', 132, 11);
  for (let y = 8; y <= 11; y++) b.o('crate', 137, y);
  b.o('treat', 139, 11);
  b.o('hedgehog', 143, 11);
  b.bones(140, 9, 4);
  b.arc(150, 9, 4, 1);
  b.bones(153, 9, 2).bones(157, 8, 2);
  b.o('treat', 158, 6);
  b.o('spark', 166, 11);
  b.bones(168, 11, 4);
  b.o('goal', 175, 11);
  return b.build({ index: 12, name: 'Bramy Zamku', world: 4, theme: 'castle', safe: false, start: { x: 4, y: 11 }, music: 'castle' });
}

// ---------------- POZIOM 14: Wieże i Mosty (kruszące się mosty, chmurki góra–dół, iskierki między kolcami) ----------------
function lv14(): LevelData {
  const b = new Builder(200);
  b.ground(0, 20).ground(40, 70).ground(87, 120).ground(135, 170).ground(184, 199);
  b.block(17, 20, 10, 11); // schodek
  b.block(24, 27, 8, 14); // wieża A
  b.block(36, 39, 8, 14); // wieża B
  b.block(77, 79, 6, 14); // wysoka wieża między chmurkami
  b.block(123, 123, 10, 14).block(126, 126, 9, 14).block(132, 132, 8, 14); // wąskie filary
  b.block(189, 191, 10, 11);
  b.decorate(131, [6, 45, 48, 52, 53, 62, 66, 92, 95, 96, 99, 102, 103, 108, 140, 145, 152, 162, 195]);

  b.bones(6, 11, 4);
  b.o('bat', 14, 8, { range: 2 });
  b.bones(19, 9, 2);
  b.bones(24, 7, 4);
  b.sign(25, 'Most się kruszy –\nbiegnij szybko na drugą wieżę!');
  b.o('crumble', 29, 8, { len: 2 }).o('crumble', 32, 8, { len: 2 });
  b.bones(29, 7, 2).bones(32, 7, 2).bones(36, 7, 4);
  b.o('spark', 45, 11).o('spark', 48, 11);
  b.spikes(52, 53);
  b.arc(51, 10, 4, 2);
  b.o('bat', 58, 9, { range: 3 });
  b.o('box', 62, 8, { content: 'heart' });
  b.o('checkpoint', 66, 11);
  b.o('mover', 72, 6, { dy: 4, speed: 70 });
  b.bones(77, 5, 3);
  b.o('mover', 82, 6, { dy: 4, speed: 80 });
  b.bones(72, 5, 3).bones(82, 5, 3);
  b.o('hedgehog', 92, 11);
  b.spikes(95, 96);
  b.o('spark', 99, 11);
  b.spikes(102, 103);
  b.bones(89, 11, 2);
  b.arc(97, 9, 6, 1);
  b.o('spring', 108, 11);
  b.o('plank', 107, 8, { len: 4 });
  b.bones(107, 7, 2);
  b.o('treat', 110, 5);
  b.bones(113, 11, 3);
  b.bones(123, 9, 1).bones(126, 8, 1).bones(132, 7, 1);
  b.o('crumble', 128, 9, { len: 2 });
  b.bones(128, 8, 2);
  b.o('checkpoint', 140, 11);
  b.o('box', 145, 8, { content: 'heart' });
  b.o('bat', 148, 9, { range: 3 }).o('bat', 160, 8, { range: 3 });
  b.o('spark', 152, 11).o('spark', 162, 11);
  b.o('plank', 150, 9, { len: 3 });
  b.bones(150, 8, 2);
  b.o('treat', 151, 6);
  b.bones(155, 11, 2).bones(165, 11, 1);
  b.o('plank', 173, 10, { len: 2 });
  b.o('mover', 176, 10, { dx: 3, speed: 100 });
  b.bones(173, 9, 2).bones(177, 8, 3);
  b.bones(189, 9, 3);
  b.o('treat', 190, 7);
  b.o('goal', 196, 11);
  return b.build({ index: 13, name: 'Wieże i Mosty', world: 4, theme: 'castle', safe: false, start: { x: 4, y: 11 }, music: 'castle' });
}

// ---------------- POZIOM 15: Smok Kluseczek (finał: wszystko naraz + boss) ----------------
function lv15(): LevelData {
  const W = 190;
  const b = new Builder(W);
  b.ground(0, 16).ground(31, 60).ground(80, 110).ground(124, W - 1);
  b.block(23, 23, 9, 14); // wąski filar
  b.block(70, 72, 8, 14); // wieża między chmurkami
  b.block(113, 113, 10, 14).block(120, 120, 8, 14); // filary nad fosą
  b.block(146, 146, 11, 11); // próg – jeż zawraca przed areną
  b.decorate(151, [13, 36, 37, 40, 43, 44, 46, 55, 58, 86, 92, 96, 100, 101, 131, 136, 141, 149, 151, W - 11]);

  b.bones(5, 11, 4);
  b.o('spark', 13, 11);
  b.o('crumble', 19, 10, { len: 2 });
  b.o('crumble', 26, 9, { len: 2 });
  b.bones(19, 9, 2).bones(23, 8, 1).bones(26, 8, 2);
  b.arc(28, 8, 3, 1);
  b.spikes(36, 37);
  b.o('spark', 40, 11);
  b.spikes(43, 44);
  b.arc(35, 10, 4, 2).arc(42, 10, 4, 2);
  b.o('box', 47, 8, { content: 'heart' });
  b.o('bat', 50, 8, { range: 3 });
  b.o('hedgehog', 55, 11);
  b.o('checkpoint', 58, 11);
  b.o('mover', 62, 10, { dx: 4, speed: 90 });
  b.arc(62, 8, 7, 1);
  b.bones(70, 7, 3);
  b.o('mover', 75, 5, { dy: 5, speed: 80 });
  b.bones(75, 4, 3);
  b.o('spring', 86, 11);
  b.o('plank', 85, 8, { len: 4 });
  b.bones(85, 7, 3);
  b.o('treat', 87, 5);
  b.o('spark', 92, 11).o('spark', 96, 11);
  b.spikes(100, 101);
  b.arc(99, 10, 4, 2);
  b.o('bat', 105, 9, { range: 3 });
  b.bones(103, 11, 3);
  b.bones(113, 9, 1);
  b.o('crumble', 116, 8, { len: 2 });
  b.bones(116, 7, 2).bones(120, 7, 1);
  b.o('treat', 118, 5);
  b.bones(127, 11, 3);
  b.o('box', 131, 8, { content: 'heart' });
  b.o('plank', 134, 9, { len: 3 });
  b.bones(134, 8, 3);
  b.o('treat', 135, 6);
  b.o('hedgehog', 138, 11);
  b.o('spark', 142, 11);
  b.o('checkpoint', 149, 11);
  b.sign(151, 'Uważaj na bańki! Gdy smok spadnie,\nprzeskocz fale i skocz mu na głowę.');
  b.bones(144, 11, 2);
  b.o('boss', W - 11, 11);
  return b.build({
    index: 14,
    name: 'Smok Kluseczek',
    world: 4,
    theme: 'castle',
    safe: false,
    start: { x: 4, y: 11 },
    music: 'castle',
    arena: { x0: W - 36, x1: W },
    boss: 'dragon',
  });
}

export const WORLD5: (() => LevelData)[] = [lv13, lv14, lv15];
