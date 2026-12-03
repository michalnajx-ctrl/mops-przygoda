// Cały dźwięk jest syntezowany w Web Audio – zero plików, działa offline.
import { Save } from './save';

type Wave = OscillatorType;

const NOTE: Record<string, number> = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
function midi(n: string): number {
  const m = /^([A-G]#?)(\d)$/.exec(n);
  if (!m) return 0;
  return 12 * (Number(m[2]) + 1) + NOTE[m[1]];
}
function hz(m: number): number {
  return 440 * Math.pow(2, (m - 69) / 12);
}

interface Song {
  bpm: number;
  melody: string; // ósemki, '.' pauza, '-' przedłużenie
  bass: string;
  chords: string[][]; // akord na takt (8 ósemek)
  drums: boolean;
  lead: Wave;
  tr?: number; // transpozycja w półtonach
}

const SONGS: Record<string, Song> = {
  cave: {
    bpm: 100,
    lead: 'triangle',
    drums: true,
    melody:
      'A4 . C5 . E5 . D5 C5 B4 . G4 . A4 - - - E4 . A4 . C5 . B4 A4 G4 - - - . . . . ' +
      'F4 . A4 . C5 . B4 A4 G4 . E4 . G4 - - - A4 . C5 . E5 . G5 F5 E5 - - - . . . .',
    bass:
      'A2 . . . E2 . . . G2 . . . E2 . . . A2 . . . E2 . . . E2 . . . E2 . . . ' +
      'F2 . . . C3 . . . G2 . . . E2 . . . A2 . . . C3 . . . A2 . . . A2 . . .',
    chords: [
      ['A3', 'C4', 'E4'], ['G3', 'B3', 'D4'], ['A3', 'C4', 'E4'], ['E3', 'G#3', 'B3'],
      ['F3', 'A3', 'C4'], ['C4', 'E4', 'G4'], ['A3', 'C4', 'E4'], ['A3', 'C4', 'E4'],
    ],
  },
  castle: {
    bpm: 140,
    lead: 'square',
    drums: true,
    melody:
      'D5 . D5 D5 F5 . A5 . G5 . F5 . E5 . D5 . C5 . C5 C5 E5 . G5 . F5 . E5 . D5 - - - ' +
      'A5 . A5 A5 G5 . F5 . E5 . F5 . G5 . A5 . F5 . E5 . D5 . C5 . D5 - - - . . . .',
    bass:
      'D3 . A2 . D3 . A2 . G2 . D3 . G2 . A2 . C3 . E3 . C3 . E3 . D3 . A2 . D3 . A2 . ' +
      'F2 . C3 . F2 . C3 . C3 . G2 . C3 . G2 . A#2 . F2 . A#2 . A2 . D3 . A2 . D3 . D3 .',
    chords: [
      ['D4', 'F4', 'A4'], ['G3', 'A#3', 'D4'], ['C4', 'E4', 'G4'], ['D4', 'F4', 'A4'],
      ['F3', 'A3', 'C4'], ['C4', 'E4', 'G4'], ['A#3', 'D4', 'F4'], ['D4', 'F4', 'A4'],
    ],
  },

  meadow: {
    bpm: 136,
    lead: 'square',
    drums: true,
    melody:
      'C5 E5 G5 E5 F5 A5 G5 - E5 G5 C6 G5 A5 - G5 - F5 E5 D5 E5 F5 G5 A5 F5 G5 - E5 - C5 - . . ' +
      'A5 G5 F5 E5 D5 - G5 - G5 F5 E5 D5 C5 - E5 - F5 A5 C6 A5 G5 E5 C5 E5 D5 - G4 - C5 - . .',
    bass:
      'C3 . G2 . C3 . G2 . F2 . C3 . F2 . C3 . D3 . A2 . D3 . A2 . G2 . D3 . G2 . B2 . ' +
      'F2 . C3 . F2 . C3 . C3 . G2 . C3 . G2 . F2 . C3 . F2 . C3 . G2 . D3 . G2 . G2 .',
    chords: [
      ['C4', 'E4', 'G4'], ['F4', 'A4', 'C5'], ['D4', 'F4', 'A4'], ['G4', 'B4', 'D5'],
      ['F4', 'A4', 'C5'], ['C4', 'E4', 'G4'], ['F4', 'A4', 'C5'], ['G4', 'B4', 'D5'],
    ],
  },
  map: {
    bpm: 112,
    lead: 'triangle',
    drums: false,
    melody:
      'G4 - C5 - E5 - D5 C5 A4 - C5 - G4 - . . F4 - A4 - C5 - B4 A4 G4 - - - . . . . ' +
      'E5 - D5 - C5 - A4 - G4 - E4 - G4 - . . F4 - G4 - A4 - B4 - C5 - - - . . . .',
    bass:
      'C3 . . . G2 . . . A2 . . . E2 . . . F2 . . . C3 . . . G2 . . . G2 . . . ' +
      'A2 . . . E2 . . . F2 . . . C3 . . . F2 . . . G2 . . . C3 . . . C3 . . .',
    chords: [
      ['C4', 'E4', 'G4'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4'],
      ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['F3', 'A3', 'C4'], ['C4', 'E4', 'G4'],
    ],
  },
  boss: {
    bpm: 156,
    lead: 'square',
    drums: true,
    melody:
      'A4 . C5 . E5 . A5 G5 F5 . E5 . D5 . E5 - A4 . C5 . E5 . G5 F5 E5 . D5 . C5 . B4 - ' +
      'F5 . E5 . D5 . C5 D5 E5 . A4 . C5 . E5 - F5 E5 D5 C5 B4 C5 D5 E5 A4 - - - . . . .',
    bass:
      'A2 A2 . A2 A2 . A2 . F2 F2 . F2 F2 . F2 . G2 G2 . G2 G2 . G2 . E2 E2 . E2 E2 . E2 . ' +
      'D2 D2 . D2 D2 . D2 . A2 A2 . A2 A2 . A2 . F2 F2 . F2 G2 G2 . G2 A2 A2 . A2 A2 . A2 .',
    chords: [
      ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4'], ['E3', 'G#3', 'B3'],
      ['D3', 'F3', 'A3'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['E3', 'G#3', 'B3'],
    ],
  },
};

function parseSeq(s: string, tr = 0): (number | null | '-')[] {
  return s
    .trim()
    .split(/\s+/)
    .map((t) => (t === '.' ? null : t === '-' ? '-' : midi(t) + tr));
}

class AudioEngine {
  ctx: AudioContext | null = null;
  master!: GainNode;
  musicBus!: GainNode;
  sfxBus!: GainNode;
  noiseBuf!: AudioBuffer;
  private song: Song | null = null;
  private songName = '';
  private seqMel: (number | null | '-')[] = [];
  private seqBass: (number | null | '-')[] = [];
  private step = 0;
  private nextTime = 0;
  private timer: number | null = null;
  private rate = 1;

  unlock(): void {
    if (!this.ctx) {
      const AC = (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);
      if (!AC) return;
      this.ctx = new AC({ latencyHint: 'interactive' });
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.55;
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 4;
      this.master.connect(comp).connect(this.ctx.destination);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = Save.data.music ? 0.32 : 0;
      this.musicBus.connect(this.master);
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = Save.data.sfx ? 0.9 : 0;
      this.sfxBus.connect(this.master);
      const len = this.ctx.sampleRate * 1;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx) return;
        if (document.hidden) this.ctx.suspend();
        else this.ctx.resume();
      });
      if (this.songName) this.playMusic(this.songName, true);
    }
    if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume();
  }

  setMusic(on: boolean) {
    Save.setMusic(on);
    if (this.ctx) this.musicBus.gain.setTargetAtTime(on ? 0.32 : 0, this.ctx.currentTime, 0.05);
  }
  setSfx(on: boolean) {
    Save.setSfx(on);
    if (this.ctx) this.sfxBus.gain.setTargetAtTime(on ? 0.9 : 0, this.ctx.currentTime, 0.05);
  }

  // ---------- prymitywy ----------
  private tone(freq: number, dur: number, type: Wave, vol: number, opts: { to?: number; delay?: number; bus?: GainNode; attack?: number; vib?: number; vibRate?: number; filter?: number } = {}) {
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime + (opts.delay ?? 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (opts.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t + dur);
    if (opts.vib) {
      const l = c.createOscillator();
      const lg = c.createGain();
      l.frequency.value = opts.vibRate ?? 30;
      lg.gain.value = opts.vib;
      l.connect(lg).connect(o.frequency);
      l.start(t);
      l.stop(t + dur + 0.05);
    }
    const a = opts.attack ?? 0.005;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node: AudioNode = o;
    if (opts.filter) {
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = opts.filter;
      o.connect(f);
      node = f;
    }
    node.connect(g).connect(opts.bus ?? this.sfxBus);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private noise(dur: number, vol: number, opts: { delay?: number; type?: BiquadFilterType; freq?: number; to?: number; q?: number; bus?: GainNode; attack?: number } = {}) {
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime + (opts.delay ?? 0);
    const s = c.createBufferSource();
    s.buffer = this.noiseBuf;
    const f = c.createBiquadFilter();
    f.type = opts.type ?? 'lowpass';
    f.frequency.setValueAtTime(opts.freq ?? 2000, t);
    if (opts.to) f.frequency.exponentialRampToValueAtTime(opts.to, t + dur);
    f.Q.value = opts.q ?? 1;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + (opts.attack ?? 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(opts.bus ?? this.sfxBus);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.05);
  }

  // ---------- efekty ----------
  jump() {
    this.tone(330, 0.16, 'square', 0.09, { to: 700, filter: 2500 });
  }
  land() {
    // sapanie mopsa: dwa krótkie „pff”
    this.noise(0.12, 0.22, { type: 'bandpass', freq: 900, to: 500, q: 2 });
    this.noise(0.14, 0.18, { type: 'bandpass', freq: 800, to: 450, q: 2, delay: 0.17 });
  }
  pant() {
    this.noise(0.09, 0.1, { type: 'bandpass', freq: 1200, q: 3 });
    this.noise(0.09, 0.08, { type: 'bandpass', freq: 1000, q: 3, delay: 0.14 });
  }
  bone() {
    this.tone(1046, 0.08, 'triangle', 0.16);
    this.tone(1568, 0.14, 'triangle', 0.14, { delay: 0.06 });
  }
  treat() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.15, { delay: i * 0.06 }));
    this.tone(2093, 0.3, 'sine', 0.06, { delay: 0.3 });
  }
  heart() {
    [659, 880, 1318].forEach((f, i) => this.tone(f, 0.2, 'sine', 0.18, { delay: i * 0.08 }));
  }
  snort() {
    // chrumknięcie
    this.tone(95, 0.28, 'sawtooth', 0.22, { vib: 45, vibRate: 34, filter: 700 });
    this.noise(0.22, 0.16, { type: 'bandpass', freq: 380, q: 4 });
  }
  sneeze() {
    // „a… a… psik!”
    this.tone(420, 0.22, 'sine', 0.1, { to: 620, attack: 0.08 });
    this.tone(520, 0.2, 'sine', 0.1, { to: 760, attack: 0.08, delay: 0.22 });
    this.noise(0.22, 0.32, { type: 'highpass', freq: 1800, delay: 0.45, attack: 0.002 });
    this.tone(900, 0.08, 'square', 0.06, { to: 300, delay: 0.45, filter: 3000 });
  }
  stompFunny() {
    if (Math.random() < 0.6) this.snort();
    else this.sneeze();
    this.poof(0.05);
  }
  poof(delay = 0) {
    this.noise(0.3, 0.2, { type: 'bandpass', freq: 3000, to: 400, q: 1.2, delay });
  }
  /** Szczeknięcie mopsa: krótkie, chrapliwe „ruf!” przez nos + sapnięcie na końcu. */
  bark() {
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime;
    const p = 0.92 + Math.random() * 0.16; // każde szczeknięcie trochę inne
    // struny głosowe: piła z szybkim skokiem i spadkiem wysokości
    const o = c.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(300 * p, t);
    o.frequency.linearRampToValueAtTime(470 * p, t + 0.025);
    o.frequency.exponentialRampToValueAtTime(260 * p, t + 0.16);
    // chrypka: szybkie drganie wysokości
    const lfo = c.createOscillator();
    const lg = c.createGain();
    lfo.frequency.value = 55;
    lg.gain.value = 35;
    lfo.connect(lg).connect(o.frequency);
    // „pysk”: dwa formanty jak w sylabie „ruf”
    const f1 = c.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.value = 650;
    f1.Q.value = 4;
    const f2 = c.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.value = 1450;
    f2.Q.value = 6;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.9, t + 0.012);
    g.gain.setValueAtTime(0.75, t + 0.07);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    o.connect(f1).connect(g);
    o.connect(f2).connect(g);
    g.connect(this.sfxBus);
    o.start(t);
    lfo.start(t);
    o.stop(t + 0.2);
    lfo.stop(t + 0.2);
    // szorstki oddech w trakcie szczeknięcia
    this.noise(0.12, 0.18, { type: 'bandpass', freq: 1100, to: 700, q: 1.5 });
    // mopsie sapnięcie nosem na końcu
    this.noise(0.1, 0.12, { type: 'bandpass', freq: 500, q: 3, delay: 0.2 });
    this.tone(95, 0.1, 'sawtooth', 0.06, { delay: 0.2, vib: 30, vibRate: 30, filter: 600 });
  }
  hurt() {
    this.tone(640, 0.32, 'triangle', 0.2, { to: 260 });
    this.tone(500, 0.3, 'square', 0.05, { to: 200, filter: 1200 });
  }
  bump() {
    this.tone(180, 0.09, 'square', 0.14, { to: 120, filter: 1200 });
  }
  crate() {
    this.noise(0.25, 0.35, { type: 'lowpass', freq: 1800, to: 300 });
    this.tone(140, 0.15, 'square', 0.12, { to: 70, filter: 800 });
  }
  checkpoint() {
    [392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.22, 'square', 0.08, { delay: i * 0.08, filter: 3000 }));
  }
  turbo() {
    this.tone(200, 0.6, 'square', 0.09, { to: 1400, filter: 3000 });
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.12, { delay: 0.1 + i * 0.06 }));
  }
  bossHit() {
    this.tone(300, 0.45, 'sine', 0.3, { to: 120, vib: 30, vibRate: 12 });
    this.snort();
  }
  bossWarn() {
    this.tone(880, 0.1, 'square', 0.07, { filter: 2500 });
    this.tone(880, 0.1, 'square', 0.07, { filter: 2500, delay: 0.16 });
  }
  boing() {
    this.tone(220, 0.3, 'sine', 0.25, { to: 660, vib: 20, vibRate: 18 });
  }
  throwSfx() {
    this.noise(0.15, 0.15, { type: 'bandpass', freq: 1200, to: 2500, q: 2 });
  }
  pop() {
    this.tone(900, 0.06, 'sine', 0.15, { to: 1400 });
    this.noise(0.05, 0.1, { type: 'highpass', freq: 3000 });
  }
  rumble() {
    this.noise(0.6, 0.35, { type: 'lowpass', freq: 300, to: 120 });
  }
  click() {
    this.tone(700, 0.06, 'triangle', 0.15, { to: 900 });
  }
  denied() {
    this.tone(220, 0.12, 'square', 0.08, { filter: 900 });
    this.tone(180, 0.16, 'square', 0.08, { filter: 900, delay: 0.1 });
  }
  win() {
    const notes = [523, 659, 784, 1046, 0, 784, 1046];
    notes.forEach((f, i) => f && this.tone(f, i === 6 ? 0.6 : 0.16, 'square', 0.1, { delay: i * 0.12, filter: 3500 }));
    [262, 330, 392, 523].forEach((f) => this.tone(f, 0.9, 'triangle', 0.08, { delay: 0.72 }));
  }
  star(i: number) {
    this.tone(880 * Math.pow(1.26, i), 0.25, 'triangle', 0.18);
    this.tone(1760 * Math.pow(1.26, i), 0.2, 'sine', 0.06, { delay: 0.05 });
  }
  faint() {
    [523, 494, 466, 440].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.14, { delay: i * 0.2, vib: 8, vibRate: 7 }));
  }

  // ---------- muzyka ----------
  playMusic(name: string, force = false) {
    if (this.songName === name && !force && this.timer !== null) return;
    this.songName = name;
    this.song = SONGS[name] ?? null;
    if (!this.ctx || !this.song) return;
    this.seqMel = parseSeq(this.song.melody, this.song.tr ?? 0);
    this.seqBass = parseSeq(this.song.bass, this.song.tr ?? 0);
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.08;
    if (this.timer === null) this.timer = window.setInterval(() => this.schedule(), 25);
  }
  stopMusic() {
    this.songName = '';
    this.song = null;
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
  setTempo(rate: number) {
    this.rate = rate;
  }

  private schedule() {
    const c = this.ctx;
    const s = this.song;
    if (!c || !s || c.state !== 'running') return;
    const stepDur = 60 / (s.bpm * this.rate) / 2;
    if (this.nextTime < c.currentTime - 0.5) this.nextTime = c.currentTime + 0.05; // po pauzie
    while (this.nextTime < c.currentTime + 0.15) {
      this.playStep(this.step, this.nextTime, stepDur, s);
      this.nextTime += stepDur;
      this.step = (this.step + 1) % this.seqMel.length;
    }
  }

  private len(seq: (number | null | '-')[], i: number): number {
    let n = 1;
    while (seq[(i + n) % seq.length] === '-' && n < 8) n++;
    return n;
  }

  private voice(freq: number, t: number, dur: number, type: Wave, vol: number, filter = 2600) {
    const c = this.ctx!;
    const o = c.createOscillator();
    const g = c.createGain();
    const f = c.createBiquadFilter();
    o.type = type;
    o.frequency.value = freq;
    f.type = 'lowpass';
    f.frequency.value = filter;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.setValueAtTime(vol * 0.8, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(this.musicBus);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private playStep(i: number, t: number, sd: number, s: Song) {
    const c = this.ctx!;
    const m = this.seqMel[i];
    if (typeof m === 'number') this.voice(hz(m), t, sd * this.len(this.seqMel, i) * 0.92, s.lead, 0.11, 2400);
    const b = this.seqBass[i % this.seqBass.length];
    if (typeof b === 'number') this.voice(hz(b), t, sd * 0.9, 'triangle', 0.3, 900);
    const bar = Math.floor(i / 8) % s.chords.length;
    const within = i % 8;
    if (within % 2 === 1) {
      // wesołe akordy „na raz-dwa”
      for (const n of s.chords[bar]) this.voice(hz(midi(n) + (s.tr ?? 0)), t, sd * 0.6, 'triangle', 0.035, 3000);
    }
    if (s.drums) {
      if (within === 0 || within === 4) {
        const o = c.createOscillator();
        const g = c.createGain();
        o.frequency.setValueAtTime(150, t);
        o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
        g.gain.setValueAtTime(0.5, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        o.connect(g).connect(this.musicBus);
        o.start(t);
        o.stop(t + 0.16);
      }
      const src = c.createBufferSource();
      src.buffer = this.noiseBuf;
      const f = c.createBiquadFilter();
      const g = c.createGain();
      const snare = within === 2 || within === 6;
      f.type = snare ? 'bandpass' : 'highpass';
      f.frequency.value = snare ? 1800 : 7000;
      g.gain.setValueAtTime(snare ? 0.22 : 0.06, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (snare ? 0.12 : 0.04));
      src.connect(f).connect(g).connect(this.musicBus);
      src.start(t, Math.random() * 0.5);
      src.stop(t + 0.15);
    }
  }
}

// warianty: las = melodia mapy z perkusją, lód = łąka w innej tonacji
SONGS.forest = { ...SONGS.map, bpm: 126, lead: 'square', drums: true, tr: 2 };
SONGS.ice = { ...SONGS.meadow, bpm: 118, lead: 'triangle', tr: -3 };
SONGS.finalboss = { ...SONGS.boss, bpm: 170, tr: 2 };

export const Sound = new AudioEngine();
