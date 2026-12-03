// Świat 2 „Las” – poziomy 4–6. Każda funkcja zwraca LevelData (patrz builder.ts).
import { Builder, LevelData } from './builder';

// ---------------- POZIOM 4: Szumiący Las (jeże, kolce, nietoperze, chmurki) ----------------
function lv4(): LevelData {
  const b = new Builder(160);
  b.ground(0, 30).ground(34, 60).ground(61, 86).ground(96, 116).ground(117, 124, 7).ground(125, 159);
  b.block(46, 47, 11, 11);
  b.decorate(41, [8, 17, 23, 58, 62, 79, 84, 108, 112, 128, 134, 154]);

  b.bones(10, 11, 4);
  b.sign(17, 'Jeż kłuje! Nie skacz na niego.\nSzczeknij HAU! – jeż zaśnie.');
  b.o('hedgehog', 24, 11);
  b.arc(21, 9, 6, 1);
  b.arc(30, 9, 5, 2); // nad dziurą

  b.o('ladybug', 40, 11, { speed: 105 });
  b.o('box', 43, 8, { content: 'heart' });
  b.o('plank', 49, 9, { len: 3 }).o('plank', 53, 7, { len: 3 });
  b.bones(49, 8, 3).bones(53, 6, 3);
  b.o('treat', 55, 4);
  b.o('checkpoint', 58, 11);

  b.sign(62, 'Kolce kłują – przeskocz je!\nNietoperza przejdź dołem albo skocz mu na głowę.');
  b.spikes(66, 67);
  b.arc(65, 10, 4, 2);
  b.spikes(73, 75);
  b.arc(72, 10, 5, 2);
  b.o('bat', 81, 9, { range: 2 });
  b.bones(80, 11, 3);

  b.sign(84, 'Wskocz na chmurkę!\nJedne jeżdżą w bok, inne w górę.');
  b.o('mover', 87, 10, { dx: 4, speed: 70 });
  b.arc(87, 8, 8, 1);
  b.o('treat', 92, 6); // nad dziurą – skok z chmurki

  b.o('snail', 101, 11).o('hedgehog', 105, 11);
  b.bones(99, 9, 3);
  b.o('checkpoint', 108, 11);
  b.o('mover', 113, 7, { dy: 3, speed: 60 });
  b.bones(118, 6, 6);
  b.o('box', 121, 3, { content: 'bones' });

  b.o('turbo', 131, 11);
  for (let y = 8; y <= 11; y++) b.o('crate', 135, y);
  b.o('treat', 137, 11);
  b.bones(138, 11, 3);
  b.o('ladybug', 143, 11, { speed: 110 });
  b.o('bat', 147, 9, { range: 2 });
  b.bones(144, 9, 3).bones(149, 11, 3);
  b.o('goal', 154, 11);
  return b.build({ index: 3, name: 'Szumiący Las', world: 1, theme: 'forest', safe: false, start: { x: 5, y: 11 }, music: 'forest' });
}

// ---------------- POZIOM 5: Grzybowa Ścieżka (więcej jeży, chmurki, półki) ----------------
function lv5(): LevelData {
  const b = new Builder(180);
  b.ground(0, 24).ground(28, 50).ground(58, 90).ground(96, 108, 8).ground(109, 140).ground(144, 179);
  b.block(34, 36, 10, 11).block(37, 39, 8, 11);
  b.block(150, 156, 6, 11);
  b.decorate(77, [8, 16, 21, 44, 60, 64, 70, 80, 88, 103, 120, 130, 146, 162, 166, 174]);

  b.sign(8, 'Pamiętaj: HAU! usypia jeże.');
  b.bones(10, 11, 4);
  b.o('hedgehog', 16, 11);
  b.o('ladybug', 21, 11, { speed: 110 });
  b.arc(24, 9, 5, 2);
  b.bones(34, 9, 3).bones(37, 7, 3);
  b.spikes(40, 42);
  b.arc(40, 8, 3, 1);
  b.o('bat', 46, 9, { range: 3 });
  b.bones(44, 11, 2);

  b.o('mover', 51, 10, { dx: 3, speed: 80 });
  b.arc(51, 8, 6, 1);
  b.o('treat', 55, 6); // skok z chmurki nad dziurą
  b.o('checkpoint', 60, 11);
  b.o('box', 64, 8, { content: 'heart' });
  b.o('hedgehog', 70, 11);
  b.spikes(74, 76);
  b.o('plank', 73, 9, { len: 5 });
  b.bones(73, 8, 5);
  b.o('hedgehog', 80, 11, { speed: 70 });
  b.o('plank', 83, 9, { len: 2 }).o('plank', 86, 7, { len: 2 });
  b.bones(83, 8, 2).bones(86, 6, 2);
  b.o('treat', 87, 4);

  b.sign(88, 'Poczekaj, aż chmurka podjedzie!');
  b.o('mover', 92, 9, { dy: 3, speed: 70 });
  b.bones(92, 7, 3);
  b.bones(98, 7, 4);
  b.o('hedgehog', 104, 7);

  b.spikes(114, 115);
  b.spikes(120, 122);
  b.arc(113, 10, 4, 2).arc(119, 10, 5, 2);
  b.o('ladybug', 126, 11, { speed: 120 });
  b.o('checkpoint', 130, 11);
  b.o('bat', 135, 8, { range: 3, speed: 100 });
  b.bones(133, 11, 3);

  b.sign(146, 'Chmurka zawiezie cię na górę!');
  b.o('mover', 147, 7, { dy: 3, speed: 70 });
  b.bones(151, 5, 4);
  b.o('treat', 155, 2); // skok z wysokiej półki
  b.o('bat', 162, 9, { range: 2, speed: 100 });
  b.o('hedgehog', 166, 11, { speed: 70 });
  b.bones(168, 9, 3);
  b.o('goal', 174, 11);
  return b.build({ index: 4, name: 'Grzybowa Ścieżka', world: 1, theme: 'forest', safe: false, start: { x: 5, y: 11 }, music: 'forest' });
}

// ---------------- POZIOM 6: Dziupla Sowy Bubu (boss: sowa) ----------------
function lv6(): LevelData {
  const W = 200;
  const b = new Builder(W);
  b.ground(0, 28).ground(32, 56).ground(66, 100).ground(106, 118, 8).ground(119, W - 1);
  b.decorate(53, [7, 14, 20, 25, 68, 72, 78, 84, 124, 128, 131, 155, 158, 189]);

  b.sign(7, 'Sowa Bubu mieszka w dziupli.\nZbieraj kości po drodze!');
  b.bones(9, 11, 3);
  b.o('bat', 14, 9, { range: 3 });
  b.o('hedgehog', 20, 11, { speed: 70 });
  b.o('ladybug', 25, 11, { speed: 120 });
  b.bones(15, 11, 3);
  b.arc(28, 9, 5, 2);

  b.spikes(37, 38);
  b.arc(36, 10, 4, 2);
  b.spikes(44, 47);
  b.o('plank', 43, 9, { len: 6 });
  b.bones(43, 8, 6);
  b.o('bat', 51, 8, { range: 2, speed: 100 });

  b.o('mover', 57, 10, { dx: 4, speed: 90 });
  b.arc(57, 8, 9, 1);

  b.o('checkpoint', 68, 11);
  b.o('box', 72, 8, { content: 'heart' });
  b.o('hedgehog', 78, 11, { speed: 70 }).o('hedgehog', 84, 11, { speed: 70 });
  b.bones(76, 9, 3).bones(82, 9, 3);
  b.o('plank', 88, 9, { len: 3 }).o('plank', 92, 7, { len: 3 });
  b.bones(88, 8, 3).bones(92, 6, 3);
  b.o('bat', 95, 3, { range: 2 });
  b.o('treat', 94, 4);

  b.o('mover', 102, 8, { dy: 3, speed: 80 });
  b.bones(107, 7, 3);
  b.spikes(111, 112);
  b.arc(110, 6, 4, 1);
  b.bones(115, 7, 3);

  b.o('checkpoint', 121, 11);
  b.o('turbo', 124, 11);
  for (let y = 8; y <= 11; y++) b.o('crate', 128, y).o('crate', 129, y);
  b.o('treat', 131, 11);
  b.bones(132, 11, 3);
  b.spikes(138, 139);
  b.arc(137, 10, 4, 2);
  b.o('ladybug', 143, 11, { speed: 120 });
  b.o('bat', 147, 9, { range: 3, speed: 100 });
  b.o('plank', 150, 9, { len: 3 });
  b.bones(150, 8, 3);
  b.o('treat', 151, 6);
  b.o('box', 153, 8, { content: 'heart' });

  b.sign(155, 'Gdy sowa zanurkuje, odskocz,\na potem skocz jej na głowę!');
  b.o('checkpoint', 158, 11);
  b.bones(159, 11, 2);
  b.o('boss', W - 11, 11);
  return b.build({
    index: 5,
    name: 'Dziupla Sowy Bubu',
    world: 1,
    theme: 'forest',
    safe: false,
    start: { x: 5, y: 11 },
    music: 'forest',
    arena: { x0: W - 36, x1: W },
    boss: 'owl',
  });
}

export const WORLD2: (() => LevelData)[] = [lv4, lv5, lv6];
