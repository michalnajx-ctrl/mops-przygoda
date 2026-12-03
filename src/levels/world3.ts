// Świat 3 „Jaskinia” – poziomy 7–9. Każda funkcja zwraca LevelData (patrz builder.ts).
import { Builder, LevelData } from './builder';

// ---------------- POZIOM 7: Błyszcząca Jaskinia (iskierki, kruszące się deski, trampoliny) ----------------
function lv7(): LevelData {
  const b = new Builder(170);
  b.ground(0, 26).ground(34, 56).ground(57, 66, 8).ground(67, 95).ground(109, 169);
  b.decorate(19, [8, 16, 24, 46, 50, 53, 55, 70, 76, 82, 120, 125, 142, 162]);

  b.sign(8, 'Iskierka podskakuje w miejscu.\nPrzebiegnij pod nią, gdy jest w górze!');
  b.bones(10, 11, 3);
  b.o('spark', 16, 11);
  b.bones(19, 11, 4);
  b.sign(24, 'Ta deska się kruszy –\nnie stój na niej długo!');
  b.o('crumble', 29, 10, { len: 3 });
  b.arc(27, 8, 7, 1);

  b.spikes(40, 41);
  b.arc(39, 10, 4, 2);
  b.o('ladybug', 46, 11, { speed: 100 });
  b.o('box', 50, 8, { content: 'heart' });
  b.sign(53, 'Trampolina wybija wysoko!');
  b.o('spring', 55, 11);
  b.bones(55, 8, 1).bones(55, 6, 1);
  b.bones(58, 7, 6);
  b.o('treat', 64, 5);

  b.o('checkpoint', 70, 11);
  b.bones(72, 11, 3);
  b.o('spark', 76, 11);
  b.bones(78, 11, 3);
  b.o('spark', 82, 11);
  b.o('bat', 88, 9, { range: 3 });
  b.bones(85, 11, 6);

  b.o('crumble', 98, 10, { len: 3 }).o('crumble', 103, 10, { len: 3 });
  b.bones(98, 9, 3).bones(103, 9, 3);

  b.spikes(114, 116);
  b.arc(113, 10, 5, 2);
  b.o('checkpoint', 120, 11);
  b.o('spring', 125, 11);
  b.o('plank', 127, 8, { len: 3 });
  b.bones(127, 7, 3);
  b.o('treat', 128, 5);
  b.o('ladybug', 135, 11, { speed: 110 });
  b.bones(132, 9, 3);
  b.o('spark', 142, 11);
  b.o('plank', 147, 9, { len: 3 });
  b.o('crumble', 151, 7, { len: 2 });
  b.o('treat', 152, 4);
  b.bones(147, 8, 3);
  b.o('bat', 155, 9, { range: 2 });
  b.bones(156, 11, 3);
  b.o('goal', 162, 11);
  return b.build({ index: 6, name: 'Błyszcząca Jaskinia', world: 2, theme: 'cave', safe: false, start: { x: 5, y: 11 }, music: 'cave' });
}

// ---------------- POZIOM 8: Kryształowe Kolce (dużo kolców, szybsi wrogowie) ----------------
function lv8(): LevelData {
  const b = new Builder(190);
  b.ground(0, 22).ground(27, 59).ground(60, 66, 8).ground(75, 110).ground(122, 189);
  b.decorate(83, [8, 19, 45, 50, 52, 56, 77, 84, 88, 91, 126, 130, 153, 158, 172, 184]);

  b.sign(8, 'Kryształowe kolce kłują!\nSkacz ostrożnie.');
  b.bones(10, 11, 3);
  b.spikes(14, 15);
  b.arc(13, 10, 4, 2);
  b.o('spark', 19, 11);
  b.o('crumble', 24, 10, { len: 2 });
  b.bones(24, 9, 2);

  b.spikes(31, 33).spikes(38, 40);
  b.o('plank', 30, 9, { len: 11 });
  b.bones(30, 8, 11);
  b.o('ladybug', 45, 11, { speed: 130 });
  b.o('snail', 50, 11, { speed: 80 });
  b.o('box', 52, 8, { content: 'heart' });
  b.o('spring', 56, 11);
  b.bones(61, 7, 5);

  b.o('crumble', 68, 9, { len: 2 }).o('crumble', 72, 10, { len: 2 });
  b.bones(68, 8, 2).bones(72, 9, 2);

  b.o('checkpoint', 77, 11);
  b.o('spark', 84, 11);
  b.bones(86, 11, 1);
  b.o('spark', 88, 11).o('spark', 91, 11);
  b.bones(93, 11, 3);
  b.o('bat', 95, 9, { range: 2, speed: 110 });
  b.o('plank', 100, 9, { len: 3 });
  b.o('treat', 101, 6);
  b.spikes(104, 106);
  b.arc(103, 10, 5, 2);

  b.o('crumble', 113, 10, { len: 3 }).o('crumble', 118, 10, { len: 3 });
  b.bones(113, 9, 3).bones(118, 9, 3);

  b.o('checkpoint', 126, 11);
  b.o('spring', 130, 11);
  b.o('plank', 129, 8, { len: 3 });
  b.o('treat', 130, 5);
  b.bones(129, 7, 3);
  b.spikes(140, 142);
  b.arc(139, 10, 5, 2);
  b.o('ladybug', 147, 11, { speed: 130 });
  b.o('spark', 153, 11);
  b.o('hedgehog', 158, 11, { speed: 80 });
  b.bones(149, 11, 3);
  b.spikes(163, 164);
  b.arc(162, 10, 4, 2);
  b.o('bat', 168, 9, { range: 2, speed: 110 });
  b.sign(172, 'Turbo rozbije skrzynki!');
  b.o('turbo', 173, 11);
  for (let y = 8; y <= 11; y++) b.o('crate', 177, y);
  b.o('treat', 179, 11);
  b.bones(180, 11, 2);
  b.o('goal', 184, 11);
  return b.build({ index: 7, name: 'Kryształowe Kolce', world: 2, theme: 'cave', safe: false, start: { x: 5, y: 11 }, music: 'cave' });
}

// ---------------- POZIOM 9: Kret Wielkopazur (boss: kret) ----------------
function lv9(): LevelData {
  const W = 200;
  const b = new Builder(W);
  b.ground(0, 24).ground(32, 50).ground(51, 59, 8).ground(63, 100).ground(109, W - 1);
  b.decorate(29, [7, 14, 20, 44, 49, 66, 72, 75, 80, 85, 138, 143, 155, 158, 189]);

  b.sign(7, 'Kret Wielkopazur ryje gdzieś przed nami!');
  b.bones(9, 11, 3);
  b.o('spark', 14, 11);
  b.o('ladybug', 20, 11, { speed: 130 });
  b.bones(16, 11, 2);
  b.o('crumble', 27, 10, { len: 3 });
  b.bones(27, 9, 3);

  b.spikes(36, 38);
  b.arc(35, 10, 5, 2);
  b.o('bat', 42, 9, { range: 3, speed: 110 });
  b.o('box', 45, 8, { content: 'heart' });
  b.o('spring', 49, 11);
  b.bones(52, 7, 3);
  b.spikes(56, 56);
  b.o('treat', 56, 5); // nad kolcem na półce
  b.bones(58, 7, 2);

  b.o('checkpoint', 66, 11);
  b.o('spark', 72, 11).o('spark', 75, 11);
  b.bones(77, 11, 2);
  b.o('snail', 80, 11, { speed: 90 });
  b.o('hedgehog', 85, 11, { speed: 80 });
  b.spikes(89, 91);
  b.arc(88, 10, 5, 2);
  b.o('plank', 94, 9, { len: 3 });
  b.o('crumble', 98, 7, { len: 2 });
  b.bones(94, 8, 3);
  b.o('treat', 99, 4);

  b.o('crumble', 103, 10, { len: 3 });
  b.bones(103, 9, 3).bones(107, 9, 1);

  b.spikes(114, 115);
  b.arc(113, 10, 4, 2);
  b.o('bat', 120, 8, { range: 3, speed: 110 });
  b.o('spark', 126, 11);
  b.o('ladybug', 132, 11, { speed: 130 });
  b.bones(121, 11, 3).bones(128, 11, 3);
  b.o('turbo', 138, 11);
  for (let y = 8; y <= 11; y++) b.o('crate', 143, y);
  b.o('treat', 145, 11);
  b.bones(146, 11, 3);
  b.spikes(150, 151);
  b.arc(149, 10, 4, 2);
  b.o('box', 153, 8, { content: 'heart' });

  b.sign(155, 'Gdy ziemia drży – uciekaj!\nPotem skocz kretowi na głowę.');
  b.o('checkpoint', 158, 11);
  b.bones(159, 11, 4);
  b.o('boss', W - 11, 11);
  return b.build({
    index: 8,
    name: 'Kret Wielkopazur',
    world: 2,
    theme: 'cave',
    safe: false,
    start: { x: 5, y: 11 },
    music: 'cave',
    arena: { x0: W - 36, x1: W },
    boss: 'mole',
  });
}

export const WORLD3: (() => LevelData)[] = [lv7, lv8, lv9];
