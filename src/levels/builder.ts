// Wspólne typy i konstruktor poziomów. Kafelki 48 px, 15 rzędów (0 = góra, 14 = dół). Ziemia zwykle od rzędu 12.
export type ObjType =
  | 'bone' | 'treat' | 'turbo' | 'heart' | 'checkpoint' | 'goal' | 'sign'
  | 'snail' | 'ladybug' | 'bee' | 'box' | 'crate' | 'spikes' | 'plank' | 'mover' | 'boss'
  | 'hedgehog' | 'bat' | 'penguin' | 'spark' | 'crumble' | 'spring'
  | 'flower' | 'flower2' | 'bush' | 'tree' | 'fence';

export type BossKind = 'snail' | 'owl' | 'mole' | 'penguin' | 'dragon';

export interface LObj {
  t: ObjType;
  x: number;
  y: number;
  text?: string;
  len?: number;
  dx?: number;
  dy?: number;
  speed?: number;
  range?: number;
  content?: 'bones' | 'heart' | 'turbo';
}

export interface LevelData {
  index: number;
  name: string;
  world: number;
  theme: string;
  safe: boolean; // poziom nauki – bez utraty serc
  width: number;
  solid: Uint8Array; // width * 15
  objs: LObj[];
  start: { x: number; y: number };
  music: string;
  arena?: { x0: number; x1: number };
  boss?: BossKind;
}

export const ROWS = 15;

export class Builder {
  solid: Uint8Array;
  objs: LObj[] = [];
  constructor(public w: number) {
    this.solid = new Uint8Array(w * ROWS);
  }
  set(x: number, y: number, v = 1) {
    if (x < 0 || x >= this.w || y < 0 || y >= ROWS) return;
    this.solid[y * this.w + x] = v;
  }
  get(x: number, y: number) {
    if (x < 0 || x >= this.w || y < 0 || y >= ROWS) return 0;
    return this.solid[y * this.w + x];
  }
  /** ziemia od kolumny x0 do x1 (włącznie), wierzch w rzędzie top */
  ground(x0: number, x1: number, top = 12) {
    for (let x = x0; x <= x1; x++) for (let y = top; y < ROWS; y++) this.set(x, y);
    return this;
  }
  block(x0: number, x1: number, y0: number, y1: number) {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) this.set(x, y);
    return this;
  }
  o(t: ObjType, x: number, y: number, extra: Partial<LObj> = {}) {
    this.objs.push({ t, x, y, ...extra });
    return this;
  }
  bones(x: number, y: number, n: number, dx = 1, dy = 0) {
    for (let i = 0; i < n; i++) this.o('bone', x + i * dx, y + i * dy);
    return this;
  }
  arc(x: number, y: number, n: number, h = 2) {
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      this.o('bone', x + i, y - Math.round(Math.sin(t * Math.PI) * h));
    }
    return this;
  }
  /** kolce na wierzchu ziemi od x0 do x1 (rząd nad ziemią) */
  spikes(x0: number, x1: number) {
    for (let x = x0; x <= x1; x++) this.o('spikes', x, this.topAt(x) - 1);
    return this;
  }
  sign(x: number, text: string) {
    return this.o('sign', x, this.topAt(x) - 1, { text });
  }
  topAt(x: number) {
    for (let y = 0; y < ROWS; y++) if (this.get(x, y)) return y;
    return ROWS;
  }
  /** losowe ozdoby na trawie (deterministyczne) */
  decorate(seed: number, avoid: number[] = []) {
    let s = seed;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let x = 1; x < this.w - 1; x++) {
      const top = this.topAt(x);
      if (top >= ROWS || this.get(x, top - 1)) continue;
      if (avoid.some((a) => Math.abs(a - x) < 2)) continue;
      const r = rnd();
      if (r < 0.18) this.o(rnd() < 0.5 ? 'flower' : 'flower2', x, top - 1);
      else if (r < 0.24 && this.topAt(x + 1) === top && this.topAt(x + 2) === top) this.o('bush', x, top - 1);
      else if (r < 0.27 && this.topAt(x + 1) === top) this.o('fence', x, top - 1);
      else if (r < 0.3 && this.topAt(x + 1) === top && this.topAt(x - 1) === top) this.o('tree', x, top - 1);
    }
    return this;
  }
  build(meta: Omit<LevelData, 'solid' | 'objs' | 'width'>): LevelData {
    // ozdoby na początek listy, żeby rysowały się pod resztą
    const decor = this.objs.filter((o) => ['flower', 'flower2', 'bush', 'tree', 'fence'].includes(o.t));
    const rest = this.objs.filter((o) => !decor.includes(o));
    return { ...meta, width: this.w, solid: this.solid, objs: [...decor, ...rest] };
  }
}
