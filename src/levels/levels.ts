import { Builder, LevelData } from './builder';
import { WORLD2 } from './world2';
import { WORLD3 } from './world3';
import { WORLD4 } from './world4';
import { WORLD5 } from './world5';

export * from './builder';

// ---------------- POZIOM 1: Słoneczna Łąka (nauka biegania i skakania) ----------------
function level1(): LevelData {
  const b = new Builder(122);
  b.ground(0, 29).ground(33, 53).ground(67, 80).ground(83, 95).ground(96, 121);
  b.block(19, 23, 10, 11); // stopień
  b.block(54, 55, 11, 11).block(56, 57, 10, 11).block(58, 66, 9, 11); // schody na płaskowyż
  b.block(93, 94, 10, 11);
  b.decorate(11, [6, 16, 27, 36, 41, 50, 88, 110, 112]);
  b.sign(10, 'Przesuń drążek w prawo,\nżeby biec! ➜');
  b.bones(12, 11, 5);
  b.sign(16, 'Zielony przycisk = SKOK!\nIm dłużej trzymasz, tym wyżej.');
  b.bones(19, 8, 5);
  b.sign(27, 'Przeskocz dziurkę!\nNie bój się – tu nic złego się nie stanie.');
  b.arc(29, 9, 5, 2);
  b.sign(36, 'Uderz głową w pudełko z łapką!');
  b.o('box', 38, 8, { content: 'bones' });
  b.bones(40, 11, 2);
  b.o('plank', 42, 9, { len: 4 });
  b.bones(42, 8, 4);
  b.o('treat', 44, 5);
  b.sign(48, 'Flaga z miską to punkt kontrolny.');
  b.o('checkpoint', 50, 11);
  b.bones(55, 9, 1).bones(57, 8, 1).bones(59, 7, 7);
  b.o('treat', 66, 4);
  b.bones(69, 11, 3);
  b.o('box', 73, 8, { content: 'bones' });
  b.arc(80, 10, 4, 2);
  b.bones(86, 11, 4);
  b.o('plank', 96, 7, { len: 3 });
  b.o('treat', 97, 4);
  b.bones(96, 6, 3);
  b.sign(102, 'Biegnij do budy – to meta!');
  b.bones(104, 11, 4);
  b.o('goal', 112, 11);
  return b.build({ index: 0, name: 'Słoneczna Łąka', world: 0, theme: 'meadow', safe: true, start: { x: 7, y: 11 }, music: 'meadow' });
}

// ---------------- POZIOM 2: Kwietne Wzgórza (przyjaźni wrogowie, HAU, turbo) ----------------
function level2(): LevelData {
  const b = new Builder(152);
  b.ground(0, 40).ground(44, 70).ground(71, 100).ground(104, 151);
  b.block(60, 61, 11, 11);
  b.decorate(23, [7, 14, 22, 28, 34, 46, 66, 72, 75, 80, 81, 140, 142]);
  b.sign(7, 'Ślimuś jest przyjazny, ale nie wpadaj na niego.\nSkocz mu na głowę – zniknie w chmurce!');
  b.o('snail', 14, 11);
  b.bones(11, 8, 3);
  b.sign(22, 'Pomarańczowy przycisk HAU!\nusypia wrogów obok mopsa.');
  b.o('snail', 28, 11).o('snail', 34, 11);
  b.bones(25, 11, 3).bones(31, 9, 3);
  b.o('plank', 40, 9, { len: 5 });
  b.bones(41, 8, 3);
  b.sign(46, 'Na deski wskoczysz od spodu!');
  b.o('plank', 48, 9, { len: 3 }).o('plank', 52, 7, { len: 3 }).o('plank', 56, 5, { len: 3 });
  b.bones(48, 8, 3).bones(52, 6, 3).bones(56, 4, 2);
  b.o('treat', 58, 3);
  b.o('ladybug', 64, 11);
  b.o('box', 63, 7, { content: 'heart' });
  b.o('checkpoint', 67, 11);
  b.sign(72, 'Zjedz turbo-kiełbaskę!\nTurbomops toczy się i rozbija skrzynki.');
  b.o('turbo', 75, 10);
  for (let y = 8; y <= 11; y++) b.o('crate', 80, y).o('crate', 81, y);
  b.o('treat', 84, 11);
  b.bones(85, 11, 6);
  b.o('snail', 89, 11).o('snail', 93, 11).o('ladybug', 97, 11);
  b.o('plank', 100, 9, { len: 5 });
  b.arc(100, 8, 5, 1);
  b.o('ladybug', 112, 11);
  b.o('box', 115, 8, { content: 'bones' });
  b.bones(118, 11, 4);
  b.o('plank', 122, 9, { len: 2 }).o('plank', 125, 6, { len: 2 });
  b.o('treat', 126, 3);
  b.bones(122, 8, 2).bones(125, 5, 2);
  b.o('snail', 132, 11);
  b.bones(134, 9, 4);
  b.o('goal', 142, 11);
  return b.build({ index: 1, name: 'Kwietne Wzgórza', world: 0, theme: 'meadow', safe: true, start: { x: 7, y: 11 }, music: 'meadow' });
}

// ---------------- POZIOM 3: Ogród Króla Ślimaków (pszczółki, ruchoma chmurka, boss) ----------------
function level3(): LevelData {
  const b = new Builder(188);
  b.ground(0, 24).ground(30, 56).ground(57, 75).ground(81, 110).ground(111, 151).ground(152, 187);
  b.block(48, 50, 10, 11).block(51, 53, 8, 11);
  b.block(90, 91, 10, 11);
  b.block(130, 132, 10, 11);
  b.decorate(37, [6, 16, 21, 34, 44, 62, 64, 66, 71, 98, 120, 126, 146, 148]);
  b.sign(6, 'Pszczółka lata w górę i w dół.\nSkocz na nią albo przejdź pod spodem.');
  b.o('bee', 14, 8, { range: 2 });
  b.bones(10, 11, 3);
  b.sign(21, 'Wskocz na latającą chmurkę!');
  b.o('mover', 25, 10, { dx: 3, speed: 70 });
  b.arc(25, 8, 5, 1);
  b.o('snail', 36, 11).o('ladybug', 42, 11);
  b.bones(33, 9, 3);
  b.o('bee', 46, 6, { range: 2 });
  b.bones(51, 7, 3);
  b.o('treat', 53, 4);
  b.o('checkpoint', 58, 11);
  b.sign(62, 'Turbo-kiełbaska! Rozwal skrzynki\ni potocz się przez przyjaciół.');
  b.o('turbo', 64, 10);
  for (let y = 8; y <= 11; y++) b.o('crate', 69, y);
  b.o('snail', 71, 11).o('ladybug', 74, 11);
  b.bones(70, 9, 5);
  b.o('mover', 76, 10, { dy: 0, dx: 3, speed: 80 });
  b.o('bee', 86, 7, { range: 3 });
  b.o('box', 88, 8, { content: 'bones' });
  b.o('plank', 94, 8, { len: 3 }).o('plank', 98, 6, { len: 3 });
  b.o('treat', 99, 3);
  b.bones(94, 7, 3).bones(98, 5, 3);
  b.o('ladybug', 102, 11).o('snail', 107, 11);
  b.bones(103, 9, 4);
  b.o('bee', 114, 8, { range: 2 }).o('bee', 119, 7, { range: 3 });
  b.o('checkpoint', 124, 11);
  b.o('box', 127, 8, { content: 'heart' });
  b.bones(130, 9, 3);
  b.o('snail', 136, 11).o('ladybug', 140, 11);
  b.o('treat', 141, 7);
  b.o('plank', 139, 9, { len: 4 });
  b.sign(146, 'Uwaga! Król Ślimaków!\nSkacz mu na głowę, gdy wyjdzie z muszli oszołomiony.');
  b.bones(144, 11, 3);
  b.o('boss', 177, 11);
  return b.build({
    index: 2,
    name: 'Ogród Króla Ślimaków',
    world: 0,
    theme: 'meadow',
    safe: true,
    start: { x: 7, y: 11 },
    music: 'meadow',
    arena: { x0: 152, x1: 188 },
    boss: 'snail',
  });
}

export const WORLDS = [
  { name: 'Łąka', color: 0x7ed957, dark: 0x4caf3a },
  { name: 'Las', color: 0x2e9e5b, dark: 0x1e6b3d },
  { name: 'Jaskinia', color: 0x8d7bb5, dark: 0x5e4f87 },
  { name: 'Lodowa Kraina', color: 0x9be7ff, dark: 0x4ea8de },
  { name: 'Zamek', color: 0xc77dff, dark: 0x7b2cbf },
];

export const LEVEL_NAMES = [
  'Słoneczna Łąka', 'Kwietne Wzgórza', 'Ogród Króla Ślimaków',
  'Szumiący Las', 'Grzybowa Ścieżka', 'Dziupla Sowy Bubu',
  'Błyszcząca Jaskinia', 'Kryształowe Kolce', 'Kret Wielkopazur',
  'Śnieżny Pagórek', 'Ślizgawka', 'Pingwin Szef',
  'Bramy Zamku', 'Wieże i Mosty', 'Smok Kluseczek',
];

const builders: (() => LevelData)[] = [level1, level2, level3, ...WORLD2, ...WORLD3, ...WORLD4, ...WORLD5];
export const PLAYABLE = builders.length;

export function getLevel(i: number): LevelData | null {
  const f = builders[i];
  const lv = f ? f() : null;
  // tryb testowy: ?bosstest=owl podmienia bossa w poziomie 3
  try {
    const bt = new URLSearchParams(window.location.search).get('bosstest');
    if (lv && bt && i === 2) lv.boss = bt as LevelData['boss'];
  } catch {
    /* brak window */
  }
  return lv;
}
