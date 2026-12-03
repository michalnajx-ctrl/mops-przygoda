import Phaser from 'phaser';
import { computeGameWidth, GAME_H, PHYS } from './game/config';
import { BootScene, TitleScene, MapScene, WardrobeScene } from './scenes/MenuScenes';
import { GameScene } from './scenes/GameScene';
import { HudScene } from './scenes/HudScene';
import { Sound } from './game/audio';
import { Touch } from './game/controls';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: computeGameWidth(),
  height: GAME_H,
  backgroundColor: '#7ec8ff',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: {
    default: 'arcade',
    arcade: { gravity: { x: 0, y: PHYS.gravity }, debug: false, fps: 60, fixedStep: true },
  },
  fps: { target: 60, smoothStep: true },
  render: { antialias: true, powerPreference: 'high-performance', roundPixels: false },
  input: { activePointers: 4 },
  audio: { noAudio: true },
  banner: false,
  scene: [BootScene, TitleScene, MapScene, WardrobeScene, GameScene, HudScene],
});

// odblokowanie dźwięku przy pierwszym dotknięciu (wymóg przeglądarek/WebView)
const unlock = () => Sound.unlock();
window.addEventListener('pointerdown', unlock, { passive: true });
window.addEventListener('keydown', unlock);

// blokada menu kontekstowego / przewijania na telefonie
window.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

Object.assign(window as object, { __game: game, __touch: Touch });
