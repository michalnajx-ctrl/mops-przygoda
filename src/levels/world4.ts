// Świat 4 – poziomy 10–12 („Lodowa Kraina”). Każda funkcja zwraca LevelData (patrz builder.ts).
import { Builder, LevelData } from './builder';

// ---------------- POZIOM 10: Śnieżny Pagórek (śliski lód, pingwiny, trampolina, kruszące się deski) ----------------
function lv10(): LevelData {
  const b = new Builder(160);
  b.ground(0, 30).ground(34, 95).ground(99, 125).ground(129, 159);
  b.block(18, 21, 10, 11).block(22, 25, 9, 11); // śnieżny pagórek
  b.block(103, 104, 10, 11).block(108, 109, 9, 11).block(113, 114, 10, 11); // lodowe słupki na ziemi
  b.block(146, 150, 8, 11); // wysoka lodowa ściana – tylko z trampoliny
  b.decorate(41, [8, 37, 52, 54, 64, 66, 103, 108, 113, 131, 143, 155]);

  b.sign(8, 'Lód jest śliski!\nHamuj wcześniej i skacz z rozbiegu.');
  b.bones(10, 11, 3);
  b.bones(18, 9, 4).bones(22, 8, 4);
  b.arc(30, 9, 4, 2);
  b.o('box', 40, 8, { content: 'bones' });
  b.sign(37, 'Pingwin jest szybki!\nSkocz mu na głowę.');
  b.o('penguin', 47, 11);
  b.bones(43, 11, 3);
  b.sign(52, 'Trampolina wybija bardzo wysoko!');
  b.o('spring', 54, 11);
  b.o('plank', 53, 8, { len: 4 });
  b.bones(53, 7, 3);
  b.o('treat', 56, 5);
  b.arc(58, 10, 4, 2);
  b.o('checkpoint', 64, 11);
  b.o('crumble', 70, 9, { len: 2 }).o('crumble', 74, 7, { len: 2 }).o('crumble', 78, 5, { len: 2 });
  b.o('plank', 81, 4, { len: 3 });
  b.bones(70, 8, 2).bones(74, 6, 2).bones(78, 4, 2);
  b.o('treat', 82, 2);
  b.o('penguin', 87, 11).o('penguin', 93, 11);
  b.bones(84, 11, 3);
  b.arc(95, 10, 5, 2);
  b.bones(103, 9, 2).bones(108, 8, 2).bones(113, 9, 2);
  b.o('box', 118, 8, { content: 'heart' });
  b.bones(120, 11, 3);
  b.arc(125, 10, 5, 2);
  b.o('checkpoint', 131, 11);
  b.o('penguin', 138, 11);
  b.bones(134, 11, 3);
  b.o('spring', 143, 11);
  b.bones(147, 7, 3);
  b.o('treat', 148, 5);
  b.o('goal', 155, 11);
  return b.build({ index: 9, name: 'Śnieżny Pagórek', world: 3, theme: 'ice', safe: false, start: { x: 4, y: 11 }, music: 'ice' });
}

// ---------------- POZIOM 11: Ślizgawka (słupki nad przepaścią, deski nad dziurą, chmurka, turbo) ----------------
function lv11(): LevelData {
  const b = new Builder(180);
  b.ground(0, 24).ground(42, 70).ground(83, 110).ground(121, 150).ground(165, 179);
  b.block(27, 29, 10, 14).block(32, 34, 9, 14).block(37, 39, 10, 14); // słupki nad przepaścią
  b.block(154, 155, 10, 14).block(158, 158, 8, 14).block(161, 162, 9, 14); // wąskie słupki
  b.decorate(57, [8, 44, 52, 64, 66, 88, 90, 123, 140, 145, 170, 175]);

  b.sign(8, 'Rozpędź się na lodzie\ni skacz po słupkach!');
  b.bones(10, 11, 4);
  b.arc(24, 9, 4, 1);
  b.bones(27, 9, 3).bones(32, 8, 2).bones(37, 9, 3);
  b.o('penguin', 48, 11).o('penguin', 57, 11);
  b.bones(44, 11, 3);
  b.o('box', 52, 8, { content: 'bones' });
  b.bones(55, 9, 4);
  b.sign(64, 'Deski się kruszą –\nbiegnij i nie zatrzymuj się!');
  b.o('checkpoint', 66, 11);
  b.o('crumble', 73, 10, { len: 2 }).o('crumble', 77, 10, { len: 2 }).o('crumble', 80, 10, { len: 2 });
  b.bones(73, 9, 2).bones(77, 9, 2).bones(80, 9, 2);
  b.o('spring', 90, 11);
  b.o('plank', 88, 8, { len: 5 });
  b.bones(88, 7, 3);
  b.o('treat', 91, 5);
  b.o('penguin', 99, 11, { speed: 160 });
  b.o('box', 104, 8, { content: 'heart' });
  b.bones(101, 11, 4);
  b.o('mover', 112, 10, { dx: 5, speed: 80 });
  b.arc(112, 8, 8, 1);
  b.o('checkpoint', 123, 11);
  b.o('penguin', 130, 11);
  b.sign(135, 'Turbo-kiełbaska rozbija skrzynki!');
  b.o('turbo', 139, 11);
  for (let y = 8; y <= 11; y++) b.o('crate', 144, y);
  b.o('treat', 146, 11);
  b.o('penguin', 148, 11);
  b.bones(140, 11, 3);
  b.arc(150, 9, 4, 1);
  b.bones(154, 9, 2).bones(158, 7, 1).bones(161, 8, 2);
  b.o('treat', 158, 5);
  b.bones(166, 11, 5);
  b.o('goal', 175, 11);
  return b.build({ index: 10, name: 'Ślizgawka', world: 3, theme: 'ice', safe: false, start: { x: 4, y: 11 }, music: 'ice' });
}

// ---------------- POZIOM 12: Pingwin Szef (wszystko z lodu + boss) ----------------
function lv12(): LevelData {
  const W = 180;
  const b = new Builder(W);
  b.ground(0, 22).ground(33, 60).ground(76, 105).ground(120, W - 1);
  b.block(24, 28, 8, 14); // wysoka lodowa wieża nad przepaścią
  b.block(108, 108, 10, 14).block(111, 111, 9, 14).block(114, 114, 9, 14).block(117, 117, 10, 14); // wąskie słupki
  b.block(133, 133, 11, 11); // zaspa – pingwin zawraca
  b.decorate(77, [21, 44, 45, 57, 85, 95, 126, 138, 140, W - 11]);

  b.bones(6, 11, 4);
  b.o('penguin', 14, 11, { speed: 170 });
  b.o('spring', 21, 11);
  b.bones(24, 7, 5);
  b.o('treat', 27, 5);
  b.arc(29, 8, 4, 1);
  b.bones(36, 11, 4);
  b.spikes(44, 45);
  b.arc(43, 10, 4, 2);
  b.o('penguin', 52, 11, { speed: 160 });
  b.o('box', 49, 8, { content: 'bones' });
  b.o('checkpoint', 57, 11);
  b.o('crumble', 63, 10, { len: 2 });
  b.o('mover', 66, 9, { dx: 4, speed: 90 });
  b.bones(63, 9, 2);
  b.arc(66, 7, 7, 1);
  b.bones(78, 11, 3);
  b.o('penguin', 83, 11, { speed: 160 }).o('penguin', 99, 11, { speed: 160 });
  b.o('box', 85, 8, { content: 'heart' });
  b.o('spring', 95, 11);
  b.o('plank', 93, 8, { len: 4 });
  b.bones(93, 7, 4);
  b.o('treat', 95, 5);
  b.arc(105, 9, 4, 1);
  b.bones(108, 9, 1).bones(111, 8, 1).bones(114, 8, 1).bones(117, 9, 1);
  b.bones(122, 11, 3);
  b.o('penguin', 126, 11, { speed: 170 });
  b.o('plank', 128, 9, { len: 3 });
  b.o('crumble', 131, 7, { len: 2 });
  b.bones(128, 8, 3).bones(131, 6, 2);
  b.o('treat', 132, 4);
  b.o('checkpoint', 138, 11);
  b.sign(140, 'Przeskocz śnieżki, a gdy pingwin\nuderzy w ścianę – skocz mu na głowę!');
  b.bones(135, 11, 3);
  b.o('boss', W - 11, 11);
  return b.build({
    index: 11,
    name: 'Pingwin Szef',
    world: 3,
    theme: 'ice',
    safe: false,
    start: { x: 4, y: 11 },
    music: 'ice',
    arena: { x0: W - 36, x1: W },
    boss: 'penguin',
  });
}

export const WORLD4: (() => LevelData)[] = [lv10, lv11, lv12];
