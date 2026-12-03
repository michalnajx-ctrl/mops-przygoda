// Zapis postępu lokalnie na urządzeniu (localStorage w WebView Androida).
export interface SaveData {
  version: 1;
  unlocked: number; // indeks najwyższego odblokowanego poziomu (0..14)
  stars: number[]; // gwiazdki 0..3 dla każdego poziomu
  bestBones: number[];
  skin: string;
  music: boolean;
  sfx: boolean;
}

const KEY = 'mops-przygoda-save-v1';

function fresh(): SaveData {
  return { version: 1, unlocked: 0, stars: new Array(15).fill(0), bestBones: new Array(15).fill(0), skin: 'none', music: true, sfx: true };
}

let data: SaveData = load();

function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const d = JSON.parse(raw) as Partial<SaveData>;
    const f = fresh();
    return {
      ...f,
      ...d,
      stars: Array.from({ length: 15 }, (_, i) => Math.max(0, Math.min(3, Number(d.stars?.[i] ?? 0) || 0))),
      bestBones: Array.from({ length: 15 }, (_, i) => Number(d.bestBones?.[i] ?? 0) || 0),
      unlocked: Math.max(0, Math.min(14, Number(d.unlocked ?? 0) || 0)),
      version: 1,
    };
  } catch {
    return fresh();
  }
}

export function persist(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* brak miejsca lub zablokowane – gra działa dalej */
  }
}

export const Save = {
  get data(): SaveData {
    return data;
  },
  totalStars(): number {
    return data.stars.reduce((a, b) => a + b, 0);
  },
  completeLevel(index: number, stars: number, bones: number): { newBest: boolean } {
    const newBest = stars > data.stars[index];
    data.stars[index] = Math.max(data.stars[index], stars);
    data.bestBones[index] = Math.max(data.bestBones[index], bones);
    if (index + 1 <= 14) data.unlocked = Math.max(data.unlocked, index + 1);
    persist();
    return { newBest };
  },
  setSkin(id: string) {
    data.skin = id;
    persist();
  },
  setMusic(on: boolean) {
    data.music = on;
    persist();
  },
  setSfx(on: boolean) {
    data.sfx = on;
    persist();
  },
  reset() {
    data = fresh();
    persist();
  },
};
