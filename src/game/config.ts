// Wspólne stałe gry
export const TILE = 48;
export const ROWS = 15;
export const GAME_H = ROWS * TILE; // 720

export function computeGameWidth(): number {
  const w = window.innerWidth || 1280;
  const h = window.innerHeight || 720;
  const aspect = Math.max(w, h) / Math.max(1, Math.min(w, h));
  const a = Math.min(2.4, Math.max(1.33, aspect));
  return Math.round(GAME_H * a);
}

export const PHYS = {
  gravity: 1700,
  runSpeed: 270,
  turboSpeed: 400,
  accelGround: 1600,
  accelAir: 1000,
  decelGround: 2000,
  jumpVel: 740,
  jumpCut: 0.45,
  maxFall: 900,
  coyote: 0.1,
  jumpBuffer: 0.13,
  stompBounce: 520,
};

export const FONT = "'Baloo 2', 'Arial Rounded MT Bold', 'Trebuchet MS', Roboto, 'Segoe UI', sans-serif";
export const COLORS = {
  outline: '#3d2414',
  outlineHex: 0x3d2414,
  gold: '#ffd23f',
  white: '#ffffff',
};

export function textStyle(size: number, color = '#ffffff', stroke = 6): Phaser.Types.GameObjects.Text.TextStyle {
  return {
    fontFamily: FONT,
    fontSize: `${size}px`,
    fontStyle: 'bold',
    color,
    stroke: COLORS.outline,
    strokeThickness: stroke,
    align: 'center',
    shadow: { offsetX: 0, offsetY: 3, color: 'rgba(0,0,0,0.25)', blur: 0, fill: true, stroke: true },
  };
}
